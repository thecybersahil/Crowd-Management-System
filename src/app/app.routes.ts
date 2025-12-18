import { Routes } from '@angular/router';
import { Login } from './features/login/login';
import { Dashboard } from './features/dashboard/dashboard';
import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';
import { VisitorLogs } from './features/visitor-logs/visitor-logs';

export const routes: Routes = [
  { path: 'login', component: Login, canActivate: [guestGuard] },
  { path: 'dashboard', component: Dashboard, canActivate: [authGuard] },
  { path: 'visitor-logs', component: VisitorLogs, canActivate: [authGuard] },
  { path: '', redirectTo: 'login', pathMatch: 'full' }, 
];