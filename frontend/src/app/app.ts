import { Component, OnInit, AfterViewInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';

// Layout components
import { NavbarComponent } from './layout/navbar/navbar';
import { SidebarComponent } from './layout/sidebar/sidebar';
import { SidebarService } from './services/sidebar.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    NavbarComponent,
    SidebarComponent
  ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class AppComponent implements OnInit, AfterViewInit {
  constructor(private sidebarService: SidebarService) {}

  ngOnInit() {
    // Update CSS variable based on sidebar state
    this.sidebarService.isOpen$.subscribe(isOpen => {
      document.documentElement.style.setProperty('--sidebar-width', isOpen ? '260px' : '70px');
    });
  }

  ngAfterViewInit() {
    // Use MutationObserver to watch for sidebar class changes as fallback
    const observer = new MutationObserver(() => {
      const sidebar = document.querySelector('.app-sidebar');
      if (sidebar) {
        const isCollapsed = sidebar.classList.contains('collapsed');
        document.documentElement.style.setProperty('--sidebar-width', isCollapsed ? '70px' : '260px');
      }
    });

    const sidebar = document.querySelector('.app-sidebar');
    if (sidebar) {
      observer.observe(sidebar, { attributes: true, attributeFilter: ['class'] });
    }
  }
}