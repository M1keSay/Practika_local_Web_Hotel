import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { Hotel, Room, Review } from '../../core/models/models';

@Component({
  selector: 'app-hotel-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="page-content" *ngIf="hotel">
      <!-- Hotel Hero -->
      <div class="detail-hero">
        <img [src]="hotel.imageUrl || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1600'" [alt]="hotel.name">
        <div class="hero-overlay"></div>
        <div class="hero-info animate-fade-in">
          <div class="stars-row">
            <span *ngFor="let s of getStars(hotel.starRating)" class="star">★</span>
          </div>
          <h1>{{ hotel.name }}</h1>
          <p>📍 {{ hotel.city }}, {{ hotel.address }}</p>
        </div>
      </div>

      <div class="container">
        <div class="detail-grid">
          <!-- Main Content -->
          <div class="detail-main">
            <div class="detail-card animate-slide-up">
              <h2>Об отеле</h2>
              <p>{{ hotel.description }}</p>
              <div class="info-grid">
                <div class="info-item"><span class="info-icon">📞</span><span>{{ hotel.phone }}</span></div>
                <div class="info-item"><span class="info-icon">✉️</span><span>{{ hotel.email }}</span></div>
                <div class="info-item" *ngIf="hotel.averageRating"><span class="info-icon">⭐</span><span>Рейтинг: {{ hotel.averageRating | number:'1.1-1' }}</span></div>
                <div class="info-item" *ngIf="hotel.roomCount"><span class="info-icon">🛏️</span><span>{{ hotel.roomCount }} номеров</span></div>
              </div>
            </div>

            <!-- Rooms -->
            <div class="detail-card animate-slide-up">
              <h2>Доступные номера</h2>
              
              <div class="date-picker">
                <div class="form-group" style="flex:1">
                  <label>Дата заезда</label>
                  <input type="date" class="form-control" [(ngModel)]="checkIn" [min]="today" (change)="checkAvailability()">
                </div>
                <div class="form-group" style="flex:1">
                  <label>Дата выезда</label>
                  <input type="date" class="form-control" [(ngModel)]="checkOut" [min]="checkIn || today" (change)="checkAvailability()">
                </div>
              </div>

              <div class="room-list">
                <div class="room-card" *ngFor="let room of rooms">
                  <div class="room-image">
                    <img [src]="room.imageUrl || 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400'" [alt]="room.roomType">
                  </div>
                  <div class="room-info">
                    <div class="room-header">
                      <h3>{{ getRoomTypeName(room.roomType) }}</h3>
                      <span class="badge badge-info">Номер {{ room.roomNumber }}</span>
                    </div>
                    <p>{{ room.description }}</p>
                    <div class="room-meta">
                      <span>👤 до {{ room.capacity }} гостей</span>
                      <span class="room-price">{{ room.pricePerNight | number:'1.0-0' }} ₽ <small>/ ночь</small></span>
                    </div>
                    <button class="btn btn-accent" (click)="bookRoom(room)" *ngIf="authService.isLoggedIn && room.available">
                      Забронировать
                    </button>
                    <a routerLink="/login" class="btn btn-secondary btn-sm" *ngIf="!authService.isLoggedIn">
                      Войдите для бронирования
                    </a>
                  </div>
                </div>
              </div>

              <div class="empty-state" *ngIf="rooms.length === 0 && !loadingRooms">
                <div class="icon">🛏️</div>
                <h3>Нет доступных номеров</h3>
                <p>Попробуйте выбрать другие даты</p>
              </div>
            </div>

            <!-- Reviews -->
            <div class="detail-card animate-slide-up">
              <h2>Отзывы</h2>
              
              <div *ngIf="authService.isLoggedIn" class="review-form">
                <h3>Оставить отзыв</h3>
                <div class="rating-input">
                  <span *ngFor="let i of [1,2,3,4,5]" 
                        class="rating-star" 
                        [class.active]="newReview.rating >= i"
                        (click)="newReview.rating = i">★</span>
                </div>
                <textarea class="form-control" rows="3" placeholder="Ваш комментарий..." [(ngModel)]="newReview.comment"></textarea>
                <button class="btn btn-primary btn-sm" style="margin-top: 12px" (click)="submitReview()" [disabled]="!newReview.rating">Отправить</button>
              </div>

              <div class="reviews-list">
                <div class="review-item" *ngFor="let review of reviews">
                  <div class="review-header">
                    <strong>{{ review.username }}</strong>
                    <div class="review-stars">
                      <span *ngFor="let i of getStars(review.rating)" class="star small">★</span>
                    </div>
                    <span class="review-date">{{ review.createdAt | slice:0:10 }}</span>
                  </div>
                  <p>{{ review.comment }}</p>
                </div>
              </div>

              <div class="empty-state" *ngIf="reviews.length === 0" style="padding: 40px;">
                <p>Пока нет отзывов. Будьте первым!</p>
              </div>
            </div>
          </div>

          <!-- Sidebar -->
          <div class="detail-sidebar">
            <div class="sidebar-card animate-fade-in">
              <div class="price-highlight" *ngIf="hotel.minPrice">
                <span class="price-label">от</span>
                <span class="price-value">{{ hotel.minPrice | number:'1.0-0' }} ₽</span>
                <span class="price-label">за ночь</span>
              </div>
              <div class="sidebar-info">
                <div class="sidebar-row">
                  <span>Город:</span>
                  <strong>{{ hotel.city }}</strong>
                </div>
                <div class="sidebar-row">
                  <span>Звёзды:</span>
                  <strong>{{ hotel.starRating }} ⭐</strong>
                </div>
                <div class="sidebar-row" *ngIf="hotel.averageRating">
                  <span>Рейтинг:</span>
                  <strong>{{ hotel.averageRating | number:'1.1-1' }} / 5</strong>
                </div>
              </div>
              <a routerLink="/hotels" class="btn btn-secondary" style="width: 100%;">← Все отели</a>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Booking Modal -->
    <div class="modal-overlay" *ngIf="showBookingModal" (click)="showBookingModal = false">
      <div class="modal-content animate-fade-in" (click)="$event.stopPropagation()">
        <h2>Подтверждение бронирования</h2>
        <div class="booking-summary" *ngIf="selectedRoom">
          <p><strong>Отель:</strong> {{ hotel.name }}</p>
          <p><strong>Номер:</strong> {{ getRoomTypeName(selectedRoom.roomType) }} ({{ selectedRoom.roomNumber }})</p>
          <p><strong>Заезд:</strong> {{ checkIn }}</p>
          <p><strong>Выезд:</strong> {{ checkOut }}</p>
          <p><strong>Кол-во ночей:</strong> {{ getNights() }}</p>
          <p class="booking-total"><strong>Итого:</strong> {{ getTotal() | number:'1.0-0' }} ₽</p>
        </div>
        <div class="form-group">
          <label>Особые пожелания</label>
          <textarea class="form-control" rows="3" [(ngModel)]="specialRequests" placeholder="Например: ранний заезд, детская кроватка..."></textarea>
        </div>
        <div class="modal-actions">
          <button class="btn btn-secondary" (click)="showBookingModal = false">Отмена</button>
          <button class="btn btn-accent" (click)="confirmBooking()" [disabled]="bookingLoading">
            {{ bookingLoading ? 'Бронирование...' : 'Подтвердить бронирование' }}
          </button>
        </div>
      </div>
    </div>

    <div class="loading-spinner" *ngIf="!hotel"><div class="spinner"></div></div>
  `,
  styles: [`
    .detail-hero {
      position: relative;
      height: 400px;
      overflow: hidden;
    }
    .detail-hero img { width: 100%; height: 100%; object-fit: cover; }
    .detail-hero .hero-overlay {
      position: absolute;
      inset: 0;
      background: linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 60%);
    }
    .hero-info {
      position: absolute;
      bottom: 40px;
      left: 0;
      right: 0;
      padding: 0 24px;
      max-width: 1200px;
      margin: 0 auto;
      color: white;
    }
    .stars-row { margin-bottom: 12px; font-size: 1.3rem; color: #FFC107; }
    .hero-info h1 { font-size: 2.5rem; font-weight: 800; margin-bottom: 8px; }
    .hero-info p { font-size: 1.1rem; opacity: 0.9; }

    .detail-grid {
      display: grid;
      grid-template-columns: 1fr 340px;
      gap: 32px;
      padding: 40px 0;
    }
    .detail-card {
      background: white;
      border-radius: var(--radius-lg);
      padding: 32px;
      box-shadow: var(--shadow-sm);
      margin-bottom: 24px;
    }
    .detail-card h2 {
      font-size: 1.5rem;
      font-weight: 700;
      margin-bottom: 20px;
      color: var(--text-primary);
    }
    .info-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 16px;
      margin-top: 20px;
    }
    .info-item {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 0.9rem;
      color: var(--text-secondary);
    }
    .info-icon { font-size: 1.3rem; }

    /* Date Picker */
    .date-picker { display: flex; gap: 16px; margin-bottom: 24px; }

    /* Rooms */
    .room-card {
      display: flex;
      gap: 20px;
      padding: 20px;
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      margin-bottom: 16px;
      transition: var(--transition);
    }
    .room-card:hover { border-color: var(--primary-light); box-shadow: var(--shadow-md); }
    .room-image {
      width: 180px;
      height: 130px;
      border-radius: var(--radius-sm);
      overflow: hidden;
      flex-shrink: 0;
    }
    .room-image img { width: 100%; height: 100%; object-fit: cover; }
    .room-info { flex: 1; }
    .room-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
    .room-header h3 { font-size: 1.1rem; font-weight: 700; }
    .room-info > p { font-size: 0.85rem; color: var(--text-secondary); margin-bottom: 12px; }
    .room-meta {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
      font-size: 0.85rem;
      color: var(--text-secondary);
    }
    .room-price {
      font-size: 1.2rem;
      font-weight: 800;
      color: var(--primary);
    }
    .room-price small { font-size: 0.75rem; font-weight: 400; color: var(--text-muted); }

    /* Reviews */
    .review-form {
      background: var(--bg-light);
      padding: 20px;
      border-radius: var(--radius-md);
      margin-bottom: 24px;
    }
    .review-form h3 { font-size: 1rem; font-weight: 600; margin-bottom: 12px; }
    .rating-input { margin-bottom: 12px; }
    .rating-star {
      font-size: 1.8rem;
      color: var(--border);
      cursor: pointer;
      transition: var(--transition);
    }
    .rating-star.active { color: #FFC107; }
    .rating-star:hover { transform: scale(1.2); }
    .review-item {
      padding: 16px 0;
      border-bottom: 1px solid var(--border-light);
    }
    .review-header {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 8px;
    }
    .review-stars { color: #FFC107; font-size: 0.9rem; }
    .review-date { font-size: 0.8rem; color: var(--text-muted); }
    .review-item p { font-size: 0.9rem; color: var(--text-secondary); }
    .star.small { font-size: 0.85rem; }

    /* Sidebar */
    .sidebar-card {
      background: white;
      border-radius: var(--radius-lg);
      padding: 28px;
      box-shadow: var(--shadow-md);
      position: sticky;
      top: 100px;
    }
    .price-highlight {
      text-align: center;
      padding: 20px;
      background: var(--primary-gradient);
      border-radius: var(--radius-md);
      color: white;
      margin-bottom: 24px;
    }
    .price-label { display: block; font-size: 0.85rem; opacity: 0.8; }
    .price-value { display: block; font-size: 2.5rem; font-weight: 800; }
    .sidebar-info { margin-bottom: 24px; }
    .sidebar-row {
      display: flex;
      justify-content: space-between;
      padding: 12px 0;
      border-bottom: 1px solid var(--border-light);
      font-size: 0.9rem;
    }

    /* Modal */
    .modal-overlay {
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.5);
      backdrop-filter: blur(5px);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 2000;
      padding: 20px;
    }
    .modal-content {
      background: white;
      border-radius: var(--radius-xl);
      padding: 40px;
      max-width: 500px;
      width: 100%;
      box-shadow: var(--shadow-xl);
    }
    .modal-content h2 { font-size: 1.5rem; font-weight: 700; margin-bottom: 24px; }
    .booking-summary {
      background: var(--bg-light);
      padding: 20px;
      border-radius: var(--radius-md);
      margin-bottom: 20px;
    }
    .booking-summary p { margin-bottom: 8px; font-size: 0.9rem; }
    .booking-total {
      font-size: 1.2rem !important;
      color: var(--primary);
      padding-top: 12px;
      border-top: 1px solid var(--border);
      margin-top: 8px;
    }
    .modal-actions { display: flex; gap: 12px; justify-content: flex-end; margin-top: 20px; }

    @media (max-width: 1024px) {
      .detail-grid { grid-template-columns: 1fr; }
    }
    @media (max-width: 768px) {
      .hero-info h1 { font-size: 1.8rem; }
      .room-card { flex-direction: column; }
      .room-image { width: 100%; height: 180px; }
      .date-picker { flex-direction: column; }
    }
  `]
})
export class HotelDetailComponent implements OnInit {
  hotel!: Hotel;
  rooms: Room[] = [];
  reviews: Review[] = [];
  loadingRooms = false;
  
  today = new Date().toISOString().split('T')[0];
  checkIn = '';
  checkOut = '';

  showBookingModal = false;
  selectedRoom: Room | null = null;
  specialRequests = '';
  bookingLoading = false;

  newReview = { rating: 0, comment: '' };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private apiService: ApiService,
    public authService: AuthService
  ) {}

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.apiService.getHotelById(id).subscribe(hotel => {
      this.hotel = hotel;
    });
    this.apiService.getRoomsByHotel(id).subscribe(rooms => this.rooms = rooms);
    this.apiService.getReviewsByHotel(id).subscribe(reviews => this.reviews = reviews);
  }

  checkAvailability() {
    if (this.checkIn && this.checkOut) {
      this.loadingRooms = true;
      this.apiService.getAvailableRooms(this.hotel.id, this.checkIn, this.checkOut).subscribe({
        next: (rooms) => { this.rooms = rooms; this.loadingRooms = false; },
        error: () => this.loadingRooms = false
      });
    }
  }

  bookRoom(room: Room) {
    if (!this.checkIn || !this.checkOut) {
      alert('Пожалуйста, выберите даты заезда и выезда');
      return;
    }
    this.selectedRoom = room;
    this.showBookingModal = true;
  }

  getNights(): number {
    if (!this.checkIn || !this.checkOut) return 0;
    const diff = new Date(this.checkOut).getTime() - new Date(this.checkIn).getTime();
    return Math.max(1, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  }

  getTotal(): number {
    return this.selectedRoom ? this.selectedRoom.pricePerNight * this.getNights() : 0;
  }

  confirmBooking() {
    if (!this.selectedRoom) return;
    this.bookingLoading = true;
    this.apiService.createBooking({
      roomId: this.selectedRoom.id,
      checkInDate: this.checkIn,
      checkOutDate: this.checkOut,
      specialRequests: this.specialRequests
    }).subscribe({
      next: () => {
        this.showBookingModal = false;
        this.bookingLoading = false;
        this.router.navigate(['/bookings']);
      },
      error: (err) => {
        alert(err.error?.error || 'Ошибка бронирования');
        this.bookingLoading = false;
      }
    });
  }

  submitReview() {
    this.apiService.createReview({
      hotelId: this.hotel.id,
      rating: this.newReview.rating,
      comment: this.newReview.comment
    }).subscribe({
      next: (review) => {
        this.reviews.unshift(review);
        this.newReview = { rating: 0, comment: '' };
      },
      error: (err) => alert(err.error?.error || 'Ошибка отправки отзыва')
    });
  }

  getRoomTypeName(type: string): string {
    const types: { [key: string]: string } = {
      'STANDARD': 'Стандарт',
      'SUPERIOR': 'Супериор',
      'DELUXE': 'Делюкс',
      'SUITE': 'Сьют'
    };
    return types[type] || type;
  }

  getStars(count: number): number[] {
    return Array(count).fill(0);
  }
}
