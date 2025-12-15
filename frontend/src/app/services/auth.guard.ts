import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './auth';

export const AuthGuard = () => {
  const router = inject(Router);
  const authService = inject(AuthService);

  // Check if user has valid auth token
  if (!authService.isLoggedIn()) {
    router.navigate(['/login']);
    return false;
  }

  // Verify user exists (from cache or will be fetched by component)
  const user = authService.getUser();
  if (!user) {
    // Try to fetch from API, but don't block navigation
    // Component will handle redirect if needed
    return true;
  }

  return true;
};
