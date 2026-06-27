import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { User } from '../../core/models/models';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-content">
      <div class="container">
        <h1 class="page-title animate-fade-in">👤 Профиль</h1>
        
        <div class="profile-grid" *ngIf="user">
          <div class="profile-card animate-slide-up">
            <div class="profile-header">
              <div class="avatar">{{ user.username?.charAt(0)?.toUpperCase() }}</div>
              <div>
                <h2>{{ user.firstName || user.username }} {{ user.lastName }}</h2>
                <span class="badge badge-primary">{{ user.role }}</span>
              </div>
            </div>

            <div class="alert alert-success" *ngIf="success">Профиль успешно обновлён!</div>
            <div class="alert alert-danger" *ngIf="error">{{ error }}</div>

            <form (ngSubmit)="save()">
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
                <div class="form-group">
                  <label>Имя</label>
                  <input type="text" class="form-control" [(ngModel)]="user.firstName" name="firstName">
                </div>
                <div class="form-group">
                  <label>Фамилия</label>
                  <input type="text" class="form-control" [(ngModel)]="user.lastName" name="lastName">
                </div>
              </div>
              <div class="form-group">
                <label>Email</label>
                <input type="email" class="form-control" [(ngModel)]="user.email" name="email">
              </div>
              <div class="form-group">
                <label>Телефон</label>
                <input type="tel" class="form-control" [(ngModel)]="user.phone" name="phone">
              </div>
              <div class="form-group">
                <label>Имя пользователя</label>
                <input type="text" class="form-control" [value]="user.username" disabled>
              </div>
              <button type="submit" class="btn btn-primary" [disabled]="saving">
                {{ saving ? 'Сохранение...' : 'Сохранить изменения' }}
              </button>
            </form>
          </div>
        </div>

        <div class="loading-spinner" *ngIf="!user"><div class="spinner"></div></div>
      </div>
    </div>
  `,
  styles: [`
    .profile-grid {
      max-width: 600px;
    }
    .profile-card {
      background: white;
      border-radius: var(--radius-xl);
      padding: 40px;
      box-shadow: var(--shadow-md);
    }
    .profile-header {
      display: flex;
      align-items: center;
      gap: 20px;
      margin-bottom: 32px;
      padding-bottom: 24px;
      border-bottom: 1px solid var(--border-light);
    }
    .avatar {
      width: 64px;
      height: 64px;
      border-radius: 50%;
      background: var(--primary-gradient);
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.8rem;
      font-weight: 800;
    }
    .profile-header h2 { font-size: 1.5rem; font-weight: 700; }
  `]
})
export class ProfileComponent implements OnInit {
  user: User | null = null;
  saving = false;
  success = false;
  error = '';

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    this.apiService.getProfile().subscribe(user => this.user = user);
  }

  save() {
    if (!this.user) return;
    this.saving = true;
    this.success = false;
    this.error = '';
    this.apiService.updateProfile(this.user).subscribe({
      next: (updated) => {
        this.user = updated;
        this.saving = false;
        this.success = true;
        setTimeout(() => this.success = false, 3000);
      },
      error: (err) => {
        this.error = err.error?.error || 'Ошибка обновления';
        this.saving = false;
      }
    });
  }
}
