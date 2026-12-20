import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Booking, BookingRequest, Customer, DashboardStats, PriceQuote, Vehicle } from '../models/models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private base = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  // Dashboard
  getStats(): Observable<DashboardStats> { return this.http.get<DashboardStats>(`${this.base}/dashboard`); }

  // Vehicles
  getVehicles(): Observable<Vehicle[]> { return this.http.get<Vehicle[]>(`${this.base}/vehicles`); }
  getAvailableVehicles(start: string, end: string): Observable<Vehicle[]> {
    return this.http.get<Vehicle[]>(`${this.base}/vehicles/available`, { params: { start, end } });
  }
  addVehicle(v: Vehicle): Observable<Vehicle> { return this.http.post<Vehicle>(`${this.base}/vehicles`, v); }
  updateVehicle(id: number, v: Vehicle): Observable<Vehicle> { return this.http.put<Vehicle>(`${this.base}/vehicles/${id}`, v); }
  toggleVehicle(id: number): Observable<Vehicle> { return this.http.patch<Vehicle>(`${this.base}/vehicles/${id}/availability`, {}); }
  deleteVehicle(id: number): Observable<void> { return this.http.delete<void>(`${this.base}/vehicles/${id}`); }

  // Customers
  getCustomers(): Observable<Customer[]> { return this.http.get<Customer[]>(`${this.base}/customers`); }
  addCustomer(c: Customer): Observable<Customer> { return this.http.post<Customer>(`${this.base}/customers`, c); }
  updateCustomer(id: number, c: Customer): Observable<Customer> { return this.http.put<Customer>(`${this.base}/customers/${id}`, c); }
  deleteCustomer(id: number): Observable<void> { return this.http.delete<void>(`${this.base}/customers/${id}`); }

  // Bookings
  getBookings(): Observable<Booking[]> { return this.http.get<Booking[]>(`${this.base}/bookings`); }
  getCustomerBookings(id: number): Observable<Booking[]> { return this.http.get<Booking[]>(`${this.base}/bookings/customer/${id}`); }
  getQuote(vehicleId: number, start: string, end: string, promo: string): Observable<PriceQuote> {
    const params: any = { vehicleId: String(vehicleId), start, end };
    if (promo && promo.trim()) params.promo = promo.trim();
    return this.http.get<PriceQuote>(`${this.base}/bookings/quote`, { params });
  }
  createBooking(r: BookingRequest): Observable<Booking> { return this.http.post<Booking>(`${this.base}/bookings`, r); }
  extendBooking(id: number, newEndDate: string): Observable<Booking> {
    return this.http.put<Booking>(`${this.base}/bookings/${id}/extend`, {}, { params: { newEndDate } });
  }
  cancelBooking(id: number): Observable<Booking> { return this.http.put<Booking>(`${this.base}/bookings/${id}/cancel`, {}); }
  completeBooking(id: number): Observable<Booking> { return this.http.put<Booking>(`${this.base}/bookings/${id}/complete`, {}); }
}

export function errMsg(e: any): string {
  return e?.error?.message || 'Could not reach the server. Is the Spring Boot backend running on port 8080?';
}
