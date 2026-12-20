import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService, errMsg } from '../services/api.service';
import { ToastService } from '../services/toast.service';
import { Booking, Customer, PriceQuote, TYPE_ICON, Vehicle } from '../models/models';

@Component({
  selector: 'app-bookings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-head">
      <div><h2>Bookings</h2><p class="muted">Create, extend, complete or cancel rentals</p></div>
      <button class="secondary" (click)="exportCsv()">⬇️ Export CSV</button>
    </div>

    <div class="card">
      <h3>📅 New booking</h3>
      <form (ngSubmit)="book()" #f="ngForm">
        <div class="grid">
          <label>Start date
            <input name="start" type="date" [min]="today" [ngModel]="start" (ngModelChange)="start = $event; onDates()" required>
          </label>
          <label>End date
            <input name="end" type="date" [min]="start || today" [ngModel]="end" (ngModelChange)="end = $event; onDates()" required>
          </label>
          <label>Vehicle (free on these dates)
            <select name="vehicle" [ngModel]="vehicleId" (ngModelChange)="vehicleId = $event; refreshQuote()" required>
              <option *ngFor="let v of available" [ngValue]="v.id">
                {{ icon(v.type) }} {{ v.make }} {{ v.model }} · ₹{{ v.dailyRate }}/day
              </option>
            </select>
          </label>
          <label>Customer
            <select name="customer" [(ngModel)]="customerId" required>
              <option *ngFor="let c of customers" [ngValue]="c.id">{{ c.name }}</option>
            </select>
          </label>
          <label>Promo code (optional)
            <input name="promo" placeholder="e.g. WELCOME10" [ngModel]="promo" (ngModelChange)="promo = $event; refreshQuote()">
          </label>
        </div>
        <div class="hint">💡 Try promo codes <b>WELCOME10</b>, <b>WEEKEND15</b>, <b>FESTIVE20</b>. Rentals of 7+ days get 10% off automatically.</div>
        <div class="hint" *ngIf="start && end && available.length === 0">😕 No vehicles are free for the selected dates.</div>
        <div class="err" *ngIf="quoteError">{{ quoteError }}</div>

        <div class="quote" *ngIf="quote">
          <div class="line"><span>{{ quote.days }} day(s) × ₹{{ quote.dailyRate | number:'1.0-2' }}</span><span>₹{{ quote.subtotal | number:'1.0-2' }}</span></div>
          <div class="line save" *ngIf="quote.discountPercent > 0"><span>🎉 {{ quote.discountReason }}</span><span>− ₹{{ quote.discountAmount | number:'1.0-2' }}</span></div>
          <div class="line total"><span>Total</span><span>₹{{ quote.total | number:'1.0-2' }}</span></div>
        </div>

        <div class="row-btn"><button type="submit" class="btn-grad" [disabled]="f.invalid || !!quoteError">🚀 Book now</button></div>
      </form>
    </div>

    <div class="toolbar">
      <input class="search" placeholder="🔍 Search customer, vehicle or booking #..." [(ngModel)]="q">
      <div class="chips">
        <button class="chip" *ngFor="let s of statuses" [class.on]="statusFilter === s" (click)="statusFilter = s">
          {{ s === 'ALL' ? '✨ All' : s }} <small>({{ countOf(s) }})</small>
        </button>
      </div>
    </div>

    <div class="card">
      <div class="table-wrap">
        <table>
          <tr><th>#</th><th>Customer</th><th>Vehicle</th><th>From</th><th>To</th><th>Total</th><th>Status</th><th></th></tr>
          <tr class="row" *ngFor="let b of filtered(); let i = index" [style.animation-delay]="(i % 15) * 35 + 'ms'">
            <td>{{ b.id }}</td>
            <td>{{ b.customer.name }}</td>
            <td>{{ icon(b.vehicle.type) }} {{ b.vehicle.make }} {{ b.vehicle.model }}</td>
            <td>{{ b.startDate }}</td>
            <td>{{ b.endDate }}</td>
            <td>₹{{ b.totalAmount | number:'1.0-2' }}<div class="muted" *ngIf="b.promoCode">🏷️ {{ b.promoCode }}</div></td>
            <td><span class="badge" [ngClass]="b.status">{{ b.status }}</span></td>
            <td>
              <div class="actions" *ngIf="b.status === 'BOOKED'">
                <button class="btn-sm cyan" (click)="openExtend(b)">⏩ Extend</button>
                <button class="btn-sm success" (click)="complete(b)">✔ Complete</button>
                <button class="btn-sm danger" (click)="cancel(b)">✖ Cancel</button>
              </div>
            </td>
          </tr>
          <tr *ngIf="filtered().length === 0"><td colspan="8"><div class="empty"><div class="big">📭</div>No bookings found.</div></td></tr>
        </table>
      </div>
    </div>

    <div class="overlay" *ngIf="extending" (click)="extending = null">
      <div class="modal" (click)="$event.stopPropagation()" style="max-width:440px">
        <h3>⏩ Extend booking #{{ extending.id }}</h3>
        <p class="muted">{{ extending.vehicle.make }} {{ extending.vehicle.model }} · currently returns on <b>{{ extending.endDate }}</b></p>
        <label>New return date
          <input type="date" [min]="extending.endDate" [(ngModel)]="newEnd">
        </label>
        <div class="row-btn">
          <button class="btn-grad" [disabled]="!newEnd" (click)="extend()">Extend</button>
          <button class="secondary" (click)="extending = null">Close</button>
        </div>
      </div>
    </div>
  `
})
export class BookingsComponent implements OnInit {
  bookings: Booking[] = [];
  customers: Customer[] = [];
  available: Vehicle[] = [];
  statuses = ['ALL', 'BOOKED', 'COMPLETED', 'CANCELLED'];
  statusFilter = 'ALL';
  q = '';

  start = '';
  end = '';
  vehicleId: number | null = null;
  customerId: number | null = null;
  promo = '';
  quote: PriceQuote | null = null;
  quoteError = '';
  today = new Date().toISOString().substring(0, 10);

  extending: Booking | null = null;
  newEnd = '';

  constructor(private api: ApiService, private toast: ToastService) {}

  ngOnInit() {
    this.loadBookings();
    this.api.getCustomers().subscribe({ next: c => this.customers = c, error: e => this.toast.error(errMsg(e)) });
  }

  icon(t: string) { return TYPE_ICON[t] || '🚗'; }

  loadBookings() {
    this.api.getBookings().subscribe({ next: b => this.bookings = b, error: e => this.toast.error(errMsg(e)) });
  }

  countOf(s: string) { return s === 'ALL' ? this.bookings.length : this.bookings.filter(b => b.status === s).length; }

  filtered(): Booking[] {
    const q = this.q.trim().toLowerCase();
    return this.bookings.filter(b =>
      (this.statusFilter === 'ALL' || b.status === this.statusFilter) &&
      (!q || `${b.id} ${b.customer.name} ${b.vehicle.make} ${b.vehicle.model} ${b.vehicle.registrationNumber}`.toLowerCase().includes(q)));
  }

  onDates() {
    this.vehicleId = null;
    this.available = [];
    this.quote = null;
    this.quoteError = '';
    if (!this.start || !this.end) return;
    this.api.getAvailableVehicles(this.start, this.end).subscribe({
      next: v => this.available = v,
      error: e => this.quoteError = errMsg(e)
    });
  }

  refreshQuote() {
    this.quote = null;
    this.quoteError = '';
    if (!this.vehicleId || !this.start || !this.end) return;
    this.api.getQuote(this.vehicleId, this.start, this.end, this.promo).subscribe({
      next: q => this.quote = q,
      error: e => this.quoteError = errMsg(e)
    });
  }

  book() {
    this.api.createBooking({
      vehicleId: this.vehicleId!, customerId: this.customerId!,
      startDate: this.start, endDate: this.end, promoCode: this.promo.trim() || undefined
    }).subscribe({
      next: () => {
        this.toast.ok('Booking created successfully 🎉');
        this.vehicleId = null; this.customerId = null; this.promo = ''; this.quote = null;
        this.loadBookings(); this.onDates();
      },
      error: e => this.toast.error(errMsg(e))
    });
  }

  openExtend(b: Booking) { this.extending = b; this.newEnd = ''; }

  extend() {
    if (!this.extending || !this.newEnd) return;
    this.api.extendBooking(this.extending.id, this.newEnd).subscribe({
      next: () => { this.toast.ok('Booking extended'); this.extending = null; this.loadBookings(); },
      error: e => this.toast.error(errMsg(e))
    });
  }

  cancel(b: Booking) {
    if (!confirm('Cancel this booking?')) return;
    this.api.cancelBooking(b.id).subscribe({
      next: () => { this.toast.info('Booking cancelled'); this.loadBookings(); this.onDates(); },
      error: e => this.toast.error(errMsg(e))
    });
  }

  complete(b: Booking) {
    this.api.completeBooking(b.id).subscribe({
      next: () => { this.toast.ok('Booking marked as completed'); this.loadBookings(); },
      error: e => this.toast.error(errMsg(e))
    });
  }

  exportCsv() {
    const rows: any[][] = [['ID', 'Customer', 'Vehicle', 'Reg No', 'From', 'To', 'Promo', 'Discount', 'Total', 'Status']];
    for (const b of this.filtered()) {
      rows.push([b.id, b.customer.name, `${b.vehicle.make} ${b.vehicle.model}`, b.vehicle.registrationNumber,
        b.startDate, b.endDate, b.promoCode || '', b.discountAmount ?? 0, b.totalAmount, b.status]);
    }
    const csv = rows.map(r => r.map(c => '"' + String(c ?? '').replace(/"/g, '""') + '"').join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    a.download = 'bookings.csv';
    a.click();
    URL.revokeObjectURL(a.href);
    this.toast.info('Bookings exported');
  }
}
