import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AudioService } from '../../services/audio.service';
import { AuthService } from '../../services/auth';
import { PasswordService } from '../../services/password.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login implements OnInit {

  username = '';
  password = '';
  errorMessage = '';
  private authService = new AuthService();
  private passwordService = new PasswordService();

  constructor(
    private router: Router,
    private audioService: AudioService
  ) {}

  async ngOnInit() {
    // Initialize admin account for testing (if not exists)
    await this.initializeAdminAccount();
  }

  async initializeAdminAccount() {
    const users = JSON.parse(localStorage.getItem('uas_users') || '[]');
    const adminExists = users.find((u: any) => u.username === 'admin');
    
    if (!adminExists) {
      // Create admin account
      const adminPassword = 'admin123';
      const hashedPassword = await this.passwordService.hashPassword(adminPassword);
      
      const adminUser = {
        username: 'admin',
        name: 'System Administrator',
        email: 'admin@giu.edu.eg',
        password: hashedPassword,
        role: 'admin',
        status: 'approved',
        picture: '',
        preferences: 'male',
        paymentMethods: []
      };
      
      users.push(adminUser);
      localStorage.setItem('uas_users', JSON.stringify(users));
    }
  }

  async login() {
    const users = JSON.parse(localStorage.getItem('uas_users') || '[]');

    if (users.length === 0) {
      this.errorMessage = 'No users found. Please sign up first.';
      this.audioService.playError();
      return;
    }

    if (!this.username.trim() || !this.password.trim()) {
      this.errorMessage = 'Please enter username and password.';
      this.audioService.playError();
      return;
    }

    // Find user by username
    const user = users.find((u: any) => u.username === this.username.trim());

    if (!user) {
      this.errorMessage = 'Invalid username or password.';
      this.audioService.playError();
      return;
    }

    // Verify password hash
    const isPasswordValid = await this.passwordService.verifyPassword(this.password.trim(), user.password);

    if (!isPasswordValid) {
      this.errorMessage = 'Invalid username or password.';
      this.audioService.playError();
      return;
    }

    // Check if accounting personnel account is approved
    if (user.role === 'accounting' && user.status === 'pending') {
      this.errorMessage = 'Your account is pending admin approval. Please wait for approval before logging in.';
      this.audioService.playError();
      return;
    }

    // Start session with token
    this.authService.startSession(user.username, user);

    // Save role in a cookie
    const expires = new Date();
    expires.setTime(expires.getTime() + 7 * 24 * 60 * 60 * 1000); // 7 days
    document.cookie = `uas_role=${user.role}; expires=${expires.toUTCString()}; path=/; SameSite=Lax`;

    this.errorMessage = '';
    this.audioService.playSuccess();
    this.router.navigate(['/profile']);
  }
}
