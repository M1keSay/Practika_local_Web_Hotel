import { Routes } from '@angular/router';
import { authGuard, adminGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./features/home/home.component').then(m => m.HomeComponent) },
  { path: 'login', loadComponent: () => import('./features/auth/login.component').then(m => m.LoginComponent) },
  { path: 'register', loadComponent: () => import('./features/auth/register.component').then(m => m.RegisterComponent) },
  { path: 'hotels', loadComponent: () => import('./features/hotels/hotel-list.component').then(m => m.HotelListComponent) },
  { path: 'hotels/:id', loadComponent: () => import('./features/hotels/hotel-detail.component').then(m => m.HotelDetailComponent) },
  { path: 'bookings', loadComponent: () => import('./features/booking/my-bookings.component').then(m => m.MyBookingsComponent), canActivate: [authGuard] },
  { path: 'profile', loadComponent: () => import('./features/profile/profile.component').then(m => m.ProfileComponent), canActivate: [authGuard] },
  { path: 'admin', loadComponent: () => import('./features/admin/admin.component').then(m => m.AdminComponent), canActivate: [adminGuard] },
  { path: '**', redirectTo: '' }
];
