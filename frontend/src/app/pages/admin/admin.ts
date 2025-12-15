import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth';
import { AudioService } from '../../services/audio.service';
import { firstValueFrom } from 'rxjs';

interface PendingUser {
  id: number;
  username: string;
  name: string;
  email: string;
  role: string;
  status: string;
  preferences: string;
  picture?: string;
}

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin.html',
  styleUrl: './admin.css'
})
export class Admin implements OnInit {
  private apiService = inject(ApiService);
  private authService = inject(AuthService);
  private audioService = inject(AudioService);

  pendingUsers: PendingUser[] = [];
  allUsers: any[] = [];
  filteredUsers: any[] = [];
  searchTerm: string = '';
  selectedRole: string = 'all';
  editingUser: string | null = null;
  newRole: string = '';
  currentUsername: string | null = null;
  loading = false;
  error: string | null = null;

  async ngOnInit() {
    this.currentUsername = this.authService.getCurrentUsername();
    await this.loadPendingUsers();
    await this.loadAllUsers();
  }

  async loadPendingUsers() {
    this.loading = true;
    this.error = null;
    
    try {
      // Fetch all users and filter for pending accounting staff
      const response = await firstValueFrom(this.apiService.getUsers({ role: 'accounting' }));
      
      if (response.success) {
        const allAccountingUsers = response.users || [];
        this.pendingUsers = allAccountingUsers.filter((u: any) => u.status === 'pending');
      } else {
        this.error = response.message || 'Failed to load pending users';
        this.pendingUsers = [];
      }
    } catch (error: any) {
      console.error('Error loading pending users:', error);
      this.error = error.error?.message || 'Failed to load pending users';
      this.pendingUsers = [];
    } finally {
      this.loading = false;
    }
  }

  async loadAllUsers() {
    this.loading = true;
    this.error = null;
    
    try {
      const response = await firstValueFrom(this.apiService.getUsers());
      
      if (response.success) {
        this.allUsers = response.users || [];
        this.filterUsers();
      } else {
        this.error = response.message || 'Failed to load users';
        this.allUsers = [];
        this.filteredUsers = [];
      }
    } catch (error: any) {
      console.error('Error loading users:', error);
      this.error = error.error?.message || 'Failed to load users';
      this.allUsers = [];
      this.filteredUsers = [];
    } finally {
      this.loading = false;
    }
  }

  filterUsers() {
    let filtered = [...this.allUsers];
    
    // Filter by search term
    if (this.searchTerm.trim()) {
      const search = this.searchTerm.toLowerCase();
      filtered = filtered.filter((u: any) => 
        u.name?.toLowerCase().includes(search) ||
        u.username?.toLowerCase().includes(search) ||
        u.email?.toLowerCase().includes(search)
      );
    }
    
    // Filter by role
    if (this.selectedRole !== 'all') {
      filtered = filtered.filter((u: any) => u.role === this.selectedRole);
    }
    
    this.filteredUsers = filtered;
  }

  onSearchChange() {
    this.filterUsers();
  }

  onRoleFilterChange() {
    this.filterUsers();
  }

  async approveUser(username: string) {
    try {
      // Find user by username to get ID
      const user = this.allUsers.find((u: any) => u.username === username);
      if (!user) {
        alert('User not found');
        return;
      }

      const response = await firstValueFrom(
        this.apiService.updateUser(user.id, { status: 'approved' })
      );

      if (response.success) {
        this.audioService.playSuccess();
        await this.loadPendingUsers(); // Reload list
        await this.loadAllUsers(); // Reload all users
      } else {
        alert(response.message || 'Failed to approve user');
        this.audioService.playError();
      }
    } catch (error: any) {
      console.error('Error approving user:', error);
      alert(error.error?.message || 'Failed to approve user');
      this.audioService.playError();
    }
  }

  async rejectUser(username: string) {
    if (!confirm(`Are you sure you want to reject user "${username}"? This will delete their account.`)) {
      return;
    }

    try {
      // Find user by username to get ID
      const user = this.allUsers.find((u: any) => u.username === username);
      if (!user) {
        alert('User not found');
        return;
      }

      // Delete user (reject = delete)
      const response = await firstValueFrom(
        this.apiService.deleteUser(user.id)
      );

      if (response.success) {
        this.audioService.playSuccess();
        await this.loadPendingUsers(); // Reload list
        await this.loadAllUsers(); // Reload all users
      } else {
        alert(response.message || 'Failed to reject user');
        this.audioService.playError();
      }
    } catch (error: any) {
      console.error('Error rejecting user:', error);
      alert(error.error?.message || 'Failed to reject user');
      this.audioService.playError();
    }
  }

  startEditRole(user: any) {
    this.editingUser = user.username;
    this.newRole = user.role;
  }

  cancelEditRole() {
    this.editingUser = null;
    this.newRole = '';
  }

  async saveRoleChange(username: string) {
    if (!this.newRole || this.newRole === '') {
      return;
    }

    // Prevent changing own role
    if (username === this.currentUsername) {
      alert('You cannot change your own role.');
      this.audioService.playError();
      return;
    }

    try {
      // Find user by username to get ID
      const user = this.allUsers.find((u: any) => u.username === username);
      if (!user) {
        alert('User not found');
        return;
      }

      const updateData: any = { role: this.newRole };
      
      // If changing to accounting, set status to pending if not already approved
      if (this.newRole === 'accounting' && user.status !== 'approved') {
        updateData.status = 'pending';
      }

      const response = await firstValueFrom(
        this.apiService.updateUser(user.id, updateData)
      );

      if (response.success) {
        this.audioService.playSuccess();
        this.editingUser = null;
        this.newRole = '';
        await this.loadPendingUsers(); // Reload pending list
        await this.loadAllUsers(); // Reload all users
      } else {
        alert(response.message || 'Failed to update user role');
        this.audioService.playError();
      }
    } catch (error: any) {
      console.error('Error updating user role:', error);
      alert(error.error?.message || 'Failed to update user role');
      this.audioService.playError();
    }
  }

  async deleteUser(username: string) {
    // Prevent deleting own account
    if (username === this.currentUsername) {
      alert('You cannot delete your own account.');
      this.audioService.playError();
      return;
    }

    if (!confirm(`Are you sure you want to delete user "${username}"? This action cannot be undone.`)) {
      return;
    }

    try {
      // Find user by username to get ID
      const user = this.allUsers.find((u: any) => u.username === username);
      if (!user) {
        alert('User not found');
        return;
      }

      const response = await firstValueFrom(
        this.apiService.deleteUser(user.id)
      );

      if (response.success) {
        this.audioService.playSuccess();
        await this.loadPendingUsers(); // Reload pending list
        await this.loadAllUsers(); // Reload all users
      } else {
        alert(response.message || 'Failed to delete user');
        this.audioService.playError();
      }
    } catch (error: any) {
      console.error('Error deleting user:', error);
      alert(error.error?.message || 'Failed to delete user');
      this.audioService.playError();
    }
  }

  getRoleBadgeClass(role: string): string {
    switch (role) {
      case 'admin':
        return 'role-badge-admin';
      case 'accounting':
        return 'role-badge-accounting';
      case 'student':
        return 'role-badge-student';
      default:
        return 'role-badge-default';
    }
  }

  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'approved':
        return 'status-badge-approved';
      case 'pending':
        return 'status-badge-pending';
      case 'rejected':
        return 'status-badge-rejected';
      default:
        return 'status-badge-default';
    }
  }
}
