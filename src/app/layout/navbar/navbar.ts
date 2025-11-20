import { Component, OnInit } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, CommonModule],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css'
})
export class NavbarComponent implements OnInit {

  menuOpen = false;
  logoUrl: string = '';
  profilePicture: string | null = null;
  private authService = new AuthService();

  constructor(private router: Router) {}

  ngOnInit() {
    // Cache logo URL once on component initialization
    this.logoUrl = this.getLogoUrl();
    this.loadProfilePicture();
  }

  isLoggedIn() {
    return this.authService.isLoggedIn();
  }

  loadProfilePicture() {
    const userData = this.authService.getUser();
    if (userData && userData.picture && userData.picture.trim() !== '') {
      this.profilePicture = userData.picture;
    } else {
      this.profilePicture = null;
    }
  }

  getInitials(): string {
    const userData = this.authService.getUser();
    if (!userData) return '?';

    const name = userData?.name ?? '';

    if (!name) return '?';

    const parts = name.trim().split(' ');
    if (parts.length === 1) return parts[0][0].toUpperCase();

    return (parts[0][0] + parts[1][0]).toUpperCase();
  }

  hasProfilePicture(): boolean {
    return this.profilePicture !== null && this.profilePicture.trim() !== '';
  }

  toggleMenu() {
    this.menuOpen = !this.menuOpen;
  }

  logout() {
    this.authService.logout();
    this.menuOpen = false;
    this.router.navigate(['/login']);
  }

  private getLogoUrl(): string {
    // Add timestamp to prevent caching - generated once per component instance
    const timestamp = new Date().getTime();
    return `assets/logo.png?t=${timestamp}&v=${Math.random().toString(36).substring(7)}`;
  }
}
