import { UserDto } from '../../models/user.model';

export const MOCK_USERS: UserDto[] = [
  {
    id: 1,
    email: 'sofigarcia94@gmail.com',
    firstName: 'Sofia',
    lastName: 'Garcia',
    roleId: 1,
    roleName: 'Administrador',
    isEmailVerified: true,
    isActive: true,
    createdAt: new Date('2024-01-15'),
    lastLoginAt: new Date('2025-10-22')
  },
  {
    id: 2,
    email: 'usuario@prendapp.com',
    firstName: 'María',
    lastName: 'García',
    roleId: 2,
    roleName: 'Usuario',
    isEmailVerified: true,
    isActive: true,
    createdAt: new Date('2024-02-20'),
    lastLoginAt: new Date('2025-10-21')
  },
  {
    id: 3,
    email: 'supervisor@prendapp.com',
    firstName: 'Carlos',
    lastName: 'Supervisor',
    roleId: 3,
    roleName: 'Supervisor',
    isEmailVerified: true,
    isActive: true,
    createdAt: new Date('2024-03-10'),
    lastLoginAt: new Date('2025-10-20')
  },
  {
    id: 4,
    email: 'pedro.lopez@email.com',
    firstName: 'Pedro',
    lastName: 'López',
    roleId: 2,
    roleName: 'Usuario',
    isEmailVerified: false,
    isActive: true,
    createdAt: new Date('2024-04-05'),
    lastLoginAt: undefined
  },
  {
    id: 5,
    email: 'ana.martinez@email.com',
    firstName: 'Ana',
    lastName: 'Martínez',
    roleId: 2,
    roleName: 'Usuario',
    isEmailVerified: true,
    isActive: false,
    createdAt: new Date('2024-05-12'),
    lastLoginAt: new Date('2025-09-15')
  }
];

// Credenciales de prueba
export const MOCK_CREDENTIALS = [
  { email: 'sofigarcia94@gmail.com', password: 'Admin123!' },
  { email: 'usuario@prendapp.com', password: 'user123' },
  { email: 'supervisor@prendapp.com', password: 'super123' }
];
