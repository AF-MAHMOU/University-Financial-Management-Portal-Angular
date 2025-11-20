import { StorageService } from './storage';

export class AuthService {
  private storage = new StorageService();
  private readonly TOKEN_COOKIE_NAME = 'uas_auth_token';
  private readonly TOKEN_EXPIRY_DAYS = 7; // Token expires in 7 days

  // Generate a unique auth token
  private generateToken(): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 15);
    return `${timestamp}-${random}`;
  }

  // Set cookie helper
  private setCookie(name: string, value: string, days: number): void {
    const expires = new Date();
    expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000);
    document.cookie = `${name}=${value}; expires=${expires.toUTCString()}; path=/; SameSite=Lax`;
  }

  // Get cookie helper
  private getCookie(name: string): string {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) {
      return parts.pop()?.split(';').shift() || '';
    }
    return '';
  }

  // Delete cookie helper
  private deleteCookie(name: string): void {
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
  }

  // Start a login session with token
  startSession(username: string, userData: any): void {
    const token = this.generateToken();
    
    // Store token in cookie
    this.setCookie(this.TOKEN_COOKIE_NAME, token, this.TOKEN_EXPIRY_DAYS);
    
    // Store token and username mapping in localStorage
    const tokenData = {
      token,
      username,
      timestamp: Date.now()
    };
    this.storage.set('uas_token_data', tokenData);
    
    // Store user data
    this.storage.set('uas_user_data', userData);
    
    // Keep session flag for backward compatibility
    this.storage.set('uas_session', username);
  }

  // Get auth token from cookie
  getAuthToken(): string {
    return this.getCookie(this.TOKEN_COOKIE_NAME);
  }

  // Get username from token
  getUsernameFromToken(): string | null {
    const tokenData = this.storage.get('uas_token_data');
    if (!tokenData) return null;
    
    const token = this.getAuthToken();
    if (!token || tokenData.token !== token) {
      return null;
    }
    
    return tokenData.username || null;
  }

  // Check if user is logged in (using token)
  isLoggedIn(): boolean {
    const token = this.getAuthToken();
    if (!token) return false;
    
    const tokenData = this.storage.get('uas_token_data');
    if (!tokenData || tokenData.token !== token) {
      return false;
    }
    
    return true;
  }

  // End session and clear all auth data
  logout(): void {
    // Clear token cookie
    this.deleteCookie(this.TOKEN_COOKIE_NAME);
    
    // Clear all auth-related cookies
    this.deleteCookie('uas_role');
    this.deleteCookie('welcome');
    this.deleteCookie('last_page');
    
    // Clear localStorage
    this.storage.remove('uas_session');
    this.storage.remove('uas_token_data');
    this.storage.remove('uas_user_data');
    
    // Clear sessionStorage
    sessionStorage.removeItem('uas_session');
    sessionStorage.clear();
  }

  // Save user details
  saveUser(userData: any): void {
    this.storage.set('uas_user_data', userData);
  }

  // Retrieve saved user details
  getUser(): any {
    return this.storage.get('uas_user_data');
  }

  // Get current logged-in username
  getCurrentUsername(): string | null {
    return this.getUsernameFromToken();
  }

  // Get current user role
  getCurrentUserRole(): string | null {
    // First try to get from stored user data
    const user = this.getUser();
    if (user && user.role) {
      return user.role;
    }
    
    // Fallback: check from cookie
    const roleCookie = this.getCookie('uas_role');
    if (roleCookie) {
      return roleCookie;
    }
    
    // Fallback: check from users list
    const username = this.getCurrentUsername();
    if (username) {
      const users = JSON.parse(localStorage.getItem('uas_users') || '[]');
      const foundUser = users.find((u: any) => u.username === username);
      if (foundUser && foundUser.role) {
        return foundUser.role;
      }
    }
    
    return null;
  }
}
