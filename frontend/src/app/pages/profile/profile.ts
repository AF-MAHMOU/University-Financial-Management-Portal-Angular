import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth';
import { PasswordService } from '../../services/password.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class Profile implements OnInit {

  user: any = null;
  initials: string = "";
  showChangeEmail: boolean = false;
  showChangePassword: boolean = false;
  newEmail: string = '';
  currentPassword: string = '';
  newPassword: string = '';
  confirmPassword: string = '';
  passwordError: string = '';
  imagePreview: string | null = null;
  private authService = new AuthService();
  private passwordService = new PasswordService();

  constructor(private router: Router) {}

  ngOnInit() {
    try {
      // Check if user is logged in using token
      if (!this.authService.isLoggedIn()) {
        this.router.navigate(['/login']);
        return;
      }

      // Get username from token
      const loggedUsername = this.authService.getCurrentUsername();
      if (!loggedUsername) {
        this.router.navigate(['/login']);
        return;
      }

      // Load all registered users
      const users = JSON.parse(localStorage.getItem('uas_users') || '[]');

      // Find logged-in user
      this.user = users.find((u: any) => u.username === loggedUsername);

      if (!this.user) {
        this.router.navigate(['/login']);
        return;
      }

      // Generate initials
      if (this.user.name) {
        this.initials = this.generateInitials(this.user.name);
      }

      // Load existing picture if available
      if (this.user.picture && this.user.picture.startsWith('data:')) {
        this.imagePreview = this.user.picture;
      }

    } catch (error) {
      console.error('Error loading profile:', error);
      this.router.navigate(['/login']);
    }
  }

  generateInitials(name: string): string {
    const parts = name.trim().split(" ");

    if (parts.length === 1) return parts[0][0].toUpperCase();

    return (parts[0][0] + parts[1][0]).toUpperCase();
  }

  getLastFour(cardNumber: string): string {
    if (!cardNumber) return '';
    const digits = cardNumber.replace(/\D/g, '');
    return digits.slice(-4);
  }

  changeEmail() {
    if (!this.newEmail.trim()) {
      return;
    }

    // Basic email validation
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(this.newEmail)) {
      return;
    }

    // Update email
    this.user.email = this.newEmail.trim().toLowerCase();
    
    // Update in localStorage
    localStorage.setItem('uas_user_data', JSON.stringify(this.user));
    this.authService.saveUser(this.user);
    
    // Update in users list
    const users = JSON.parse(localStorage.getItem('uas_users') || '[]');
    const userIndex = users.findIndex((u: any) => u.username === this.user.username);
    if (userIndex !== -1) {
      users[userIndex].email = this.user.email;
      localStorage.setItem('uas_users', JSON.stringify(users));
    }

    this.newEmail = '';
    this.showChangeEmail = false;
  }

  async changePassword() {
    this.passwordError = '';

    // Validate new password
    if (!this.newPassword.trim() || this.newPassword.length < 6) {
      this.passwordError = 'New password must be at least 6 characters';
      return;
    }

    // Validate confirmation
    if (this.newPassword !== this.confirmPassword) {
      this.passwordError = 'Passwords do not match';
      return;
    }

    // Verify current password hash
    const isCurrentPasswordValid = await this.passwordService.verifyPassword(
      this.currentPassword,
      this.user.password
    );

    if (!isCurrentPasswordValid) {
      this.passwordError = 'Current password is incorrect';
      return;
    }

    // Hash new password before storing
    const hashedNewPassword = await this.passwordService.hashPassword(this.newPassword);
    
    // Update password
    this.user.password = hashedNewPassword;
    
    // Update in localStorage
    localStorage.setItem('uas_user_data', JSON.stringify(this.user));
    this.authService.saveUser(this.user);
    
    // Update in users list
    const users = JSON.parse(localStorage.getItem('uas_users') || '[]');
    const userIndex = users.findIndex((u: any) => u.username === this.user.username);
    if (userIndex !== -1) {
      users[userIndex].password = this.user.password;
      localStorage.setItem('uas_users', JSON.stringify(users));
    }

    // Reset form
    this.currentPassword = '';
    this.newPassword = '';
    this.confirmPassword = '';
    this.showChangePassword = false;
  }


  triggerFileInput() {
    const fileInput = document.getElementById('profile-picture-upload') as HTMLInputElement;
    if (fileInput) {
      fileInput.click();
    }
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      // Validate file size (5MB limit)
      if (file.size > 5 * 1024 * 1024) {
        alert('Image size must be less than 5MB');
        return;
      }
      
      // Validate file type
      if (!file.type.startsWith('image/')) {
        alert('Please select an image file');
        return;
      }

      // Create preview
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.imagePreview = e.target.result;
        
        // Update user picture with data URL
        this.user.picture = e.target.result;
        
        // Update in localStorage
        localStorage.setItem('uas_user_data', JSON.stringify(this.user));
        this.authService.saveUser(this.user);
        
        // Update in users list
        const users = JSON.parse(localStorage.getItem('uas_users') || '[]');
        const userIndex = users.findIndex((u: any) => u.username === this.user.username);
        if (userIndex !== -1) {
          users[userIndex].picture = this.user.picture;
          localStorage.setItem('uas_users', JSON.stringify(users));
        }
      };
      reader.readAsDataURL(file);
    }
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
