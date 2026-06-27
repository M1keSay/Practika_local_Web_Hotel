import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { Hotel, Booking, User, Room } from '../../core/models/models';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-content">
      <div class="container">
        <h1 class="page-title animate-fade-in">⚙️ Панель администратора</h1>
        
        <!-- Tabs -->
        <div class="admin-tabs">
          <button class="tab" [class.active]="activeTab === 'hotels'" (click)="activeTab = 'hotels'">🏨 Отели</button>
          <button class="tab" [class.active]="activeTab === 'bookings'" (click)="activeTab = 'bookings'">📋 Бронирования</button>
          <button class="tab" [class.active]="activeTab === 'users'" (click)="activeTab = 'users'">👤 Пользователи</button>
        </div>

        <!-- Hotels Tab -->
        <div *ngIf="activeTab === 'hotels'" class="admin-section animate-fade-in">
          <div class="section-header">
            <h2>Управление отелями</h2>
            <button class="btn btn-primary btn-sm" (click)="showHotelForm = !showHotelForm">
              {{ showHotelForm ? 'Отмена' : '+ Добавить отель' }}
            </button>
          </div>

          <!-- Add Hotel Form -->
          <div class="admin-form" *ngIf="showHotelForm">
            <h3>{{ editingHotel ? 'Редактировать отель' : 'Новый отель' }}</h3>
            <div class="form-grid">
              <div class="form-group"><label>Название</label><input class="form-control" [(ngModel)]="hotelForm.name" placeholder="Название отеля"></div>
              <div class="form-group"><label>Город</label><input class="form-control" [(ngModel)]="hotelForm.city" placeholder="Город"></div>
              <div class="form-group"><label>Адрес</label><input class="form-control" [(ngModel)]="hotelForm.address" placeholder="Адрес"></div>
              <div class="form-group"><label>Звёзды</label><select class="form-control" [(ngModel)]="hotelForm.starRating"><option *ngFor="let s of [1,2,3,4,5]" [ngValue]="s">{{ s }} ⭐</option></select></div>
              <div class="form-group"><label>Телефон</label><input class="form-control" [(ngModel)]="hotelForm.phone" placeholder="+7 ..."></div>
              <div class="form-group"><label>Email</label><input class="form-control" [(ngModel)]="hotelForm.email" placeholder="email@hotel.ru"></div>
              <div class="form-group" style="grid-column: 1 / -1;"><label>Описание</label><textarea class="form-control" [(ngModel)]="hotelForm.description" rows="3" placeholder="Описание отеля"></textarea></div>
              <div class="form-group"><label>URL изображения</label><input class="form-control" [(ngModel)]="hotelForm.imageUrl" placeholder="https://..."></div>
            </div>
            <button class="btn btn-accent" (click)="saveHotel()">{{ editingHotel ? 'Обновить' : 'Создать' }}</button>
          </div>

          <div class="admin-table">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Название</th>
                  <th>Город</th>
                  <th>Звёзды</th>
                  <th>Статус</th>
                  <th>Действия</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let hotel of hotels">
                  <td>{{ hotel.id }}</td>
                  <td><strong>{{ hotel.name }}</strong></td>
                  <td>{{ hotel.city }}</td>
                  <td><span *ngFor="let s of getStars(hotel.starRating)" class="star">★</span></td>
                  <td><span class="badge" [ngClass]="hotel.active ? 'badge-success' : 'badge-danger'">{{ hotel.active ? 'Активен' : 'Скрыт' }}</span></td>
                  <td>
                    <button class="btn btn-secondary btn-sm" (click)="editHotel(hotel)">✏️</button>
                    <button class="btn btn-danger btn-sm" (click)="deleteHotel(hotel)">🗑️</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Bookings Tab -->
        <div *ngIf="activeTab === 'bookings'" class="admin-section animate-fade-in">
          <h2>Все бронирования</h2>
          <div class="admin-table">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Пользователь</th>
                  <th>Отель</th>
                  <th>Номер</th>
                  <th>Заезд</th>
                  <th>Выезд</th>
                  <th>Сумма</th>
                  <th>Статус</th>
                  <th>Действия</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let booking of bookings">
                  <td>{{ booking.id }}</td>
                  <td>{{ booking.username }}</td>
                  <td>{{ booking.hotelName }}</td>
                  <td>{{ booking.roomNumber }}</td>
                  <td>{{ booking.checkInDate }}</td>
                  <td>{{ booking.checkOutDate }}</td>
                  <td><strong>{{ booking.totalPrice | number:'1.0-0' }} ₽</strong></td>
                  <td><span class="badge" [ngClass]="getStatusClass(booking.status)">{{ getStatusName(booking.status) }}</span></td>
                  <td>
                    <select class="form-control" style="font-size: 0.8rem; padding: 4px 8px;" [ngModel]="booking.status" (change)="updateBookingStatus(booking, $event)">
                      <option value="PENDING">Ожидает</option>
                      <option value="CONFIRMED">Подтверждено</option>
                      <option value="COMPLETED">Завершено</option>
                      <option value="CANCELLED">Отменено</option>
                    </select>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Users Tab -->
        <div *ngIf="activeTab === 'users'" class="admin-section animate-fade-in">
          <h2>Пользователи</h2>
          <div class="admin-table">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Логин</th>
                  <th>Email</th>
                  <th>Имя</th>
                  <th>Телефон</th>
                  <th>Роль</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let user of users">
                  <td>{{ user.id }}</td>
                  <td><strong>{{ user.username }}</strong></td>
                  <td>{{ user.email }}</td>
                  <td>{{ user.firstName }} {{ user.lastName }}</td>
                  <td>{{ user.phone || '—' }}</td>
                  <td><span class="badge" [ngClass]="user.role === 'ADMIN' ? 'badge-danger' : 'badge-info'">{{ user.role }}</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .admin-tabs {
      display: flex;
      gap: 4px;
      margin-bottom: 32px;
      background: white;
      padding: 6px;
      border-radius: var(--radius-md);
      box-shadow: var(--shadow-sm);
    }
    .tab {
      flex: 1;
      padding: 14px 20px;
      border: none;
      background: none;
      border-radius: var(--radius-sm);
      font-family: 'Inter', sans-serif;
      font-weight: 600;
      font-size: 0.9rem;
      color: var(--text-secondary);
      cursor: pointer;
      transition: var(--transition);
    }
    .tab:hover { background: var(--bg-light); }
    .tab.active {
      background: var(--primary-gradient);
      color: white;
      box-shadow: var(--shadow-blue);
    }
    .admin-section h2 {
      font-size: 1.3rem;
      font-weight: 700;
      margin-bottom: 20px;
    }
    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }
    .admin-form {
      background: white;
      padding: 28px;
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-sm);
      margin-bottom: 24px;
    }
    .admin-form h3 {
      font-size: 1.1rem;
      font-weight: 700;
      margin-bottom: 20px;
    }
    .form-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 16px;
      margin-bottom: 20px;
    }
    .admin-table {
      background: white;
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-sm);
      overflow-x: auto;
    }
    table {
      width: 100%;
      border-collapse: collapse;
    }
    thead { background: var(--bg-light); }
    th, td {
      padding: 14px 16px;
      text-align: left;
      font-size: 0.85rem;
      border-bottom: 1px solid var(--border-light);
    }
    th {
      font-weight: 700;
      color: var(--text-secondary);
      text-transform: uppercase;
      font-size: 0.75rem;
      letter-spacing: 0.5px;
    }
    tr:hover { background: var(--bg-light); }
    td button { margin-right: 4px; }
    .star { color: #FFC107; }
    @media (max-width: 768px) {
      .form-grid { grid-template-columns: 1fr; }
      .admin-tabs { flex-direction: column; }
    }
  `]
})
export class AdminComponent implements OnInit {
  activeTab = 'hotels';
  hotels: Hotel[] = [];
  bookings: Booking[] = [];
  users: User[] = [];

  showHotelForm = false;
  editingHotel: Hotel | null = null;
  hotelForm: any = { name: '', city: '', address: '', starRating: 4, phone: '', email: '', description: '', imageUrl: '' };

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.apiService.getHotels().subscribe(h => this.hotels = h);
    this.apiService.getAllBookings().subscribe(b => this.bookings = b);
    this.apiService.getAllUsers().subscribe(u => this.users = u);
  }

  editHotel(hotel: Hotel) {
    this.editingHotel = hotel;
    this.hotelForm = { ...hotel };
    this.showHotelForm = true;
  }

  saveHotel() {
    if (this.editingHotel) {
      this.apiService.updateHotel(this.editingHotel.id, this.hotelForm).subscribe(() => {
        this.showHotelForm = false;
        this.editingHotel = null;
        this.loadData();
      });
    } else {
      this.apiService.createHotel(this.hotelForm).subscribe(() => {
        this.showHotelForm = false;
        this.hotelForm = { name: '', city: '', address: '', starRating: 4, phone: '', email: '', description: '', imageUrl: '' };
        this.loadData();
      });
    }
  }

  deleteHotel(hotel: Hotel) {
    if (confirm(`Удалить отель "${hotel.name}"?`)) {
      this.apiService.deleteHotel(hotel.id).subscribe(() => this.loadData());
    }
  }

  updateBookingStatus(booking: Booking, event: Event) {
    const status = (event.target as HTMLSelectElement).value;
    this.apiService.updateBookingStatus(booking.id, status).subscribe(() => this.loadData());
  }

  getStatusName(status: string): string {
    const names: { [k: string]: string } = { 'PENDING': 'Ожидает', 'CONFIRMED': 'Подтверждено', 'CANCELLED': 'Отменено', 'COMPLETED': 'Завершено' };
    return names[status] || status;
  }

  getStatusClass(status: string): string {
    const classes: { [k: string]: string } = { 'PENDING': 'badge-warning', 'CONFIRMED': 'badge-success', 'CANCELLED': 'badge-danger', 'COMPLETED': 'badge-info' };
    return classes[status] || 'badge-info';
  }

  getStars(count: number): number[] {
    return Array(count).fill(0);
  }
}
