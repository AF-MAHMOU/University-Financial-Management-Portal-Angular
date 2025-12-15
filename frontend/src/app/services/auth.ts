import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { StorageService } from './storage';
import { ApiService } from './api.service';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private storage = inject(StorageService);
  private apiService = inject(ApiService);
  private router = inject(Router);
  private readonly TOKEN_STORAGE_KEY = 'uas_token_data';
  private readonly USER_STORAGE_KEY = 'uas_user_data';
  private currentUser: any = null;

  // Login using API
  async login(username: string, password: string): Promise<{ success: boolean; message?: string; user?: any }> {
    try {
      const response = await firstValueFrom(this.apiService.login({ username, password }));
      
      if (response.success && response.token) {
        // Store token
        this.storage.set(this.TOKEN_STORAGE_KEY, {
          token: response.token,
          username: response.user.username,
          timestamp: Date.now()
        });

        // Store user data
        this.storage.set(this.USER_STORAGE_KEY, response.user);
        this.currentUser = response.user;

        // Set role cookie for backward compatibility
        this.setCookie('uas_role', response.user.role, 7);

        return { success: true, user: response.user };
      }

      return { success: false, message: response.message || 'Login failed' };
    } catch (error: any) {
      console.error('Login error:', error);
      console.error('Error response:', error.error);
      
      return {
        success: false,
        message: error.error?.message || error.error?.errors || 'Login failed. Please try again.'
      };
    }
  }

  // Register using API
  async register(userData: any): Promise<{ success: boolean; message?: string; user?: any; errors?: any }> {
    try {
      console.log('Making API call to register endpoint...');
      const response = await firstValueFrom(this.apiService.register(userData));
      console.log('API Response received:', response);
      
      if (response.success) {
        // If user is approved, store token and user data
        if (response.token && response.user.status === 'approved') {
          this.storage.set(this.TOKEN_STORAGE_KEY, {
            token: response.token,
            username: response.user.username,
            timestamp: Date.now()
          });
          this.storage.set(this.USER_STORAGE_KEY, response.user);
          this.currentUser = response.user;
          this.setCookie('uas_role', response.user.role, 7);
        }

        return {
          success: true,
          message: response.message,
          user: response.user
        };
      }

      return { 
        success: false, 
        message: response.message || 'Registration failed',
        errors: response.errors
      };
    } catch (error: any) {
      console.error('Registration error:', error);
      console.error('Error response:', error.error);
      
      // Extract validation errors
      let errorMessage = 'Registration failed. Please try again.';
      let errors = null;
      
      if (error.error) {
        if (error.error.errors) {
          // Laravel validation errors
          errors = error.error.errors;
          const firstError = Object.values(error.error.errors)[0];
          errorMessage = Array.isArray(firstError) ? firstError[0] : String(firstError);
        } else if (error.error.message) {
          errorMessage = error.error.message;
        }
      }
      
      return {
        success: false,
        message: errorMessage,
        errors: errors || error.error?.errors
      };
    }
  }

  // Start session (for backward compatibility - now uses API login)
  startSession(username: string, userData: any): void {
    // This method is kept for backward compatibility but should use login() instead
    this.storage.set(this.USER_STORAGE_KEY, userData);
    this.currentUser = userData;
  }

  // Get auth token from storage
  getAuthToken(): string | null {
    const tokenData = this.storage.get(this.TOKEN_STORAGE_KEY);
    return tokenData?.token || null;
  }

  // Get username from token
  getUsernameFromToken(): string | null {
    const tokenData = this.storage.get(this.TOKEN_STORAGE_KEY);
    return tokenData?.username || null;
  }

  // Check if user is logged in
  isLoggedIn(): boolean {
    const token = this.getAuthToken();
    return !!token;
  }

  // Get current user (from cache or API)
  getUser(): any {
    if (this.currentUser) {
      return this.currentUser;
    }

    const cachedUser = this.storage.get(this.USER_STORAGE_KEY);
    if (cachedUser) {
      this.currentUser = cachedUser;
      return cachedUser;
    }

    return null;
  }

  // Fetch current user from API
  async fetchCurrentUser(): Promise<any> {
    if (!this.isLoggedIn()) {
      return null;
    }

    try {
      const response = await firstValueFrom(this.apiService.getMe());
      if (response.success && response.user) {
        this.storage.set(this.USER_STORAGE_KEY, response.user);
        this.currentUser = response.user;
        return response.user;
      }
    } catch (error) {
      // Token might be invalid, clear session
      this.logout();
    }

    return null;
  }

  // Logout
  async logout(): Promise<void> {
    try {
      // Call API logout
      if (this.isLoggedIn()) {
        await firstValueFrom(this.apiService.logout());
      }
    } catch (error) {
      // Continue with local cleanup even if API call fails
    }

    // Clear token cookie
    this.deleteCookie('uas_auth_token');
    
    // Clear all auth-related cookies
    this.deleteCookie('uas_role');
    this.deleteCookie('welcome');
    this.deleteCookie('last_page');
    
    // Clear localStorage
    this.storage.remove('uas_session');
    this.storage.remove(this.TOKEN_STORAGE_KEY);
    this.storage.remove(this.USER_STORAGE_KEY);
    
    // Clear sessionStorage
    sessionStorage.removeItem('uas_session');
    sessionStorage.clear();

    this.currentUser = null;
  }

  // Save user details
  saveUser(userData: any): void {
    this.storage.set(this.USER_STORAGE_KEY, userData);
    this.currentUser = userData;
  }

  // Get current logged-in username
  getCurrentUsername(): string | null {
    const user = this.getUser();
    return user?.username || this.getUsernameFromToken();
  }

  // Get current user role
  getCurrentUserRole(): string | null {
    const user = this.getUser();
    if (user && user.role) {
      return user.role;
    }
    
    // Fallback: check from cookie
    const roleCookie = this.getCookie('uas_role');
    if (roleCookie) {
      return roleCookie;
    }
    
    return null;
  }

  // Cookie helpers
  private setCookie(name: string, value: string, days: number): void {
    const expires = new Date();
    expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000);
    document.cookie = `${name}=${value}; expires=${expires.toUTCString()}; path=/; SameSite=Lax`;
  }

  private getCookie(name: string): string {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) {
      return parts.pop()?.split(';').shift() || '';
    }
    return '';
  }

  private deleteCookie(name: string): void {
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
  }
}
