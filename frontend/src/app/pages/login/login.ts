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
    // Admin account should be created via database seeder or manually
    // No need to initialize here since we're using backend API
  }

  async login() {
    if (!this.username.trim() || !this.password.trim()) {
      this.errorMessage = 'Please enter username and password.';
      this.audioService.playError();
      return;
    }

    this.errorMessage = '';

    const result = await this.authService.login(this.username.trim(), this.password.trim());

    if (result.success) {
      this.errorMessage = '';
      this.audioService.playSuccess();
      this.router.navigate(['/profile']);
    } else {
      this.errorMessage = result.message || 'Invalid username or password.';
      this.audioService.playError();
    }
  }
}
