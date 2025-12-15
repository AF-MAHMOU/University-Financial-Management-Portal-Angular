import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth';
import { ApiService } from '../../services/api.service';
import { firstValueFrom } from 'rxjs';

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
  private apiService = new ApiService();

  constructor(private router: Router) {}

  async ngOnInit() {
    try {
      // Check if user is logged in using token
      if (!this.authService.isLoggedIn()) {
        this.router.navigate(['/login']);
        return;
      }

      // Fetch current user from API
      this.user = await this.authService.fetchCurrentUser();
      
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

  async changeEmail() {
    if (!this.newEmail.trim()) {
      return;
    }

    // Basic email validation
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(this.newEmail)) {
      return;
    }

    try {
      const response = await firstValueFrom(
        this.apiService.updateProfile({ email: this.newEmail.trim().toLowerCase() })
      );

      if (response.success) {
        this.user = response.user;
        this.authService.saveUser(this.user);
        this.newEmail = '';
        this.showChangeEmail = false;
      }
    } catch (error: any) {
      console.error('Error updating email:', error);
      alert(error.error?.message || 'Failed to update email');
    }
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

    try {
      const response = await firstValueFrom(
        this.apiService.changePassword({
          current_password: this.currentPassword,
          new_password: this.newPassword
        })
      );

      if (response.success) {
        // Reset form
        this.currentPassword = '';
        this.newPassword = '';
        this.confirmPassword = '';
        this.showChangePassword = false;
        alert('Password changed successfully');
      }
    } catch (error: any) {
      this.passwordError = error.error?.message || 'Failed to change password';
    }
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
      reader.onload = async (e: any) => {
        this.imagePreview = e.target.result;
        
        // Update user picture via API
        try {
          const response = await firstValueFrom(
            this.apiService.updateProfile({ picture: e.target.result })
          );

          if (response.success) {
            this.user = response.user;
            this.authService.saveUser(this.user);
          }
        } catch (error: any) {
          console.error('Error updating picture:', error);
          alert(error.error?.message || 'Failed to update picture');
        }
      };
      reader.readAsDataURL(file);
    }
  }

  async logout() {
    await this.authService.logout();
    this.router.navigate(['/login']);
  }
}
