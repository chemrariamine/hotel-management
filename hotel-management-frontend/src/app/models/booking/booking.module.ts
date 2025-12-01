import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface Booking {
  _id: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  guestAddress?: {
    street?: string;
    city?: string;
    country?: string;
    postalCode?: string;
  };
  room: any; // Room object or ID
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  totalAmount: number;
  status: 'pending' | 'confirmed' | 'checked-in' | 'checked-out' | 'cancelled';
  paymentStatus: 'pending' | 'paid' | 'partially_paid' | 'refunded' | 'failed';
  specialRequests?: string;
  paymentMethod?: 'cash' | 'card' | 'transfer' | 'online';
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBookingRequest {
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  roomId: string;
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  specialRequests?: string;
}

@NgModule({
  declarations: [],
  imports: [
    CommonModule
  ]
})
export class BookingModule { }
