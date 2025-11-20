import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [FormsModule, RouterLink, CommonModule],
  templateUrl: './forgot-password.html',
  styleUrl: './forgot-password.css'
})
export class ForgotPassword {
  email = '';
  loading = false;
  toastMessage = '';

  constructor(private router: Router) {}

  sendReset() {
    if (!this.email.trim()) {
      this.showToast('Please enter your email');
      return;
    }

    this.loading = true;

    // 🔹 Simulation only – NO real email is sent
    setTimeout(() => {
      this.loading = false;
      this.showToast('A reset link has been sent to your email (simulation)');

      // Go back to login after a moment
      setTimeout(() => {
        this.router.navigate(['/login']);
      }, 1500);
    }, 1200);
  }

  showToast(msg: string) {
    this.toastMessage = msg;
    setTimeout(() => (this.toastMessage = ''), 3000);
  }
}