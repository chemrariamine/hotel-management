import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Booking, CreateBookingRequest } from '../models/booking/booking.module';

@Injectable({
  providedIn: 'root'
})
export class BookingService {

private apiUrl = 'http://localhost:5000';

  constructor(private http: HttpClient) { }

  getBookings(params?: any): Observable<any> {
    let httpParams = new HttpParams();
    
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key] !== null && params[key] !== undefined) {
          httpParams = httpParams.set(key, params[key].toString());
        }
      });
    }

    return this.http.get<any>(`${this.apiUrl}/bookings`, { params: httpParams });
  }

  getBooking(id: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/bookings/${id}`);
  }

  createBooking(booking: CreateBookingRequest): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/bookings`, booking);
  }

  updateBooking(id: string, booking: Partial<Booking>): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/bookings/${id}`, booking);
  }

  deleteBooking(id: string): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/bookings/${id}`);
  }

  getBookingStats(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/bookings/stats`);
  }}
