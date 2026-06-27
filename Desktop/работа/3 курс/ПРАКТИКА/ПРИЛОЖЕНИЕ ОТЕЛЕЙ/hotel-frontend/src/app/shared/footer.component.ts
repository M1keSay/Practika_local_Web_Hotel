import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  template: `
    <footer class="footer">
      <div class="footer-container">
        <div class="footer-brand">
          <span class="footer-logo">🏨 Hotel<span>Booking</span></span>
          <p>Лучший сервис бронирования отелей. Найдите идеальный номер для вашего путешествия.</p>
        </div>
        <div class="footer-links">
          <h4>Навигация</h4>
          <a routerLink="/">Главная</a>
          <a routerLink="/hotels">Отели</a>
          <a routerLink="/bookings">Мои бронирования</a>
        </div>
        <div class="footer-links">
          <h4>Контакты</h4>
          <p>📞 +7 (800) 123-45-67</p>
          <p>✉️ support&#64;hotelbooking.ru</p>
          <p>📍 Самара, Россия</p>
        </div>
      </div>
      <div class="footer-bottom">
        <p>&copy; 2026 Бронирование отелей. Все права защищены.</p>
      </div>
    </footer>
  `,
  styles: [`
    .footer {
      background: var(--primary-gradient);
      color: var(--text-white);
      padding: 60px 0 0;
    }
    .footer-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 24px;
      display: grid;
      grid-template-columns: 2fr 1fr 1fr;
      gap: 48px;
    }
    .footer-logo {
      font-size: 1.4rem;
      font-weight: 800;
      display: block;
      margin-bottom: 12px;
    }
    .footer-logo span { color: var(--primary-lighter); }
    .footer-brand p {
      font-size: 0.9rem;
      opacity: 0.8;
      line-height: 1.7;
    }
    .footer-links h4 {
      font-size: 1rem;
      font-weight: 700;
      margin-bottom: 16px;
      text-transform: uppercase;
      letter-spacing: 1px;
      font-size: 0.85rem;
    }
    .footer-links a, .footer-links p {
      display: block;
      font-size: 0.9rem;
      opacity: 0.8;
      margin-bottom: 10px;
      transition: var(--transition);
    }
    .footer-links a:hover { opacity: 1; padding-left: 4px; }
    .footer-bottom {
      text-align: center;
      padding: 24px;
      margin-top: 48px;
      border-top: 1px solid rgba(255,255,255,0.15);
      font-size: 0.85rem;
      opacity: 0.7;
    }
    @media (max-width: 768px) {
      .footer-container { grid-template-columns: 1fr; gap: 32px; }
    }
  `]
})
export class FooterComponent { }
