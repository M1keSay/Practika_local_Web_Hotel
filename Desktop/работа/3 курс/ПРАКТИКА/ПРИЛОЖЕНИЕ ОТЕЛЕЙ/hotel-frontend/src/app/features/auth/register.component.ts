import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-page">
      <div class="auth-card animate-fade-in">
        <div class="auth-header">
          <span class="auth-icon">📝</span>
          <h1>Регистрация</h1>
          <p>Создайте аккаунт для бронирования отелей</p>
        </div>

        <div class="alert alert-danger" *ngIf="error">{{ error }}</div>

        <form (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label>Имя пользователя *</label>
            <input type="text" class="form-control" [(ngModel)]="form.username" name="username" placeholder="Минимум 3 символа" required>
          </div>
          <div class="form-group">
            <label>Email *</label>
            <input type="email" class="form-control" [(ngModel)]="form.email" name="email" placeholder="example@mail.ru" required>
          </div>
          <div class="form-group">
            <label>Пароль *</label>
            <input type="password" class="form-control" [(ngModel)]="form.password" name="password" placeholder="Минимум 6 символов" required>
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
            <div class="form-group">
              <label>Имя</label>
              <input type="text" class="form-control" [(ngModel)]="form.firstName" name="firstName" placeholder="Иван">
            </div>
            <div class="form-group">
              <label>Фамилия</label>
              <input type="text" class="form-control" [(ngModel)]="form.lastName" name="lastName" placeholder="Петров">
            </div>
          </div>
          <div class="form-group">
            <label>Телефон</label>
            <input type="tel" class="form-control" [(ngModel)]="form.phone" name="phone" placeholder="+7 999 123 45 67">
          </div>
          <button type="submit" class="btn btn-primary btn-lg" style="width: 100%;" [disabled]="loading">
            {{ loading ? 'Регистрация...' : 'Зарегистрироваться' }}
          </button>
        </form>

        <div class="auth-footer">
          <p>Уже есть аккаунт? <a routerLink="/login">Войти</a></p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-page {
      min-height: calc(100vh - 160px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 40px 24px;
      background: linear-gradient(135deg, var(--bg-light) 0%, #DBEAFE 100%);
    }
    .auth-card {
      background: white;
      border-radius: var(--radius-xl);
      padding: 48px;
      width: 100%;
      max-width: 500px;
      box-shadow: var(--shadow-xl);
    }
    .auth-header {
      text-align: center;
      margin-bottom: 32px;
    }
    .auth-icon { font-size: 3rem; display: block; margin-bottom: 16px; }
    .auth-header h1 { font-size: 1.8rem; font-weight: 800; margin-bottom: 8px; }
    .auth-header p { color: var(--text-muted); }
    .auth-footer { text-align: center; margin-top: 24px; font-size: 0.9rem; color: var(--text-secondary); }
    .auth-footer a { color: var(--primary); font-weight: 600; }
  `]
})
export class RegisterComponent {
  form = { username: '', email: '', password: '', firstName: '', lastName: '', phone: '' };
  error = '';
  loading = false;

  constructor(private authService: AuthService, private router: Router) {}

  onSubmit() {
    this.loading = true;
    this.error = '';
    this.authService.register(this.form).subscribe({
      next: () => this.router.navigate(['/']),
      error: (err) => {
        this.error = err.error?.error || 'Ошибка регистрации';
        this.loading = false;
      }
    });
  }
}
