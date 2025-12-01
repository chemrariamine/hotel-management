import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Room, RoomSearchParams } from '../models/room/room.module';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class RoomService {
    private apiUrl = 'http://localhost:5000';


  constructor(private http: HttpClient) { }
   getRooms(params?: any): Observable<any> {
    let httpParams = new HttpParams();
    
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key] !== null && params[key] !== undefined) {
          httpParams = httpParams.set(key, params[key].toString());
        }
      });
    }

    return this.http.get<any>(`${this.apiUrl}/rooms`, { params: httpParams });
  }

  getRoom(id: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/rooms/${id}`);
  }

  createRoom(room: Partial<Room>): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/rooms`, room);
  }

  updateRoom(id: string, room: Partial<Room>): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/rooms/${id}`, room);
  }

  deleteRoom(id: string): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/rooms/${id}`);
  }

  getAvailableRooms(params: RoomSearchParams): Observable<any> {
    let httpParams = new HttpParams();
    
    Object.keys(params).forEach(key => {
      if (params[key as keyof RoomSearchParams] !== null && params[key as keyof RoomSearchParams] !== undefined) {
        httpParams = httpParams.set(key, params[key as keyof RoomSearchParams]!.toString());
      }
    });

    return this.http.get<any>(`${this.apiUrl}/rooms/available`, { params: httpParams });
  }
}
