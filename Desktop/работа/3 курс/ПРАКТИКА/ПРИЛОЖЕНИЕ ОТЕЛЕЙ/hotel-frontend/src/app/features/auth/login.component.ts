import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-page">
      <div class="auth-card animate-fade-in">
        <div class="auth-header">
          <span class="auth-icon">🔐</span>
          <h1>Вход в систему</h1>
          <p>Войдите в свой аккаунт для бронирования</p>
        </div>

        <div class="alert alert-danger" *ngIf="error">{{ error }}</div>

        <form (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label>Имя пользователя</label>
            <input type="text" class="form-control" [(ngModel)]="username" name="username" placeholder="Введите логин" required>
          </div>
          <div class="form-group">
            <label>Пароль</label>
            <input type="password" class="form-control" [(ngModel)]="password" name="password" placeholder="Введите пароль" required>
          </div>
          <button type="submit" class="btn btn-primary btn-lg" style="width: 100%;" [disabled]="loading">
            {{ loading ? 'Вход...' : 'Войти' }}
          </button>
        </form>

        <div class="auth-footer">
          <p>Нет аккаунта? <a routerLink="/register">Зарегистрироваться</a></p>
        </div>

        <div class="auth-demo">
          <p><strong>Тестовые аккаунты:</strong></p>
          <p>Админ: <code>admin</code> / <code>admin123</code></p>
          <p>Клиент: <code>user</code> / <code>user123</code></p>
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
      max-width: 440px;
      box-shadow: var(--shadow-xl);
    }
    .auth-header {
      text-align: center;
      margin-bottom: 32px;
    }
    .auth-icon {
      font-size: 3rem;
      display: block;
      margin-bottom: 16px;
    }
    .auth-header h1 {
      font-size: 1.8rem;
      font-weight: 800;
      color: var(--text-primary);
      margin-bottom: 8px;
    }
    .auth-header p {
      color: var(--text-muted);
      font-size: 0.95rem;
    }
    .auth-footer {
      text-align: center;
      margin-top: 24px;
      font-size: 0.9rem;
      color: var(--text-secondary);
    }
    .auth-footer a {
      color: var(--primary);
      font-weight: 600;
    }
    .auth-footer a:hover {
      text-decoration: underline;
    }
    .auth-demo {
      margin-top: 20px;
      padding: 16px;
      background: var(--bg-light);
      border-radius: var(--radius-sm);
      font-size: 0.8rem;
      color: var(--text-secondary);
    }
    .auth-demo code {
      background: var(--primary-lighter);
      padding: 2px 6px;
      border-radius: 4px;
      font-size: 0.8rem;
      color: var(--primary-dark);
    }
  `]
})
export class LoginComponent {
  username = '';
  password = '';
  error = '';
  loading = false;

  constructor(private authService: AuthService, private router: Router) {}

  onSubmit() {
    this.loading = true;
    this.error = '';
    this.authService.login({ username: this.username, password: this.password }).subscribe({
      next: () => {
        this.router.navigate(['/']);
      },
      error: (err) => {
        this.error = err.error?.error || 'Ошибка входа. Проверьте логин и пароль.';
        this.loading = false;
      }
    });
  }
}
