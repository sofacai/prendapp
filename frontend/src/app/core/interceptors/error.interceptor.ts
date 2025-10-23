import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';
import { AuthService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  constructor(
    private authService: AuthService,
    private notificationService: NotificationService
  ) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return next.handle(req).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 401) {
          // Token expired, try to refresh
          return this.handle401Error(req, next);
        }
        
        // Handle other errors
        this.handleError(error);
        return throwError(() => error);
      })
    );
  }

  private handle401Error(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    if (req.url.includes('/auth/refresh-token')) {
      // Refresh token also failed, logout user
      this.authService.logout();
      this.notificationService.error('Session expired. Please login again.');
      return throwError(() => new Error('Session expired'));
    }

    // Try to refresh token
    return this.authService.refreshToken().pipe(
      switchMap((success: boolean) => {
        if (success) {
          // Retry original request with new token
          const token = this.authService.getToken();
          const cloned = req.clone({
            headers: req.headers.set('Authorization', `Bearer ${token}`)
          });
          return next.handle(cloned);
        } else {
          // Refresh failed, logout user
          this.authService.logout();
          this.notificationService.error('Session expired. Please login again.');
          return throwError(() => new Error('Session expired'));
        }
      }),
      catchError((refreshError) => {
        this.authService.logout();
        this.notificationService.error('Session expired. Please login again.');
        return throwError(() => refreshError);
      })
    );
  }

  private handleError(error: HttpErrorResponse): void {
    let errorMessage = 'An unexpected error occurred';

    if (error.error?.message) {
      errorMessage = error.error.message;
    } else if (error.error?.errors && Array.isArray(error.error.errors)) {
      errorMessage = error.error.errors.join(', ');
    } else if (error.message) {
      errorMessage = error.message;
    }

    // Don't show notification for auth endpoints as they handle their own error messages
    if (!error.url?.includes('/auth/')) {
      this.notificationService.error(errorMessage);
    }
  }
}