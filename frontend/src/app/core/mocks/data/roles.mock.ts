import { Role } from '../../models/user.model';

export const MOCK_ROLES: Role[] = [
  {
    id: 1,
    name: 'Administrador',
    description: 'Acceso completo al sistema'
  },
  {
    id: 2,
    name: 'Usuario',
    description: 'Usuario estándar con acceso limitado'
  },
  {
    id: 3,
    name: 'Supervisor',
    description: 'Puede supervisar y gestionar usuarios'
  }
];
