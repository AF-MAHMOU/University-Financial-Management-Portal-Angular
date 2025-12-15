import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './auth';

export const AdminGuard = () => {
  const router = inject(Router);
  const authService = inject(AuthService);

  // Check if user is logged in
  if (!authService.isLoggedIn()) {
    router.navigate(['/login']);
    return false;
  }

  // Get user role using the improved method
  const userRole = authService.getCurrentUserRole();
  if (!userRole) {
    router.navigate(['/login']);
    return false;
  }

  if (userRole === 'admin') {
    return true;
  }

  router.navigate(['/home']);
  return false;
};
