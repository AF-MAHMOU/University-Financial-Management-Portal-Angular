import { Routes } from '@angular/router';

// Guards
import { AuthGuard } from './services/auth.guard';
import { GuestGuard } from './services/guest.guard';
import { AdminGuard } from './services/admin.guard';
import { AccountingGuard } from './services/accounting.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  // Guest-only pages (lazy loaded)
  { 
    path: 'login', 
    loadComponent: () => import('./pages/login/login').then(m => m.Login),
    canActivate: [GuestGuard] 
  },
  { 
    path: 'signup', 
    loadComponent: () => import('./pages/signup/signup').then(m => m.Signup),
    canActivate: [GuestGuard] 
  },
  { 
    path: 'forgot-password', 
    loadComponent: () => import('./pages/forgot-password/forgot-password').then(m => m.ForgotPassword),
    canActivate: [GuestGuard] 
  },

  // Home page (public, lazy loaded)
  { 
    path: 'home', 
    loadComponent: () => import('./pages/home/home').then(m => m.Home)
  },

  // Authenticated pages (lazy loaded)
  { 
    path: 'profile', 
    loadComponent: () => import('./pages/profile/profile').then(m => m.Profile),
    canActivate: [AuthGuard] 
  },
  { 
    path: 'edit-profile', 
    loadComponent: () => import('./pages/edit-profile/edit-profile').then(m => m.EditProfile),
    canActivate: [AuthGuard] 
  },
  {
    path: 'student-fees',
    loadComponent: () => import('./pages/student-fees/student-fees').then(m => m.StudentFees),
    canActivate: [AuthGuard]
  },
  {
    path: 'chat',
    loadComponent: () => import('./pages/chat/chat').then(m => m.Chat),
    canActivate: [AuthGuard]
  },

  // Admin-only pages (lazy loaded)
  { 
    path: 'admin', 
    loadComponent: () => import('./pages/admin/admin').then(m => m.Admin),
    canActivate: [AuthGuard, AdminGuard] 
  },
  
  // Accounting and Admin pages (lazy loaded)
  { 
    path: 'payroll', 
    loadComponent: () => import('./pages/payroll/payroll').then(m => m.Payroll),
    canActivate: [AuthGuard, AccountingGuard] 
  },
  { 
    path: 'budget', 
    loadComponent: () => import('./pages/budget/budget').then(m => m.Budget),
    canActivate: [AuthGuard, AccountingGuard] 
  },

  // Wildcard
  { path: '**', redirectTo: 'login' }
];