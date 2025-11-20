import { Component, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth';
import { SidebarService } from '../../services/sidebar.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css'
})
export class SidebarComponent implements OnInit {

  isOpen = true; // Start open, can be toggled
  userRole: string | null = null;
  private authService = new AuthService();

  constructor(private sidebarService: SidebarService) {
    // Sync with service
    this.sidebarService.isOpen$.subscribe(open => {
      this.isOpen = open;
    });
  }

  ngOnInit() {
    this.loadUserRole();
  }

  loadUserRole() {
    this.userRole = this.authService.getCurrentUserRole();
  }

  toggleSidebar() {
    this.isOpen = !this.isOpen;
    this.sidebarService.setOpen(this.isOpen);
  }

  isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }

  isAdmin() {
    return this.userRole === 'admin';
  }

  isAccounting() {
    return this.userRole === 'accounting';
  }
}
