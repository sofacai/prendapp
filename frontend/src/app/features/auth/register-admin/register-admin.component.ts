import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { BehaviorSubject } from 'rxjs';
import { AuthService, AuthResult } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-register-admin',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './register-admin.component.html',
  styleUrls: ['./register-admin.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RegisterAdminComponent implements OnInit {
  adminForm!: FormGroup;
  private loadingSubject = new BehaviorSubject<boolean>(false);
  loading$ = this.loadingSubject.asObservable();
  hidePassword = true;
  hideConfirmPassword = true;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private notificationService: NotificationService,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    this.initializeForm();
  }

  private initializeForm(): void {
    this.adminForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]]
    }, {
      validators: this.passwordMatchValidator
    });
  }

  private passwordMatchValidator(control: AbstractControl) {
    const password = control.get('password');
    const confirmPassword = control.get('confirmPassword');

    if (password && confirmPassword && password.value !== confirmPassword.value) {
      confirmPassword.setErrors({ passwordMismatch: true });
      return { passwordMismatch: true };
    }

    return null;
  }

  onSubmit(): void {
    if (this.adminForm.valid) {
      this.loadingSubject.next(true);
      
      const adminRequest = {
        ...this.adminForm.value,
        roleId: 1 // Admin role ID
      };
      
      this.http.post(`${environment.apiUrl}/auth/register`, adminRequest).subscribe({
        next: (result: any) => {
          this.loadingSubject.next(false);
          if (result.success) {
            this.notificationService.success('Cuenta de administrador creada exitosamente. Revisa tu email para verificar la cuenta.');
            this.router.navigate(['/auth/login']);
          } else {
            this.notificationService.error(result.message || 'Error al crear la cuenta');
            if (result.errors && result.errors.length > 0) {
              result.errors.forEach((error: string) => {
                this.notificationService.error(error);
              });
            }
          }
        },
        error: (error) => {
          this.loadingSubject.next(false);
          this.notificationService.error(error.error?.message || 'Error inesperado. Intenta de nuevo.');
        }
      });
    } else {
      this.markFormGroupTouched();
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.adminForm.controls).forEach(key => {
      const control = this.adminForm.get(key);
      if (control) {
        control.markAsTouched();
      }
    });
  }

  getFieldError(fieldName: string): string {
    const control = this.adminForm.get(fieldName);
    if (control && control.touched && control.errors) {
      const fieldDisplayNames: { [key: string]: string } = {
        firstName: 'Nombre',
        lastName: 'Apellido', 
        email: 'Email',
        password: 'Contraseña',
        confirmPassword: 'Confirmar contraseña'
      };
      
      const displayName = fieldDisplayNames[fieldName] || fieldName;
      
      if (control.errors['required']) {
        return `${displayName} es requerido`;
      }
      if (control.errors['email']) {
        return 'Por favor ingresa un email válido';
      }
      if (control.errors['minlength']) {
        return `${displayName} debe tener al menos ${control.errors['minlength'].requiredLength} caracteres`;
      }
      if (control.errors['passwordMismatch']) {
        return 'Las contraseñas no coinciden';
      }
    }
    return '';
  }

  isFieldInvalid(fieldName: string): boolean {
    const control = this.adminForm.get(fieldName);
    return !!(control && control.invalid && control.touched);
  }
}