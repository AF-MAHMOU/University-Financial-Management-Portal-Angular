import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth';
import { AudioService } from '../../services/audio.service';

interface PendingUser {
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
  pendingUsers: PendingUser[] = [];
  allUsers: any[] = [];
  filteredUsers: any[] = [];
  searchTerm: string = '';
  selectedRole: string = 'all';
  editingUser: string | null = null;
  newRole: string = '';
  private authService = new AuthService();
  currentUsername: string | null = null;

  constructor(private audioService: AudioService) {}

  ngOnInit() {
    this.currentUsername = this.authService.getCurrentUsername();
    this.loadPendingUsers();
    this.loadAllUsers();
  }

  loadPendingUsers() {
    const users = JSON.parse(localStorage.getItem('uas_users') || '[]');
    this.allUsers = users;
    this.pendingUsers = users.filter((u: any) => u.role === 'accounting' && u.status === 'pending');
  }

  loadAllUsers() {
    const users = JSON.parse(localStorage.getItem('uas_users') || '[]');
    this.allUsers = users;
    this.filterUsers();
  }

  filterUsers() {
    let filtered = [...this.allUsers];
    
    // Filter by search term
    if (this.searchTerm.trim()) {
      const search = this.searchTerm.toLowerCase();
      filtered = filtered.filter((u: any) => 
        u.name.toLowerCase().includes(search) ||
        u.username.toLowerCase().includes(search) ||
        u.email.toLowerCase().includes(search)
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
    const users = JSON.parse(localStorage.getItem('uas_users') || '[]');
    const userIndex = users.findIndex((u: any) => u.username === username);
    
    if (userIndex !== -1) {
      users[userIndex].status = 'approved';
      localStorage.setItem('uas_users', JSON.stringify(users));
      this.audioService.playSuccess();
      this.loadPendingUsers(); // Reload list
    }
  }

  rejectUser(username: string) {
    const users = JSON.parse(localStorage.getItem('uas_users') || '[]');
    const filteredUsers = users.filter((u: any) => u.username !== username);
    localStorage.setItem('uas_users', JSON.stringify(filteredUsers));
    this.audioService.playSuccess();
    this.loadPendingUsers(); // Reload list
    this.loadAllUsers(); // Reload all users
  }

  startEditRole(user: any) {
    this.editingUser = user.username;
    this.newRole = user.role;
  }

  cancelEditRole() {
    this.editingUser = null;
    this.newRole = '';
  }

  saveRoleChange(username: string) {
    if (!this.newRole || this.newRole === '') {
      return;
    }

    // Prevent changing own role
    if (username === this.currentUsername) {
      alert('You cannot change your own role.');
      this.audioService.playError();
      return;
    }

    const users = JSON.parse(localStorage.getItem('uas_users') || '[]');
    const userIndex = users.findIndex((u: any) => u.username === username);
    
    if (userIndex !== -1) {
      users[userIndex].role = this.newRole;
      // If changing to accounting, set status to pending if not already set
      if (this.newRole === 'accounting' && !users[userIndex].status) {
        users[userIndex].status = 'pending';
      }
      // If changing from accounting, remove status
      if (users[userIndex].role !== 'accounting' && users[userIndex].status) {
        delete users[userIndex].status;
      }
      localStorage.setItem('uas_users', JSON.stringify(users));
      this.audioService.playSuccess();
      this.editingUser = null;
      this.newRole = '';
      this.loadPendingUsers(); // Reload pending list
      this.loadAllUsers(); // Reload all users
    }
  }

  deleteUser(username: string) {
    // Prevent deleting own account
    if (username === this.currentUsername) {
      alert('You cannot delete your own account.');
      this.audioService.playError();
      return;
    }

    if (!confirm(`Are you sure you want to delete user "${username}"? This action cannot be undone.`)) {
      return;
    }

    const users = JSON.parse(localStorage.getItem('uas_users') || '[]');
    const filteredUsers = users.filter((u: any) => u.username !== username);
    localStorage.setItem('uas_users', JSON.stringify(filteredUsers));
    this.audioService.playSuccess();
    this.loadPendingUsers(); // Reload pending list
    this.loadAllUsers(); // Reload all users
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

