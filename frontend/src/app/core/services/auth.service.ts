import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { map, catchError, tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { LoginRequest, RegisterRequest, AuthResponse, ResetPasswordRequest } from '../models/auth.model';
import { ApiResponse } from '../models/api-response.model';

export interface AuthResult {
  success: boolean;
  message?: string;
  errors?: string[];
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<any>(null);
  private tokenSubject = new BehaviorSubject<string | null>(null);

  public currentUser$ = this.currentUserSubject.asObservable();
  public token$ = this.tokenSubject.asObservable();

  constructor(private http: HttpClient) {
    // Check for existing token and user on service initialization
    const storedToken = localStorage.getItem('accessToken');
    const storedUser = localStorage.getItem('currentUser');
    
    if (storedToken && storedUser) {
      this.tokenSubject.next(storedToken);
      this.currentUserSubject.next(JSON.parse(storedUser));
    }
  }

  login(credentials: LoginRequest): Observable<AuthResult> {
    return this.http.post<ApiResponse<AuthResponse>>(`${environment.apiUrl}/auth/login`, credentials)
      .pipe(
        map(response => {
          if (response.success && response.data) {
            this.setAuthData(response.data);
            return { success: true, message: 'Login exitoso' };
          }
          return { 
            success: false, 
            message: response.message || 'Error de autenticación',
            errors: response.errors 
          };
        }),
        catchError((error: HttpErrorResponse) => {
          let message = 'Error de conexión';
          let errors: string[] = [];

          if (error.status === 401) {
            message = 'Email o contraseña incorrectos';
          } else if (error.status === 400) {
            if (error.error?.message) {
              message = error.error.message;
            }
            if (error.error?.errors) {
              errors = error.error.errors;
            }
          } else if (error.status === 0) {
            message = 'No se puede conectar con el servidor';
          }

          return of({ success: false, message, errors });
        })
      );
  }

  register(userData: RegisterRequest): Observable<AuthResult> {
    return this.http.post<ApiResponse<AuthResponse>>(`${environment.apiUrl}/auth/register`, userData)
      .pipe(
        map(response => {
          if (response.success) {
            return { success: true, message: 'Cuenta creada exitosamente' };
          }
          return { 
            success: false, 
            message: response.message || 'Error al crear la cuenta',
            errors: response.errors 
          };
        }),
        catchError((error: HttpErrorResponse) => {
          let message = 'Error de conexión';
          let errors: string[] = [];

          if (error.status === 400) {
            if (error.error?.message) {
              message = error.error.message;
            }
            if (error.error?.errors) {
              errors = error.error.errors;
            }
          } else if (error.status === 409) {
            message = 'Este email ya está registrado';
          } else if (error.status === 0) {
            message = 'No se puede conectar con el servidor';
          }

          return of({ success: false, message, errors });
        })
      );
  }

  refreshToken(): Observable<boolean> {
    return this.http.post<ApiResponse<AuthResponse>>(`${environment.apiUrl}/auth/refresh-token`, {})
      .pipe(
        map(response => {
          if (response.success && response.data) {
            this.setAuthData(response.data);
            return true;
          }
          return false;
        }),
        catchError(() => {
          this.logout();
          return of(false);
        })
      );
  }

  logout(): void {
    // Only call revoke-token if user is authenticated
    if (this.isAuthenticated()) {
      this.http.post(`${environment.apiUrl}/auth/revoke-token`, {})
        .pipe(
          catchError(() => of(null))
        )
        .subscribe();
    }

    // Clear local storage and subjects
    localStorage.removeItem('accessToken');
    localStorage.removeItem('currentUser');
    this.currentUserSubject.next(null);
    this.tokenSubject.next(null);
  }

  forgotPassword(email: string): Observable<boolean> {
    return this.http.post<ApiResponse<boolean>>(`${environment.apiUrl}/auth/forgot-password`, { email })
      .pipe(
        map(response => response.success),
        catchError((error) => {
          console.error('Auth service forgot password error:', error);
          throw error; // Re-throw to let component handle it
        })
      );
  }

  resetPassword(resetData: ResetPasswordRequest): Observable<boolean> {
    return this.http.post<ApiResponse<boolean>>(`${environment.apiUrl}/auth/reset-password`, resetData)
      .pipe(
        map(response => response.success),
        catchError(() => of(false))
      );
  }

  verifyEmail(token: string): Observable<boolean> {
    return this.http.post<ApiResponse<boolean>>(`${environment.apiUrl}/auth/verify-email?token=${token}`, {})
      .pipe(
        map(response => response.success),
        catchError(() => of(false))
      );
  }

  isAuthenticated(): boolean {
    return this.currentUserSubject.value !== null && this.tokenSubject.value !== null;
  }

  getCurrentUser(): any {
    return this.currentUserSubject.value;
  }

  getToken(): string | null {
    return this.tokenSubject.value;
  }

  hasRole(roleId: number): boolean {
    const user = this.getCurrentUser();
    return user ? user.roleId === roleId : false;
  }

  private setAuthData(authResponse: AuthResponse): void {
    localStorage.setItem('accessToken', authResponse.accessToken);
    localStorage.setItem('currentUser', JSON.stringify(authResponse.user));
    
    this.tokenSubject.next(authResponse.accessToken);
    this.currentUserSubject.next(authResponse.user);
  }

  setToken(token: string): void {
    localStorage.setItem('accessToken', token);
    this.tokenSubject.next(token);
  }

  setCurrentUser(user: any): void {
    localStorage.setItem('currentUser', JSON.stringify(user));
    this.currentUserSubject.next(user);
  }
}