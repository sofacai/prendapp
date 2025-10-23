import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Role } from '../models/user.model';
import { ApiResponse } from '../models/api-response.model';

@Injectable({
  providedIn: 'root'
})
export class RoleService {
  private baseUrl = `${environment.apiUrl}/roles`;

  constructor(private http: HttpClient) {}

  getRoles(): Observable<Role[]> {
    return this.http.get<ApiResponse<Role[]>>(`${this.baseUrl}`)
      .pipe(
        map(response => response.success && response.data ? response.data : []),
        catchError(() => of([]))
      );
  }

  getRole(id: number): Observable<Role | null> {
    return this.http.get<ApiResponse<Role>>(`${this.baseUrl}/${id}`)
      .pipe(
        map(response => response.success ? response.data : null),
        catchError(() => of(null))
      );
  }
}