import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'admin' | 'manager' | 'reception';
  phone?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  token: string;
  user: User;
}

@NgModule({
  declarations: [],
  imports: [
    CommonModule
  ]
})
export class UserModule { }
