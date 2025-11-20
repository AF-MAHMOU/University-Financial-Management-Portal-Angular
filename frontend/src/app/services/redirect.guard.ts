import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './auth';

export const RedirectGuard = () => {
  const router = inject(Router);
  const authService = new AuthService();

  if (authService.isLoggedIn()) {
    router.navigate(['/profile']);
    return false;
  }

  router.navigate(['/login']);
  return false;
};
