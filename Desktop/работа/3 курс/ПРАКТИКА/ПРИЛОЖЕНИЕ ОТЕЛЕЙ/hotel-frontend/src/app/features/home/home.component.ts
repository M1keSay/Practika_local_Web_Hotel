import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { Hotel } from '../../core/models/models';
import { Router } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <!-- Hero Section -->
    <section class="hero">
      <div class="hero-overlay"></div>
      <div class="hero-content animate-fade-in">
        <h1>Найдите идеальный отель<br>для вашего путешествия</h1>
        <p>Бронируйте лучшие отели России по выгодным ценам. Более 1000 отелей в 50 городах.</p>
        
        <div class="search-box">
          <div class="search-field">
            <span class="search-icon">📍</span>
            <input type="text" placeholder="Город или название отеля" [(ngModel)]="searchQuery" class="search-input" (keyup.enter)="search()">
          </div>
          <button class="btn btn-accent btn-lg" (click)="search()">
            🔍 Найти отель
          </button>
        </div>

        <div class="hero-stats">
          <div class="stat"><span class="stat-num">4</span><span class="stat-label">Городов</span></div>
          <div class="stat"><span class="stat-num">14</span><span class="stat-label">Номеров</span></div>
          <div class="stat"><span class="stat-num">100%</span><span class="stat-label">Довольных гостей</span></div>
        </div>
      </div>
    </section>

    <!-- Features -->
    <section class="features">
      <div class="container">
        <div class="features-grid">
          <div class="feature-card animate-slide-up">
            <div class="feature-icon">🏆</div>
            <h3>Лучшие цены</h3>
            <p>Гарантируем самые выгодные цены на бронирование отелей</p>
          </div>
          <div class="feature-card animate-slide-up" style="animation-delay: 0.1s">
            <div class="feature-icon">⚡</div>
            <h3>Мгновенное бронирование</h3>
            <p>Подтверждение бронирования за считанные секунды</p>
          </div>
          <div class="feature-card animate-slide-up" style="animation-delay: 0.2s">
            <div class="feature-icon">🛡️</div>
            <h3>Безопасность</h3>
            <p>Надёжная защита данных и безопасные платежи</p>
          </div>
          <div class="feature-card animate-slide-up" style="animation-delay: 0.3s">
            <div class="feature-icon">💬</div>
            <h3>Поддержка 24/7</h3>
            <p>Наша команда всегда готова помочь вам</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Popular Hotels -->
    <section class="popular-section">
      <div class="container">
        <div class="section-header">
          <h2 class="section-title">Популярные отели</h2>
          <a routerLink="/hotels" class="btn btn-secondary btn-sm">Все отели →</a>
        </div>
        
        <div class="hotel-grid" *ngIf="hotels.length > 0">
          <div class="hotel-card" *ngFor="let hotel of hotels.slice(0, 3)">
            <div class="hotel-image">
              <img [src]="hotel.imageUrl || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800'" [alt]="hotel.name">
              <div class="hotel-badge">
                <span *ngFor="let s of getStars(hotel.starRating)" class="star">★</span>
              </div>
            </div>
            <div class="hotel-info">
              <h3>{{ hotel.name }}</h3>
              <p class="hotel-location">📍 {{ hotel.city }}, {{ hotel.address }}</p>
              <p class="hotel-desc">{{ hotel.description | slice:0:100 }}...</p>
              <div class="hotel-footer">
                <div class="hotel-price" *ngIf="hotel.minPrice">
                  от <span>{{ hotel.minPrice | number:'1.0-0' }} ₽</span> / ночь
                </div>
                <div class="hotel-rating" *ngIf="hotel.averageRating">
                  ⭐ {{ hotel.averageRating | number:'1.1-1' }}
                </div>
              </div>
              <a [routerLink]="['/hotels', hotel.id]" class="btn btn-primary" style="width: 100%; margin-top: 12px;">Подробнее</a>
            </div>
          </div>
        </div>

        <div class="loading-spinner" *ngIf="loading">
          <div class="spinner"></div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .hero {
      position: relative;
      min-height: 600px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: url('https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=1600') center/cover no-repeat;
      overflow: hidden;
    }
    .hero-overlay {
      position: absolute;
      inset: 0;
      background: linear-gradient(135deg, rgba(13, 71, 161, 0.85) 0%, rgba(21, 101, 192, 0.7) 100%);
    }
    .hero-content {
      position: relative;
      z-index: 1;
      text-align: center;
      padding: 40px 24px;
      max-width: 800px;
    }
    .hero-content h1 {
      font-size: 3rem;
      font-weight: 800;
      color: white;
      line-height: 1.2;
      margin-bottom: 16px;
    }
    .hero-content > p {
      font-size: 1.15rem;
      color: rgba(255,255,255,0.85);
      margin-bottom: 40px;
    }
    .search-box {
      display: flex;
      background: rgba(255,255,255,0.15);
      backdrop-filter: blur(20px);
      border: 1px solid rgba(255,255,255,0.25);
      border-radius: var(--radius-xl);
      padding: 8px;
      gap: 8px;
      max-width: 600px;
      margin: 0 auto 40px;
    }
    .search-field {
      flex: 1;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 0 16px;
    }
    .search-icon { font-size: 1.2rem; }
    .search-input {
      flex: 1;
      border: none;
      background: none;
      color: white;
      font-size: 1rem;
      font-family: 'Inter', sans-serif;
      outline: none;
    }
    .search-input::placeholder { color: rgba(255,255,255,0.6); }
    
    .hero-stats {
      display: flex;
      justify-content: center;
      gap: 60px;
    }
    .stat { text-align: center; }
    .stat-num {
      display: block;
      font-size: 2rem;
      font-weight: 800;
      color: white;
    }
    .stat-label {
      font-size: 0.85rem;
      color: rgba(255,255,255,0.7);
    }

    /* Features */
    .features {
      padding: 80px 0;
      background: var(--bg-white);
    }
    .features-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 32px;
    }
    .feature-card {
      text-align: center;
      padding: 40px 24px;
      border-radius: var(--radius-lg);
      background: var(--bg-light);
      transition: var(--transition);
    }
    .feature-card:hover {
      transform: translateY(-6px);
      box-shadow: var(--shadow-lg);
      background: var(--bg-white);
    }
    .feature-icon {
      font-size: 2.5rem;
      margin-bottom: 16px;
    }
    .feature-card h3 {
      font-size: 1.1rem;
      font-weight: 700;
      margin-bottom: 8px;
      color: var(--text-primary);
    }
    .feature-card p {
      font-size: 0.9rem;
      color: var(--text-secondary);
      line-height: 1.6;
    }

    /* Popular */
    .popular-section {
      padding: 80px 0;
      background: var(--bg-light);
    }
    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 32px;
    }
    .hotel-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 32px;
    }
    .hotel-card {
      background: white;
      border-radius: var(--radius-lg);
      overflow: hidden;
      box-shadow: var(--shadow-sm);
      transition: var(--transition);
    }
    .hotel-card:hover {
      transform: translateY(-6px);
      box-shadow: var(--shadow-xl);
    }
    .hotel-image {
      position: relative;
      height: 220px;
      overflow: hidden;
    }
    .hotel-image img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.5s ease;
    }
    .hotel-card:hover .hotel-image img {
      transform: scale(1.08);
    }
    .hotel-badge {
      position: absolute;
      top: 16px;
      right: 16px;
      background: rgba(0,0,0,0.5);
      backdrop-filter: blur(10px);
      padding: 6px 12px;
      border-radius: 50px;
    }
    .hotel-info {
      padding: 24px;
    }
    .hotel-info h3 {
      font-size: 1.2rem;
      font-weight: 700;
      margin-bottom: 8px;
      color: var(--text-primary);
    }
    .hotel-location {
      font-size: 0.85rem;
      color: var(--text-muted);
      margin-bottom: 8px;
    }
    .hotel-desc {
      font-size: 0.9rem;
      color: var(--text-secondary);
      line-height: 1.6;
      margin-bottom: 16px;
    }
    .hotel-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .hotel-price {
      font-size: 0.85rem;
      color: var(--text-secondary);
    }
    .hotel-price span {
      font-size: 1.2rem;
      font-weight: 800;
      color: var(--primary);
    }
    .hotel-rating {
      font-size: 0.9rem;
      font-weight: 600;
    }

    @media (max-width: 1024px) {
      .features-grid { grid-template-columns: repeat(2, 1fr); }
      .hotel-grid { grid-template-columns: repeat(2, 1fr); }
    }
    @media (max-width: 768px) {
      .hero-content h1 { font-size: 2rem; }
      .search-box { flex-direction: column; }
      .hero-stats { gap: 30px; }
      .features-grid, .hotel-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class HomeComponent implements OnInit {
  hotels: Hotel[] = [];
  loading = true;
  searchQuery = '';

  constructor(private apiService: ApiService, private router: Router) {}

  ngOnInit() {
    this.apiService.getHotels().subscribe({
      next: (hotels) => {
        this.hotels = hotels;
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  search() {
    this.router.navigate(['/hotels'], { queryParams: { search: this.searchQuery } });
  }

  getStars(count: number): number[] {
    return Array(count).fill(0);
  }
}
