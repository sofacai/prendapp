import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { delay } from 'rxjs/operators';
import { LoginRequest, RegisterRequest, AuthResponse, ResetPasswordRequest } from '../../models/auth.model';
import { MOCK_USERS, MOCK_CREDENTIALS } from '../data/users.mock';

export interface AuthResult {
  success: boolean;
  message?: string;
  errors?: string[];
}

@Injectable({
  providedIn: 'root'
})
export class AuthMockService {
  private currentUserSubject = new BehaviorSubject<any>(null);
  private tokenSubject = new BehaviorSubject<string | null>(null);

  public currentUser$ = this.currentUserSubject.asObservable();
  public token$ = this.tokenSubject.asObservable();

  constructor() {
    // Check for existing token and user on service initialization
    const storedToken = localStorage.getItem('accessToken');
    const storedUser = localStorage.getItem('currentUser');

    if (storedToken && storedUser) {
      this.tokenSubject.next(storedToken);
      this.currentUserSubject.next(JSON.parse(storedUser));
    }
  }

  login(credentials: LoginRequest): Observable<AuthResult> {
    // Buscar credenciales válidas
    const validCredential = MOCK_CREDENTIALS.find(
      cred => cred.email === credentials.email && cred.password === credentials.password
    );

    if (!validCredential) {
      return of({
        success: false,
        message: 'Email o contraseña incorrectos',
        errors: []
      }).pipe(delay(500));
    }

    // Buscar usuario correspondiente
    const user = MOCK_USERS.find(u => u.email === credentials.email);

    if (!user) {
      return of({
        success: false,
        message: 'Usuario no encontrado',
        errors: []
      }).pipe(delay(500));
    }

    if (!user.isActive) {
      return of({
        success: false,
        message: 'Usuario inactivo',
        errors: []
      }).pipe(delay(500));
    }

    // Generar tokens mock
    const mockToken = `mock-token-${Date.now()}-${Math.random().toString(36).substring(7)}`;
    const mockRefreshToken = `mock-refresh-${Date.now()}-${Math.random().toString(36).substring(7)}`;

    const authResponse: AuthResponse = {
      accessToken: mockToken,
      refreshToken: mockRefreshToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        roleId: user.roleId,
        roleName: user.roleName
      }
    };

    this.setAuthData(authResponse);

    return of({
      success: true,
      message: 'Login exitoso'
    }).pipe(delay(500));
  }

  register(userData: RegisterRequest): Observable<AuthResult> {
    // Verificar si el email ya existe
    const existingUser = MOCK_USERS.find(u => u.email === userData.email);

    if (existingUser) {
      return of({
        success: false,
        message: 'Este email ya está registrado',
        errors: []
      }).pipe(delay(500));
    }

    // Validar que las contraseñas coincidan
    if (userData.password !== userData.confirmPassword) {
      return of({
        success: false,
        message: 'Las contraseñas no coinciden',
        errors: ['Las contraseñas deben ser iguales']
      }).pipe(delay(500));
    }

    // Simular registro exitoso
    return of({
      success: true,
      message: 'Cuenta creada exitosamente. Por favor verifica tu email.'
    }).pipe(delay(500));
  }

  refreshToken(): Observable<boolean> {
    // Simular delay de red
    if (!this.isAuthenticated()) {
      return of(false).pipe(delay(300));
    }

    // Generar nuevo token
    const newToken = `mock-token-${Date.now()}-${Math.random().toString(36).substring(7)}`;
    this.setToken(newToken);

    return of(true).pipe(delay(300));
  }

  logout(): void {
    // Clear local storage and subjects
    localStorage.removeItem('accessToken');
    localStorage.removeItem('currentUser');
    this.currentUserSubject.next(null);
    this.tokenSubject.next(null);
  }

  forgotPassword(email: string): Observable<boolean> {
    // Simular delay de red
    const userExists = MOCK_USERS.some(u => u.email === email);

    if (!userExists) {
      return throwError(() => new Error('Email no encontrado')).pipe(delay(500));
    }

    return of(true).pipe(delay(500));
  }

  resetPassword(resetData: ResetPasswordRequest): Observable<boolean> {
    // Simular delay de red
    if (resetData.newPassword !== resetData.confirmPassword) {
      return of(false).pipe(delay(500));
    }

    // Simular que el token es válido
    return of(true).pipe(delay(500));
  }

  verifyEmail(token: string): Observable<boolean> {
    // Simular delay de red
    // Simular que el token es válido
    return of(true).pipe(delay(500));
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
