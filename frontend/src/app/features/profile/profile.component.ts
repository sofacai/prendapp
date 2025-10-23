import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-profile',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.scss'
})
export class ProfileComponent implements OnInit {
  currentUser: any = null;
  isEditingProfile = false;
  isChangingPassword = false;
  profileForm!: FormGroup;
  passwordForm!: FormGroup;
  loading = false;
  initialLoading = true;
  successMessage = '';
  errorMessage = '';

  constructor(
    private authService: AuthService,
    private formBuilder: FormBuilder,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    // Subscribe to auth changes to handle OAuth login
    this.authService.currentUser$.subscribe(user => {
      if (user) {
        this.currentUser = user;
        // Only load fresh data if we don't have complete user info
        if (!this.currentUser.createdAt) {
          this.loadUserProfile();
        }
      }
      this.initialLoading = false;
    });
    
    this.initializeForms();
  }

  loadUserProfile(): void {
    // First check if we have authentication
    if (!this.authService.isAuthenticated()) {
      // Use cached user data if no token yet
      this.currentUser = this.authService.getCurrentUser();
      return;
    }

    // Get fresh user data from API
    this.http.get(`${environment.apiUrl}/users/me`).subscribe({
      next: (response: any) => {
        if (response.success && response.data) {
          this.currentUser = response.data;
          // Update localStorage directly to avoid triggering the subscription loop
          localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
        } else {
          // Fallback to cached user data if API fails
          this.currentUser = this.authService.getCurrentUser();
        }
      },
      error: (error) => {
        console.error('Error loading user profile:', error);
        // Fallback to cached user data if API fails
        this.currentUser = this.authService.getCurrentUser();
      }
    });
  }

  getUserInitials(): string {
    if (!this.currentUser) return '';
    const firstName = this.currentUser.firstName || '';
    const lastName = this.currentUser.lastName || '';
    return (firstName.charAt(0) + lastName.charAt(0)).toUpperCase();
  }

  getLastLoginFormatted(): string {
    // Since we don't have last login tracking yet, return current date
    const now = new Date();
    return now.toLocaleDateString('es-ES', { 
      day: '2-digit', 
      month: '2-digit', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  initializeForms(): void {
    this.profileForm = this.formBuilder.group({
      firstName: [this.currentUser?.firstName || '', [Validators.required, Validators.minLength(2)]],
      lastName: [this.currentUser?.lastName || '', [Validators.required, Validators.minLength(2)]]
    });

    this.passwordForm = this.formBuilder.group({
      currentPassword: ['', [Validators.required, Validators.minLength(6)]],
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]]
    }, { validators: this.passwordMatchValidator });
  }

  passwordMatchValidator(form: FormGroup) {
    const newPassword = form.get('newPassword');
    const confirmPassword = form.get('confirmPassword');
    if (newPassword && confirmPassword && newPassword.value !== confirmPassword.value) {
      confirmPassword.setErrors({ passwordMismatch: true });
      return { passwordMismatch: true };
    }
    return null;
  }

  toggleEditProfile(): void {
    this.isEditingProfile = !this.isEditingProfile;
    if (this.isEditingProfile) {
      this.profileForm.patchValue({
        firstName: this.currentUser?.firstName || '',
        lastName: this.currentUser?.lastName || ''
      });
    }
    this.clearMessages();
  }

  toggleChangePassword(): void {
    this.isChangingPassword = !this.isChangingPassword;
    if (this.isChangingPassword) {
      this.passwordForm.reset();
    }
    this.clearMessages();
  }

  onSaveProfile(): void {
    if (this.profileForm.valid && !this.loading) {
      this.loading = true;
      this.clearMessages();

      const formData = this.profileForm.value;
      
      this.http.put(`${environment.apiUrl}/users/me`, formData).subscribe({
        next: (response: any) => {
          // Reload user data to get fresh information
          this.loadUserProfile();
          
          this.isEditingProfile = false;
          this.loading = false;
          this.successMessage = 'Perfil actualizado exitosamente';
          
          setTimeout(() => {
            this.clearMessages();
          }, 3000);
        },
        error: (error) => {
          this.loading = false;
          this.errorMessage = error.error?.message || 'Error al actualizar el perfil';
        }
      });
    }
  }

  onChangePassword(): void {
    if (this.passwordForm.valid && !this.loading) {
      this.loading = true;
      this.clearMessages();

      const formData = this.passwordForm.value;
      
      this.http.post(`${environment.apiUrl}/auth/change-password`, formData).subscribe({
        next: (response: any) => {
          this.isChangingPassword = false;
          this.passwordForm.reset();
          this.loading = false;
          this.successMessage = 'Contraseña cambiada exitosamente';
          
          setTimeout(() => {
            this.clearMessages();
          }, 3000);
        },
        error: (error) => {
          this.loading = false;
          this.errorMessage = error.error?.message || 'Error al cambiar la contraseña';
        }
      });
    }
  }

  cancelEdit(): void {
    this.isEditingProfile = false;
    this.isChangingPassword = false;
    this.profileForm.reset();
    this.passwordForm.reset();
    this.clearMessages();
  }

  clearMessages(): void {
    this.successMessage = '';
    this.errorMessage = '';
  }

  getFieldError(form: FormGroup, fieldName: string): string {
    const field = form.get(fieldName);
    if (field && field.errors && field.touched) {
      if (field.errors['required']) {
        return `${this.getFieldDisplayName(fieldName)} es requerido`;
      }
      if (field.errors['minlength']) {
        return `${this.getFieldDisplayName(fieldName)} debe tener al menos ${field.errors['minlength'].requiredLength} caracteres`;
      }
      if (field.errors['passwordMismatch']) {
        return 'Las contraseñas no coinciden';
      }
    }
    return '';
  }

  getFieldDisplayName(fieldName: string): string {
    const displayNames: { [key: string]: string } = {
      firstName: 'Nombre',
      lastName: 'Apellido',
      currentPassword: 'Contraseña actual',
      newPassword: 'Nueva contraseña',
      confirmPassword: 'Confirmar contraseña'
    };
    return displayNames[fieldName] || fieldName;
  }
}
