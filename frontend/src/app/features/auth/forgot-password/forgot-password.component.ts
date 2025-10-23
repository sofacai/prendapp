import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { BehaviorSubject } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ForgotPasswordComponent implements OnInit {
  forgotPasswordForm!: FormGroup;
  private loadingSubject = new BehaviorSubject<boolean>(false);
  loading$ = this.loadingSubject.asObservable();

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    
    // Check for email query parameter and pre-fill if present
    const emailParam = this.route.snapshot.queryParams['email'];
    if (emailParam) {
      this.forgotPasswordForm.patchValue({ email: emailParam });
    }
  }

  private initializeForm(): void {
    this.forgotPasswordForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
  }

  onSubmit(event?: Event): void {
    if (event) {
      event.preventDefault();
    }
    
    if (this.forgotPasswordForm.valid && !this.loadingSubject.value) {
      this.loadingSubject.next(true);
      
      const email = this.forgotPasswordForm.get('email')?.value;
      
      this.authService.forgotPassword(email).subscribe({
        next: (success) => {
          this.loadingSubject.next(false);
          if (success) {
            this.notificationService.success('¡Correo de restablecimiento enviado! Revisa tu bandeja de entrada.');
            this.router.navigate(['/auth/login']);
          } else {
            this.notificationService.error('Error al enviar el correo de restablecimiento.');
          }
        },
        error: (error) => {
          this.loadingSubject.next(false);
          console.error('Forgot password error:', error);
          this.notificationService.error('Error al enviar el correo de restablecimiento.');
        }
      });
    }
  }

  getFieldError(fieldName: string): string {
    const control = this.forgotPasswordForm.get(fieldName);
    if (control && control.touched && control.errors) {
      if (control.errors['required']) {
        return 'El correo electrónico es requerido';
      }
      if (control.errors['email']) {
        return 'Por favor ingresa un correo electrónico válido';
      }
    }
    return '';
  }

  isFieldInvalid(fieldName: string): boolean {
    const control = this.forgotPasswordForm.get(fieldName);
    return !!(control && control.invalid && control.touched);
  }
}
