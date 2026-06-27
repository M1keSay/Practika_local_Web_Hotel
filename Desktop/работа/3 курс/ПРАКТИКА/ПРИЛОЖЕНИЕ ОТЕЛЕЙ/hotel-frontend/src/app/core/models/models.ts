export interface User {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  role: string;
}

export interface AuthResponse {
  token: string;
  username: string;
  email: string;
  role: string;
  userId: number;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
}

export interface Hotel {
  id: number;
  name: string;
  description: string;
  city: string;
  address: string;
  starRating: number;
  phone: string;
  email: string;
  imageUrl: string;
  active: boolean;
  averageRating: number;
  roomCount: number;
  minPrice: number;
}

export interface Room {
  id: number;
  hotelId: number;
  hotelName: string;
  roomNumber: string;
  roomType: string;
  capacity: number;
  pricePerNight: number;
  description: string;
  imageUrl: string;
  available: boolean;
}

export interface Booking {
  id: number;
  roomId: number;
  userId: number;
  username: string;
  hotelName: string;
  roomNumber: string;
  roomType: string;
  checkInDate: string;
  checkOutDate: string;
  status: string;
  totalPrice: number;
  specialRequests: string;
  createdAt: string;
}

export interface Review {
  id: number;
  hotelId: number;
  bookingId: number;
  userId: number;
  username: string;
  rating: number;
  comment: string;
  createdAt: string;
}
