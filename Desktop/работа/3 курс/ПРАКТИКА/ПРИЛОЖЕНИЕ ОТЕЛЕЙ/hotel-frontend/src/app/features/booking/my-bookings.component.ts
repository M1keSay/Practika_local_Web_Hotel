import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { Booking } from '../../core/models/models';

@Component({
  selector: 'app-my-bookings',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="page-content">
      <div class="container">
        <h1 class="page-title animate-fade-in">📋 Мои бронирования</h1>

        <div class="bookings-list" *ngIf="!loading && bookings.length > 0">
          <div class="booking-card animate-slide-up" *ngFor="let booking of bookings" [style.animation-delay]="getDelay(bookings.indexOf(booking))">
            <div class="booking-header">
              <div>
                <h3>{{ booking.hotelName }}</h3>
                <p class="booking-room">{{ getRoomTypeName(booking.roomType) }} — Номер {{ booking.roomNumber }}</p>
              </div>
              <span class="badge" [ngClass]="getStatusClass(booking.status)">
                {{ getStatusName(booking.status) }}
              </span>
            </div>
            <div class="booking-details">
              <div class="detail-item">
                <span class="detail-label">📅 Заезд</span>
                <span class="detail-value">{{ booking.checkInDate }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">📅 Выезд</span>
                <span class="detail-value">{{ booking.checkOutDate }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">💰 Стоимость</span>
                <span class="detail-value price">{{ booking.totalPrice | number:'1.0-0' }} ₽</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">🕐 Создано</span>
                <span class="detail-value">{{ booking.createdAt | slice:0:10 }}</span>
              </div>
            </div>
            <div class="booking-notes" *ngIf="booking.specialRequests">
              <strong>Пожелания:</strong> {{ booking.specialRequests }}
            </div>
            <div class="booking-actions">
              <button class="btn btn-danger btn-sm" 
                      *ngIf="booking.status !== 'CANCELLED' && booking.status !== 'COMPLETED'"
                      (click)="cancelBooking(booking)">
                Отменить бронирование
              </button>
            </div>
          </div>
        </div>

        <div class="loading-spinner" *ngIf="loading"><div class="spinner"></div></div>

        <div class="empty-state" *ngIf="!loading && bookings.length === 0">
          <div class="icon">📋</div>
          <h3>У вас пока нет бронирований</h3>
          <p>Найдите отель и забронируйте номер</p>
          <a routerLink="/hotels" class="btn btn-primary" style="margin-top: 20px;">Найти отель</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .bookings-list { display: flex; flex-direction: column; gap: 20px; }
    .booking-card {
      background: white;
      border-radius: var(--radius-lg);
      padding: 28px;
      box-shadow: var(--shadow-sm);
      transition: var(--transition);
    }
    .booking-card:hover { box-shadow: var(--shadow-md); }
    .booking-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 20px;
    }
    .booking-header h3 { font-size: 1.3rem; font-weight: 700; color: var(--text-primary); }
    .booking-room { font-size: 0.9rem; color: var(--text-muted); margin-top: 4px; }
    .booking-details {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 20px;
      padding: 20px;
      background: var(--bg-light);
      border-radius: var(--radius-md);
      margin-bottom: 16px;
    }
    .detail-label { display: block; font-size: 0.8rem; color: var(--text-muted); margin-bottom: 4px; }
    .detail-value { font-weight: 600; font-size: 0.95rem; }
    .detail-value.price { color: var(--primary); font-size: 1.1rem; }
    .booking-notes {
      font-size: 0.85rem;
      color: var(--text-secondary);
      padding: 12px 16px;
      background: var(--bg-light);
      border-radius: var(--radius-sm);
      margin-bottom: 16px;
    }
    .booking-actions { display: flex; justify-content: flex-end; }
    @media (max-width: 768px) {
      .booking-details { grid-template-columns: repeat(2, 1fr); }
      .booking-header { flex-direction: column; gap: 12px; }
    }
  `]
})
export class MyBookingsComponent implements OnInit {
  bookings: Booking[] = [];
  loading = true;

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    this.apiService.getMyBookings().subscribe({
      next: (bookings) => { this.bookings = bookings; this.loading = false; },
      error: () => this.loading = false
    });
  }

  cancelBooking(booking: Booking) {
    if (confirm('Вы уверены, что хотите отменить бронирование?')) {
      this.apiService.cancelBooking(booking.id).subscribe({
        next: (updated) => {
          const index = this.bookings.findIndex(b => b.id === booking.id);
          if (index > -1) this.bookings[index] = updated;
        },
        error: (err) => alert(err.error?.error || 'Ошибка отмены')
      });
    }
  }

  getStatusName(status: string): string {
    const names: { [k: string]: string } = {
      'PENDING': 'Ожидает', 'CONFIRMED': 'Подтверждено', 'CANCELLED': 'Отменено', 'COMPLETED': 'Завершено'
    };
    return names[status] || status;
  }

  getStatusClass(status: string): string {
    const classes: { [k: string]: string } = {
      'PENDING': 'badge-warning', 'CONFIRMED': 'badge-success', 'CANCELLED': 'badge-danger', 'COMPLETED': 'badge-info'
    };
    return classes[status] || 'badge-info';
  }

  getRoomTypeName(type: string): string {
    const types: { [k: string]: string } = { 'STANDARD': 'Стандарт', 'SUPERIOR': 'Супериор', 'DELUXE': 'Делюкс', 'SUITE': 'Сьют' };
    return types[type] || type;
  }

  getDelay(index: number): string {
    return `${index * 0.1}s`;
  }
}
