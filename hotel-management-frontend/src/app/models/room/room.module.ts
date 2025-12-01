import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface Room {
  _id: string;
  roomNumber: string;
  type: 'single' | 'double' | 'suite' | 'deluxe' | 'family';
  price: number;
  capacity: number;
  amenities: string[];
  images: string[];
  status: 'available' | 'occupied' | 'maintenance' | 'cleaning';
  description?: string;
  size?: string;
  bedType?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RoomSearchParams {
  checkIn?: string;
  checkOut?: string;
  type?: string;
  capacity?: number;
}


@NgModule({
  declarations: [],
  imports: [
    CommonModule
  ]
})
export class RoomModule { }
