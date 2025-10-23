import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { BehaviorSubject } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './reset-password.component.html',
  styleUrls: ['./reset-password.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ResetPasswordComponent implements OnInit {
  resetPasswordForm!: FormGroup;
  private loadingSubject = new BehaviorSubject<boolean>(false);
  loading$ = this.loadingSubject.asObservable();
  hidePassword = true;
  hideConfirmPassword = true;
  token: string = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.token = this.route.snapshot.queryParams['token'] || '';
    this.initializeForm();
  }

  private initializeForm(): void {
    this.resetPasswordForm = this.fb.group({
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]]
    }, {
      validators: this.passwordMatchValidator
    });
  }

  private passwordMatchValidator(control: AbstractControl) {
    const password = control.get('newPassword');
    const confirmPassword = control.get('confirmPassword');

    if (password && confirmPassword && password.value !== confirmPassword.value) {
      confirmPassword.setErrors({ passwordMismatch: true });
      return { passwordMismatch: true };
    }

    return null;
  }

  onSubmit(event?: Event): void {
    if (event) {
      event.preventDefault();
    }
    
    if (this.resetPasswordForm.valid && this.token && !this.loadingSubject.value) {
      this.loadingSubject.next(true);
      
      const resetData = {
        token: this.token,
        newPassword: this.resetPasswordForm.get('newPassword')?.value,
        confirmPassword: this.resetPasswordForm.get('confirmPassword')?.value
      };
      
      this.authService.resetPassword(resetData).subscribe({
        next: (success) => {
          this.loadingSubject.next(false);
          if (success) {
            this.notificationService.success('¡Contraseña restablecida exitosamente! Ya puedes iniciar sesión.');
            this.router.navigate(['/auth/login']);
          } else {
            this.notificationService.error('Token inválido o expirado.');
          }
        },
        error: (error) => {
          this.loadingSubject.next(false);
          console.error('Reset password error:', error);
          this.notificationService.error('Error al restablecer la contraseña.');
        }
      });
    }
  }

  getFieldError(fieldName: string): string {
    const control = this.resetPasswordForm.get(fieldName);
    if (control && control.touched && control.errors) {
      if (control.errors['required']) {
        const fieldNames: { [key: string]: string } = {
          newPassword: 'La nueva contraseña',
          confirmPassword: 'La confirmación de contraseña'
        };
        return `${fieldNames[fieldName] || fieldName} es requerida`;
      }
      if (control.errors['minlength']) {
        return 'La contraseña debe tener al menos 6 caracteres';
      }
      if (control.errors['passwordMismatch']) {
        return 'Las contraseñas no coinciden';
      }
    }
    return '';
  }

  isFieldInvalid(fieldName: string): boolean {
    const control = this.resetPasswordForm.get(fieldName);
    return !!(control && control.invalid && control.touched);
  }
}
