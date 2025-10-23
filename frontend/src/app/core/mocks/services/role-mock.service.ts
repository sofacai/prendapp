import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';
import { Role } from '../../models/user.model';
import { MOCK_ROLES } from '../data/roles.mock';

@Injectable({
  providedIn: 'root'
})
export class RoleMockService {
  private roles: Role[] = [...MOCK_ROLES];

  constructor() {}

  getRoles(): Observable<Role[]> {
    return of([...this.roles]).pipe(delay(200));
  }

  getRole(id: number): Observable<Role | null> {
    const role = this.roles.find(r => r.id === id);
    return of(role || null).pipe(delay(200));
  }
}
