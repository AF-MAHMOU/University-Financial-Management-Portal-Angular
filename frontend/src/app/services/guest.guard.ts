import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from './auth';

@Injectable({ providedIn: 'root' })
export class GuestGuard implements CanActivate {

  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  canActivate(): boolean {
    // If user has valid auth token → user is logged in → block guest pages
    if (this.authService.isLoggedIn()) {
      this.router.navigate(['/profile']);
      return false;
    }

    return true;
  }
}
