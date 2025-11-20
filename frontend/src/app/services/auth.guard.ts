import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './auth';

export const AuthGuard = () => {
  const router = inject(Router);
  const authService = new AuthService();

  // Check if user has valid auth token
  if (!authService.isLoggedIn()) {
    router.navigate(['/login']);
    return false;
  }

  // Verify user exists in users list
  const username = authService.getCurrentUsername();
  if (!username) {
    authService.logout();
    router.navigate(['/login']);
    return false;
  }

  const users = JSON.parse(localStorage.getItem('uas_users') || '[]');
  const exists = users.find((u: any) => u.username === username);

  if (!exists) {
    // User missing → clean session & block
    authService.logout();
    router.navigate(['/login']);
    return false;
  }

  return true;
};
