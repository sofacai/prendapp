import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-verify-email',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './verify-email.component.html',
  styleUrl: './verify-email.component.scss'
})
export class VerifyEmailComponent implements OnInit {
  loading = true;
  success = false;
  errorMessage = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    const token = this.route.snapshot.queryParams['token'];
    
    if (!token) {
      this.loading = false;
      this.errorMessage = 'Token de verificación no encontrado';
      return;
    }

    console.log('Token received:', token);
    
    // Token is now URL-safe, no need to decode
    this.verifyEmail(token);
  }

  private verifyEmail(token: string): void {
    this.authService.verifyEmail(token).subscribe({
      next: (success) => {
        this.loading = false;
        if (success) {
          this.success = true;
          this.notificationService.success('Email verificado exitosamente');
          // Redirect to login after 3 seconds
          setTimeout(() => {
            this.router.navigate(['/auth/login']);
          }, 3000);
        } else {
          this.errorMessage = 'Token de verificación inválido o expirado';
        }
      },
      error: (error) => {
        this.loading = false;
        this.errorMessage = 'Error al verificar el email. Intenta de nuevo.';
        console.error('Error verifying email:', error);
      }
    });
  }

  goToLogin(): void {
    this.router.navigate(['/auth/login']);
  }

  resendVerification(): void {
    // This could be implemented if needed
    this.notificationService.info('Funcionalidad de reenvío no implementada aún');
  }
}
