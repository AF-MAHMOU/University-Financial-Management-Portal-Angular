import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { RouterLink, RouterLinkActive, Router, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth';
import { SidebarService } from '../../services/sidebar.service';
import { Subscription, filter } from 'rxjs';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css'
})
export class SidebarComponent implements OnInit, OnDestroy {

  isOpen = true; // Start open, can be toggled
  private authService = new AuthService();
  private routerSubscription?: Subscription;

  constructor(
    private sidebarService: SidebarService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    // Sync with service
    this.sidebarService.isOpen$.subscribe(open => {
      this.isOpen = open;
    });
  }

  ngOnInit() {
    // Subscribe to router navigation events to refresh on route changes
    this.routerSubscription = this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        // Force change detection to update sidebar when navigation occurs
        // This ensures the sidebar updates immediately after login/logout
        this.cdr.detectChanges();
      });
  }

  ngOnDestroy() {
    // Clean up subscription
    if (this.routerSubscription) {
      this.routerSubscription.unsubscribe();
    }
  }

  toggleSidebar() {
    this.isOpen = !this.isOpen;
    this.sidebarService.setOpen(this.isOpen);
  }

  isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }

  isAdmin() {
    // Check current state directly instead of using cached value
    return this.authService.getCurrentUserRole() === 'admin';
  }

  isAccounting() {
    // Check current state directly instead of using cached value
    return this.authService.getCurrentUserRole() === 'accounting';
  }
}
