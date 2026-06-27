import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../core/services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  template: `
    <header class="header">
      <div class="header-container">
        <a routerLink="/" class="logo">
          <span class="logo-icon">🏨</span>
          <span class="logo-text">Hotel<span class="logo-accent">Booking</span></span>
        </a>

        <nav class="nav" [class.open]="menuOpen">
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}" class="nav-link" (click)="menuOpen = false">Главная</a>
          <a routerLink="/hotels" routerLinkActive="active" class="nav-link" (click)="menuOpen = false">Отели</a>
          
          <ng-container *ngIf="authService.isLoggedIn">
            <a routerLink="/bookings" routerLinkActive="active" class="nav-link" (click)="menuOpen = false">Мои брони</a>
            <a routerLink="/profile" routerLinkActive="active" class="nav-link" (click)="menuOpen = false">Профиль</a>
            <a *ngIf="authService.isAdmin" routerLink="/admin" routerLinkActive="active" class="nav-link nav-admin" (click)="menuOpen = false">Админ</a>
          </ng-container>
        </nav>

        <div class="header-actions">
          <ng-container *ngIf="!authService.isLoggedIn">
            <a routerLink="/login" class="btn btn-secondary btn-sm">Войти</a>
            <a routerLink="/register" class="btn btn-primary btn-sm">Регистрация</a>
          </ng-container>
          <ng-container *ngIf="authService.isLoggedIn">
            <span class="user-name">{{ authService.currentUser?.username }}</span>
            <button class="btn btn-secondary btn-sm" (click)="logout()">Выйти</button>
          </ng-container>
        </div>

        <button class="burger" (click)="menuOpen = !menuOpen" [class.active]="menuOpen">
          <span></span><span></span><span></span>
        </button>
      </div>
    </header>
  `,
  styles: [`
    .header {
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(20px);
      border-bottom: 1px solid var(--border-light);
      position: sticky;
      top: 0;
      z-index: 1000;
      box-shadow: 0 2px 20px rgba(0,0,0,0.06);
    }
    .header-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 72px;
    }
    .logo {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 1.4rem;
      font-weight: 800;
    }
    .logo-icon { font-size: 1.8rem; }
    .logo-text { color: var(--text-primary); }
    .logo-accent { color: var(--primary); }
    
    .nav {
      display: flex;
      gap: 8px;
    }
    .nav-link {
      padding: 8px 16px;
      border-radius: var(--radius-sm);
      font-weight: 500;
      font-size: 0.9rem;
      color: var(--text-secondary);
      transition: var(--transition);
    }
    .nav-link:hover, .nav-link.active {
      color: var(--primary);
      background: rgba(21, 101, 192, 0.08);
    }
    .nav-admin {
      color: var(--accent);
    }
    .nav-admin:hover, .nav-admin.active {
      color: var(--accent);
      background: rgba(255, 111, 0, 0.08);
    }
    
    .header-actions {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .user-name {
      font-weight: 600;
      font-size: 0.9rem;
      color: var(--primary);
    }
    
    .burger {
      display: none;
      flex-direction: column;
      gap: 5px;
      background: none;
      border: none;
      cursor: pointer;
      padding: 8px;
    }
    .burger span {
      display: block;
      width: 24px;
      height: 2px;
      background: var(--text-primary);
      transition: var(--transition);
    }
    .burger.active span:nth-child(1) { transform: rotate(45deg) translate(5px, 5px); }
    .burger.active span:nth-child(2) { opacity: 0; }
    .burger.active span:nth-child(3) { transform: rotate(-45deg) translate(5px, -5px); }
    
    @media (max-width: 768px) {
      .nav {
        display: none;
        position: absolute;
        top: 72px;
        left: 0;
        right: 0;
        background: white;
        flex-direction: column;
        padding: 16px 24px;
        box-shadow: var(--shadow-lg);
      }
      .nav.open { display: flex; }
      .header-actions { display: none; }
      .burger { display: flex; }
    }
  `]
})
export class HeaderComponent {
  menuOpen = false;
  
  constructor(public authService: AuthService, private router: Router) {}

  logout() {
    this.authService.logout();
    this.router.navigate(['/']);
  }
}
