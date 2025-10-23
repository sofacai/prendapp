import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { BehaviorSubject } from 'rxjs';
import { AuthService, AuthResult } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { RegisterRequest } from '../../../core/models/auth.model';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RegisterComponent implements OnInit {
  registerForm!: FormGroup;
  private loadingSubject = new BehaviorSubject<boolean>(false);
  loading$ = this.loadingSubject.asObservable();
  hidePassword = true;
  hideConfirmPassword = true;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private notificationService: NotificationService,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    
    // Redirect if already logged in
    if (this.authService.isAuthenticated()) {
      this.router.navigate(['/dashboard']);
    }
  }

  private initializeForm(): void {
    this.registerForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8), this.passwordComplexityValidator]],
      confirmPassword: ['', [Validators.required]]
    }, {
      validators: this.passwordMatchValidator
    });
  }

  private passwordComplexityValidator(control: AbstractControl) {
    const password = control.value;
    if (!password) return null;

    const hasLowerCase = /[a-z]/.test(password);
    const hasUpperCase = /[A-Z]/.test(password);
    const hasNumber = /\d/.test(password);
    const hasSpecialChar = /[@$!%*?&]/.test(password);

    const errors: any = {};
    
    if (!hasLowerCase) errors.missingLowercase = true;
    if (!hasUpperCase) errors.missingUppercase = true;
    if (!hasNumber) errors.missingNumber = true;
    if (!hasSpecialChar) errors.missingSpecialChar = true;

    return Object.keys(errors).length > 0 ? errors : null;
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
    if (this.registerForm.valid) {
      this.loadingSubject.next(true);
      
      const clientRequest = {
        ...this.registerForm.value,
        roleId: 2 // Cliente role ID
      };
      
      this.http.post(`${environment.apiUrl}/auth/register`, clientRequest).subscribe({
        next: (result: any) => {
          this.loadingSubject.next(false);
          if (result.success) {
            this.notificationService.success('Cuenta de cliente creada exitosamente. Revisa tu email para verificar la cuenta.');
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

  onGoogleRegister(): void {
    this.loadingSubject.next(true);
    window.location.href = `${environment.apiUrl}/auth/google?type=register&role=client`;
  }

  private markFormGroupTouched(): void {
    Object.keys(this.registerForm.controls).forEach(key => {
      const control = this.registerForm.get(key);
      if (control) {
        control.markAsTouched();
      }
    });
  }

  getFieldError(fieldName: string): string {
    const control = this.registerForm.get(fieldName);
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
      if (control.errors['missingLowercase']) {
        return 'La contraseña debe contener al menos una letra minúscula';
      }
      if (control.errors['missingUppercase']) {
        return 'La contraseña debe contener al menos una letra mayúscula';
      }
      if (control.errors['missingNumber']) {
        return 'La contraseña debe contener al menos un número';
      }
      if (control.errors['missingSpecialChar']) {
        return 'La contraseña debe contener al menos un carácter especial (@$!%*?&)';
      }
      if (control.errors['passwordMismatch']) {
        return 'Las contraseñas no coinciden';
      }
    }
    return '';
  }

  isFieldInvalid(fieldName: string): boolean {
    const control = this.registerForm.get(fieldName);
    return !!(control && control.invalid && control.touched);
  }
}
