import { ApplicationConfig, provideZoneChangeDetection, isDevMode } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { HTTP_INTERCEPTORS } from '@angular/common/http';

import { routes } from './app.routes';
import { provideServiceWorker } from '@angular/service-worker';
import { JwtInterceptor } from './core/interceptors/jwt.interceptor';
import { ErrorInterceptor } from './core/interceptors/error.interceptor';
import { environment } from '../environments/environment';

// Servicios reales
import { AuthService } from './core/services/auth.service';
import { UserService } from './core/services/user.service';
import { VehiculoService } from './core/services/vehiculo.service';
import { RoleService } from './core/services/role.service';

// Servicios mock
import { AuthMockService } from './core/mocks/services/auth-mock.service';
import { UserMockService } from './core/mocks/services/user-mock.service';
import { VehiculoMockService } from './core/mocks/services/vehiculo-mock.service';
import { RoleMockService } from './core/mocks/services/role-mock.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(withInterceptorsFromDi()),
    provideAnimationsAsync(),
    // Configurar servicios según modo mock
    {
      provide: AuthService,
      useClass: environment.mock ? AuthMockService : AuthService
    },
    {
      provide: UserService,
      useClass: environment.mock ? UserMockService : UserService
    },
    {
      provide: VehiculoService,
      useClass: environment.mock ? VehiculoMockService : VehiculoService
    },
    {
      provide: RoleService,
      useClass: environment.mock ? RoleMockService : RoleService
    },
    // Solo configurar interceptores si NO estamos en modo mock
    ...(environment.mock ? [] : [
      {
        provide: HTTP_INTERCEPTORS,
        useClass: JwtInterceptor,
        multi: true
      },
      {
        provide: HTTP_INTERCEPTORS,
        useClass: ErrorInterceptor,
        multi: true
      }
    ]),
    provideServiceWorker('ngsw-worker.js', {
      enabled: !isDevMode(),
      registrationStrategy: 'registerWhenStable:30000'
    })
  ]
};
