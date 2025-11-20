import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-edit-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './edit-profile.html',
  styleUrl: './edit-profile.css'
})
export class EditProfile {

  user: any = {};
  newPassword: string = "";
  paymentMethods: any[] = [];
  showAddCardForm: boolean = false;
  newCard: any = {
    cardNumber: '',
    cvv: '',
    address: ''
  };
  private authService = new AuthService();

  constructor(private router: Router) {
    // Load user data from AuthService
    const userData = this.authService.getUser();
    if (userData) {
      this.user = { ...userData };
      // Load payment methods if exists
      if (this.user.paymentMethods && Array.isArray(this.user.paymentMethods)) {
        this.paymentMethods = [...this.user.paymentMethods];
      }
    } else {
      // Fallback to localStorage if AuthService doesn't have it
      this.user = JSON.parse(localStorage.getItem('uas_user_data') || '{}');
      if (this.user.paymentMethods && Array.isArray(this.user.paymentMethods)) {
        this.paymentMethods = [...this.user.paymentMethods];
      }
    }
  }

  formatNewCard() {
    // Remove all non-digits
    let value = this.newCard.cardNumber.replace(/\D/g, '');
    
    // Add spaces every 4 digits
    value = value.replace(/(.{4})/g, '$1 ').trim();
    
    // Limit to 16 digits (19 chars with spaces)
    if (value.length > 19) {
      value = value.substring(0, 19);
    }
    
    this.newCard.cardNumber = value;
  }

  formatNewCVV() {
    // Remove all non-digits and limit to 4 digits
    let value = this.newCard.cvv.replace(/\D/g, '');
    if (value.length > 4) {
      value = value.substring(0, 4);
    }
    this.newCard.cvv = value;
  }

  addPaymentMethod() {
    // Validate all fields are filled
    if (!this.newCard.cardNumber || !this.newCard.cvv || !this.newCard.address) {
      return;
    }

    // Add new card to the list
    this.paymentMethods.push({
      cardNumber: this.newCard.cardNumber,
      cvv: this.newCard.cvv,
      address: this.newCard.address
    });

    // Reset form
    this.newCard = {
      cardNumber: '',
      cvv: '',
      address: ''
    };
    this.showAddCardForm = false;
  }

  removePaymentMethod(index: number) {
    this.paymentMethods.splice(index, 1);
  }

  getLastFour(cardNumber: string): string {
    if (!cardNumber) return '';
    const digits = cardNumber.replace(/\D/g, '');
    return digits.slice(-4);
  }

  saveChanges() {
    if (this.newPassword.trim()) {
      this.user.password = this.newPassword;
    }

    // Save payment methods array
    this.user.paymentMethods = [...this.paymentMethods];

    // Update user data in localStorage
    localStorage.setItem('uas_user_data', JSON.stringify(this.user));
    
    // Update in AuthService
    this.authService.saveUser(this.user);
    
    // Update in users list
    const users = JSON.parse(localStorage.getItem('uas_users') || '[]');
    const userIndex = users.findIndex((u: any) => u.username === this.user.username);
    if (userIndex !== -1) {
      users[userIndex] = { ...this.user };
      localStorage.setItem('uas_users', JSON.stringify(users));
    }

    this.router.navigate(['/profile']);
  }

  cancel() {
    this.router.navigate(['/profile']);
  }
}
