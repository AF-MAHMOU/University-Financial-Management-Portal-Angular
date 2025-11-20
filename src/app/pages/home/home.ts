import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, CommonModule],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {

  usernameFromCookie = '';
  private authService = new AuthService();

  constructor() {
    this.usernameFromCookie = this.getCookie('welcome');
    document.cookie = "last_page=home; path=/; max-age=86400";
  }

  getCookie(name: string): string {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop()?.split(";").shift() || "";
    return "";
  }

  isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }

  getUserName(): string {
    const user = this.authService.getUser();
    if (user && user.name) {
      return user.name.split(' ')[0]; // Return first name
    }
    return 'User';
  }

  isAdmin(): boolean {
    const user = this.authService.getUser();
    return user && user.role === 'admin';
  }
}
