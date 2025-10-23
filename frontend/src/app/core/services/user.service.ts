import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { User, CreateUserRequest, UpdateUserRequest, UserDto } from '../models/user.model';
import { ApiResponse, PagedResult, PaginationParams } from '../models/api-response.model';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private baseUrl = `${environment.apiUrl}/users`;

  constructor(private http: HttpClient) {}

  getUsers(params: PaginationParams): Observable<PagedResult<UserDto> | null> {
    let httpParams = new HttpParams()
      .set('page', params.page.toString())
      .set('pageSize', params.pageSize.toString());

    if (params.search) {
      httpParams = httpParams.set('search', params.search);
    }
    
    if (params.sortBy) {
      httpParams = httpParams.set('sortBy', params.sortBy);
    }
    
    if (params.sortOrder) {
      httpParams = httpParams.set('sortOrder', params.sortOrder);
    }

    return this.http.get<ApiResponse<PagedResult<UserDto>>>(`${this.baseUrl}`, { params: httpParams })
      .pipe(
        map(response => response.success ? response.data : null),
        catchError(() => of(null))
      );
  }

  getUser(id: number): Observable<UserDto | null> {
    return this.http.get<ApiResponse<UserDto>>(`${this.baseUrl}/${id}`)
      .pipe(
        map(response => response.success ? response.data : null),
        catchError(() => of(null))
      );
  }

  createUser(userData: CreateUserRequest): Observable<boolean> {
    return this.http.post<ApiResponse<UserDto>>(`${this.baseUrl}`, userData)
      .pipe(
        map(response => response.success),
        catchError(() => of(false))
      );
  }

  updateUser(id: number, userData: UpdateUserRequest): Observable<boolean> {
    return this.http.put<ApiResponse<UserDto>>(`${this.baseUrl}/${id}`, userData)
      .pipe(
        map(response => response.success),
        catchError(() => of(false))
      );
  }

  deleteUser(id: number): Observable<boolean> {
    return this.http.delete<ApiResponse<boolean>>(`${this.baseUrl}/${id}`)
      .pipe(
        map(response => response.success),
        catchError(() => of(false))
      );
  }

  getCurrentUserProfile(): Observable<UserDto | null> {
    return this.http.get<ApiResponse<UserDto>>(`${this.baseUrl}/profile`)
      .pipe(
        map(response => response.success ? response.data : null),
        catchError(() => of(null))
      );
  }

  updateCurrentUserProfile(userData: Partial<UpdateUserRequest>): Observable<boolean> {
    return this.http.put<ApiResponse<UserDto>>(`${this.baseUrl}/profile`, userData)
      .pipe(
        map(response => response.success),
        catchError(() => of(false))
      );
  }
}