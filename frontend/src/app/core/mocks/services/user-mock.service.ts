import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';
import { CreateUserRequest, UpdateUserRequest, UserDto } from '../../models/user.model';
import { PagedResult, PaginationParams } from '../../models/api-response.model';
import { MOCK_USERS } from '../data/users.mock';

@Injectable({
  providedIn: 'root'
})
export class UserMockService {
  private users: UserDto[] = [...MOCK_USERS];
  private nextId = Math.max(...this.users.map(u => u.id)) + 1;

  constructor() {}

  getUsers(params: PaginationParams): Observable<PagedResult<UserDto> | null> {
    let filteredUsers = [...this.users];

    // Aplicar búsqueda si existe
    if (params.search) {
      const searchLower = params.search.toLowerCase();
      filteredUsers = filteredUsers.filter(user =>
        user.firstName.toLowerCase().includes(searchLower) ||
        user.lastName.toLowerCase().includes(searchLower) ||
        user.email.toLowerCase().includes(searchLower)
      );
    }

    // Aplicar ordenamiento
    if (params.sortBy) {
      filteredUsers.sort((a, b) => {
        const aValue = (a as any)[params.sortBy!];
        const bValue = (b as any)[params.sortBy!];

        const comparison = aValue > bValue ? 1 : aValue < bValue ? -1 : 0;
        return params.sortOrder === 'desc' ? -comparison : comparison;
      });
    }

    // Calcular paginación
    const totalItems = filteredUsers.length;
    const totalPages = Math.ceil(totalItems / params.pageSize);
    const startIndex = (params.page - 1) * params.pageSize;
    const endIndex = startIndex + params.pageSize;
    const items = filteredUsers.slice(startIndex, endIndex);

    const result: PagedResult<UserDto> = {
      items,
      totalItems,
      totalPages,
      currentPage: params.page,
      pageSize: params.pageSize,
      hasNextPage: params.page < totalPages,
      hasPreviousPage: params.page > 1
    };

    return of(result).pipe(delay(300));
  }

  getUser(id: number): Observable<UserDto | null> {
    const user = this.users.find(u => u.id === id);
    return of(user || null).pipe(delay(200));
  }

  createUser(userData: CreateUserRequest): Observable<boolean> {
    // Verificar si el email ya existe
    const emailExists = this.users.some(u => u.email === userData.email);

    if (emailExists) {
      return of(false).pipe(delay(300));
    }

    // Crear nuevo usuario
    const newUser: UserDto = {
      id: this.nextId++,
      email: userData.email,
      firstName: userData.firstName,
      lastName: userData.lastName,
      roleId: userData.roleId,
      roleName: this.getRoleName(userData.roleId),
      isEmailVerified: false,
      isActive: true,
      createdAt: new Date(),
      lastLoginAt: undefined
    };

    this.users.push(newUser);
    return of(true).pipe(delay(300));
  }

  updateUser(id: number, userData: UpdateUserRequest): Observable<boolean> {
    const userIndex = this.users.findIndex(u => u.id === id);

    if (userIndex === -1) {
      return of(false).pipe(delay(300));
    }

    // Actualizar usuario
    this.users[userIndex] = {
      ...this.users[userIndex],
      firstName: userData.firstName,
      lastName: userData.lastName,
      roleId: userData.roleId,
      roleName: this.getRoleName(userData.roleId),
      isActive: userData.isActive
    };

    return of(true).pipe(delay(300));
  }

  deleteUser(id: number): Observable<boolean> {
    const userIndex = this.users.findIndex(u => u.id === id);

    if (userIndex === -1) {
      return of(false).pipe(delay(300));
    }

    this.users.splice(userIndex, 1);
    return of(true).pipe(delay(300));
  }

  getCurrentUserProfile(): Observable<UserDto | null> {
    // Obtener el usuario actual del localStorage
    const currentUserStr = localStorage.getItem('currentUser');

    if (!currentUserStr) {
      return of(null).pipe(delay(200));
    }

    const currentUser = JSON.parse(currentUserStr);
    const user = this.users.find(u => u.id === currentUser.id);

    return of(user || null).pipe(delay(200));
  }

  updateCurrentUserProfile(userData: Partial<UpdateUserRequest>): Observable<boolean> {
    // Obtener el usuario actual del localStorage
    const currentUserStr = localStorage.getItem('currentUser');

    if (!currentUserStr) {
      return of(false).pipe(delay(300));
    }

    const currentUser = JSON.parse(currentUserStr);
    const userIndex = this.users.findIndex(u => u.id === currentUser.id);

    if (userIndex === -1) {
      return of(false).pipe(delay(300));
    }

    // Actualizar solo los campos proporcionados
    if (userData.firstName) {
      this.users[userIndex].firstName = userData.firstName;
    }
    if (userData.lastName) {
      this.users[userIndex].lastName = userData.lastName;
    }
    if (userData.roleId !== undefined) {
      this.users[userIndex].roleId = userData.roleId;
      this.users[userIndex].roleName = this.getRoleName(userData.roleId);
    }
    if (userData.isActive !== undefined) {
      this.users[userIndex].isActive = userData.isActive;
    }

    // Actualizar también en localStorage
    const updatedUser = {
      ...currentUser,
      firstName: this.users[userIndex].firstName,
      lastName: this.users[userIndex].lastName,
      roleId: this.users[userIndex].roleId,
      roleName: this.users[userIndex].roleName
    };
    localStorage.setItem('currentUser', JSON.stringify(updatedUser));

    return of(true).pipe(delay(300));
  }

  private getRoleName(roleId: number): string {
    const roleNames: { [key: number]: string } = {
      1: 'Administrador',
      2: 'Usuario',
      3: 'Supervisor'
    };
    return roleNames[roleId] || 'Usuario';
  }
}
