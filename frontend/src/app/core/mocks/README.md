# Sistema de Mocks para PrendApp

Este directorio contiene el sistema de mocks que permite desarrollar el frontend de forma completamente independiente del backend.

## Configuración

Para activar o desactivar el modo mock, edita el archivo `src/environments/environment.ts`:

```typescript
export const environment = {
  production: false,
  apiUrl: 'https://localhost:58153/api',
  mock: true  // Cambia a false para usar el backend real
};
```

## Estructura

```
mocks/
├── data/                       # Datos mock
│   ├── roles.mock.ts          # Roles del sistema
│   ├── users.mock.ts          # Usuarios y credenciales
│   └── vehiculos.mock.ts      # Vehículos
│
├── services/                   # Servicios mock que replican la API
│   ├── auth-mock.service.ts   # Autenticación
│   ├── user-mock.service.ts   # Gestión de usuarios
│   ├── vehiculo-mock.service.ts # Gestión de vehículos
│   └── role-mock.service.ts   # Gestión de roles
│
└── README.md                   # Este archivo
```

## Credenciales de Prueba

El sistema incluye las siguientes credenciales de prueba:

### Administrador
- **Email:** admin@prendapp.com
- **Password:** admin123
- **Role:** Administrador (ID: 1)

### Usuario Regular
- **Email:** usuario@prendapp.com
- **Password:** user123
- **Role:** Usuario (ID: 2)

### Supervisor
- **Email:** supervisor@prendapp.com
- **Password:** super123
- **Role:** Supervisor (ID: 3)

## Características de los Mocks

### AuthMockService
- Login con validación de credenciales
- Registro de nuevos usuarios
- Recuperación de contraseña
- Verificación de email
- Gestión de tokens JWT simulados
- Delays de red simulados (300-500ms)

### UserMockService
- CRUD completo de usuarios
- Paginación, búsqueda y ordenamiento
- Gestión de perfil del usuario actual
- Validaciones (email duplicado, etc.)

### VehiculoMockService
- CRUD completo de vehículos
- Validación de patentes duplicadas
- Sistema reactivo con BehaviorSubject
- Invalidación de caché automática

### RoleMockService
- Listado de roles disponibles
- Consulta de rol por ID

## Ventajas del Sistema de Mocks

1. **Desarrollo sin Backend:** Trabaja en el frontend sin necesidad de tener el backend corriendo
2. **Datos Consistentes:** Los datos se mantienen durante la sesión del navegador
3. **Delays Simulados:** Simula latencia de red para probar estados de carga
4. **Sin Interceptores HTTP:** En modo mock, los interceptores JWT y Error no se activan
5. **Fácil Testing:** Puedes probar diferentes escenarios sin afectar datos reales

## Cómo Agregar Nuevos Mocks

### 1. Crear datos mock

Crea un archivo en `data/` con tus datos de prueba:

```typescript
// data/nuevo-modelo.mock.ts
import { NuevoModelo } from '../../models/nuevo-modelo.model';

export const MOCK_NUEVO_MODELO: NuevoModelo[] = [
  {
    id: 1,
    nombre: 'Ejemplo',
    // ... más campos
  }
];
```

### 2. Crear servicio mock

Crea un archivo en `services/` que replique el servicio real:

```typescript
// services/nuevo-modelo-mock.service.ts
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';
import { MOCK_NUEVO_MODELO } from '../data/nuevo-modelo.mock';

@Injectable({
  providedIn: 'root'
})
export class NuevoModeloMockService {
  private datos = [...MOCK_NUEVO_MODELO];

  getDatos(): Observable<NuevoModelo[]> {
    return of([...this.datos]).pipe(delay(300));
  }

  // ... implementa los mismos métodos que el servicio real
}
```

### 3. Registrar en app.config.ts

Agrega el provider condicional en `app.config.ts`:

```typescript
import { NuevoModeloService } from './core/services/nuevo-modelo.service';
import { NuevoModeloMockService } from './core/mocks/services/nuevo-modelo-mock.service';

// En providers:
{
  provide: NuevoModeloService,
  useClass: environment.mock ? NuevoModeloMockService : NuevoModeloService
}
```

## Notas Importantes

- Los datos mock se resetean al recargar la aplicación
- El localStorage se usa para tokens y usuario actual (igual que en producción)
- Los servicios mock deben implementar EXACTAMENTE la misma interfaz que los servicios reales
- Los delays simulados ayudan a detectar problemas de UI durante cargas

## Cambiar entre Mock y Real

Para cambiar rápidamente entre mock y backend real, solo necesitas cambiar una variable:

**Modo Mock (desarrollo sin backend):**
```typescript
// environment.ts
mock: true
```

**Modo Real (desarrollo con backend):**
```typescript
// environment.ts
mock: false
```
