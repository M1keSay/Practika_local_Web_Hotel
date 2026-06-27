import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { Hotel } from '../../core/models/models';

@Component({
  selector: 'app-hotel-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="page-content">
      <div class="container">
        <h1 class="page-title animate-fade-in">🏨 Каталог отелей</h1>
        
        <!-- Filters -->
        <div class="filters animate-fade-in">
          <div class="filter-row">
            <div class="filter-group">
              <label>🔍 Поиск</label>
              <input type="text" class="form-control" placeholder="Название или город..." [(ngModel)]="filters.name" (input)="applyFilters()">
            </div>
            <div class="filter-group">
              <label>📍 Город</label>
              <select class="form-control" [(ngModel)]="filters.city" (change)="applyFilters()">
                <option value="">Все города</option>
                <option *ngFor="let city of cities" [value]="city">{{ city }}</option>
              </select>
            </div>
            <div class="filter-group">
              <label>⭐ Мин. звёзд</label>
              <select class="form-control" [(ngModel)]="filters.minStars" (change)="applyFilters()">
                <option [ngValue]="null">Любой</option>
                <option [ngValue]="3">3+ звезды</option>
                <option [ngValue]="4">4+ звезды</option>
                <option [ngValue]="5">5 звёзд</option>
              </select>
            </div>
            <button class="btn btn-secondary btn-sm" (click)="resetFilters()">Сбросить</button>
          </div>
        </div>

        <!-- Results count -->
        <p class="results-count" *ngIf="!loading">Найдено отелей: <strong>{{ filteredHotels.length }}</strong></p>

        <!-- Hotel grid -->
        <div class="hotel-grid" *ngIf="!loading">
          <div class="hotel-card" *ngFor="let hotel of filteredHotels">
            <div class="hotel-image">
              <img [src]="hotel.imageUrl || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800'" [alt]="hotel.name">
              <div class="hotel-stars">
                <span *ngFor="let s of getStars(hotel.starRating)" class="star">★</span>
              </div>
              <div class="hotel-city-badge">📍 {{ hotel.city }}</div>
            </div>
            <div class="hotel-body">
              <h3>{{ hotel.name }}</h3>
              <p class="address">{{ hotel.address }}</p>
              <p class="desc">{{ hotel.description | slice:0:120 }}...</p>
              <div class="hotel-meta">
                <div class="price" *ngIf="hotel.minPrice">
                  от <span>{{ hotel.minPrice | number:'1.0-0' }} ₽</span>
                </div>
                <div class="rating" *ngIf="hotel.averageRating">
                  ⭐ {{ hotel.averageRating | number:'1.1-1' }}
                </div>
                <div class="rooms" *ngIf="hotel.roomCount">
                  🛏️ {{ hotel.roomCount }} номеров
                </div>
              </div>
              <a [routerLink]="['/hotels', hotel.id]" class="btn btn-primary" style="width: 100%;">Подробнее →</a>
            </div>
          </div>
        </div>

        <div class="loading-spinner" *ngIf="loading"><div class="spinner"></div></div>

        <div class="empty-state" *ngIf="!loading && filteredHotels.length === 0">
          <div class="icon">🔍</div>
          <h3>Отели не найдены</h3>
          <p>Попробуйте изменить параметры поиска</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .filters {
      background: white;
      padding: 24px;
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-sm);
      margin-bottom: 24px;
    }
    .filter-row {
      display: flex;
      gap: 16px;
      align-items: flex-end;
    }
    .filter-group {
      flex: 1;
    }
    .filter-group label {
      display: block;
      font-size: 0.85rem;
      font-weight: 600;
      color: var(--text-secondary);
      margin-bottom: 6px;
    }
    .results-count {
      color: var(--text-secondary);
      font-size: 0.9rem;
      margin-bottom: 24px;
    }
    .hotel-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 28px;
    }
    .hotel-card {
      background: white;
      border-radius: var(--radius-lg);
      overflow: hidden;
      box-shadow: var(--shadow-sm);
      transition: var(--transition);
      display: flex;
      flex-direction: column;
    }
    .hotel-card:hover {
      transform: translateY(-6px);
      box-shadow: var(--shadow-xl);
    }
    .hotel-image {
      position: relative;
      height: 240px;
      overflow: hidden;
    }
    .hotel-image img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.5s ease;
    }
    .hotel-card:hover .hotel-image img { transform: scale(1.06); }
    .hotel-stars {
      position: absolute;
      top: 16px;
      right: 16px;
      background: rgba(0,0,0,0.5);
      backdrop-filter: blur(10px);
      padding: 6px 12px;
      border-radius: 50px;
      color: #FFC107;
    }
    .hotel-city-badge {
      position: absolute;
      bottom: 16px;
      left: 16px;
      background: rgba(255,255,255,0.9);
      backdrop-filter: blur(10px);
      padding: 6px 14px;
      border-radius: 50px;
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--text-primary);
    }
    .hotel-body {
      padding: 24px;
      flex: 1;
      display: flex;
      flex-direction: column;
    }
    .hotel-body h3 {
      font-size: 1.3rem;
      font-weight: 700;
      margin-bottom: 6px;
    }
    .address {
      font-size: 0.85rem;
      color: var(--text-muted);
      margin-bottom: 10px;
    }
    .desc {
      font-size: 0.9rem;
      color: var(--text-secondary);
      line-height: 1.6;
      margin-bottom: 16px;
      flex: 1;
    }
    .hotel-meta {
      display: flex;
      gap: 16px;
      align-items: center;
      margin-bottom: 16px;
      flex-wrap: wrap;
    }
    .price {
      font-size: 0.85rem;
      color: var(--text-secondary);
    }
    .price span {
      font-size: 1.2rem;
      font-weight: 800;
      color: var(--primary);
    }
    .rating, .rooms {
      font-size: 0.85rem;
      font-weight: 600;
      color: var(--text-secondary);
    }
    @media (max-width: 768px) {
      .filter-row { flex-direction: column; }
      .hotel-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class HotelListComponent implements OnInit {
  hotels: Hotel[] = [];
  filteredHotels: Hotel[] = [];
  cities: string[] = [];
  loading = true;
  filters = { name: '', city: '', minStars: null as number | null };

  constructor(private apiService: ApiService, private route: ActivatedRoute) {}

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      if (params['search']) {
        this.filters.name = params['search'];
      }
    });
    this.loadHotels();
  }

  loadHotels() {
    this.apiService.getHotels().subscribe({
      next: (hotels) => {
        this.hotels = hotels;
        this.cities = [...new Set(hotels.map(h => h.city))];
        this.applyFilters();
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  applyFilters() {
    this.filteredHotels = this.hotels.filter(h => {
      const matchName = !this.filters.name || 
        h.name.toLowerCase().includes(this.filters.name.toLowerCase()) ||
        h.city.toLowerCase().includes(this.filters.name.toLowerCase());
      const matchCity = !this.filters.city || h.city === this.filters.city;
      const matchStars = !this.filters.minStars || h.starRating >= this.filters.minStars;
      return matchName && matchCity && matchStars;
    });
  }

  resetFilters() {
    this.filters = { name: '', city: '', minStars: null };
    this.applyFilters();
  }

  getStars(count: number): number[] {
    return Array(count).fill(0);
  }
}
