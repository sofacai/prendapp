import { Component, OnInit } from '@angular/core';
import { Router, RouterOutlet, RouterLink, RouterLinkActive, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-dashboard',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  currentUser: any = null;
  isSidebarCollapsed = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    // Check for OAuth token in query parameters
    this.route.queryParams.subscribe(params => {
      if (params['token']) {
        // Process OAuth token
        localStorage.setItem('accessToken', params['token']);
        
        // Decode JWT to get user info (simple decode, no verification)
        try {
          const payload = JSON.parse(atob(params['token'].split('.')[1]));
          const user = {
            id: payload.nameid,
            email: payload.email,
            firstName: payload.unique_name?.split(' ')[0] || '',
            lastName: payload.unique_name?.split(' ')[1] || '',
            role: payload.role,
            roleId: payload.RoleId
          };
          localStorage.setItem('currentUser', JSON.stringify(user));
          this.currentUser = user;
          
          // Update AuthService with new token and user
          this.authService.setToken(params['token']);
          this.authService.setCurrentUser(user);
          
          // Check if this is a new user registration
          if (params['newUser'] === 'true') {
            setTimeout(() => {
              this.notificationService.success(`¡Bienvenido ${user.firstName}! Tu cuenta ha sido creada exitosamente.`);
            }, 1000);
          }
          
          // Clean URL by removing token parameter
          this.router.navigate(['/dashboard'], { replaceUrl: true });
        } catch (error) {
          console.error('Error processing OAuth token:', error);
        }
      } else {
        this.currentUser = this.authService.getCurrentUser();
      }
    });
    
    // Load sidebar state from localStorage
    const savedState = localStorage.getItem('sidebarCollapsed');
    this.isSidebarCollapsed = savedState === 'true';
  }

  toggleSidebar(): void {
    this.isSidebarCollapsed = !this.isSidebarCollapsed;
    
    // Save state to localStorage
    localStorage.setItem('sidebarCollapsed', this.isSidebarCollapsed.toString());
  }

  getUserInitials(): string {
    if (!this.currentUser) return '';
    const firstName = this.currentUser.firstName || '';
    const lastName = this.currentUser.lastName || '';
    return (firstName.charAt(0) + lastName.charAt(0)).toUpperCase();
  }

  goToProfile(): void {
    this.router.navigate(['/dashboard/profile']);
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }
}
