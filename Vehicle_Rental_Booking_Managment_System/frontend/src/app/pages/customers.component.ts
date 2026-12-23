import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService, errMsg } from '../services/api.service';
import { ToastService } from '../services/toast.service';
import { Booking, Customer } from '../models/models';

@Component({
  selector: 'app-customers',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-head">
      <div><h2>Customers</h2><p class="muted">{{ filtered().length }} of {{ customers.length }} customers</p></div>
      <button class="btn-grad" (click)="openForm()">＋ Add customer</button>
    </div>

    <div class="toolbar">
      <input class="search" placeholder="🔍 Search name, email or phone..." [(ngModel)]="q">
    </div>

    <div class="spinner" *ngIf="loading"></div>

    <div class="card" *ngIf="!loading">
      <div class="table-wrap">
        <table>
          <tr><th>Customer</th><th>Phone</th><th>Licence no.</th><th></th></tr>
          <tr class="row" *ngFor="let c of filtered(); let i = index" [style.animation-delay]="(i % 15) * 40 + 'ms'">
            <td>
              <div class="cell-user">
                <div class="avatar" [style.background]="color(c)">{{ initials(c.name) }}</div>
                <div><b>{{ c.name }}</b><span>{{ c.email }}</span></div>
              </div>
            </td>
            <td>{{ c.phone }}</td>
            <td>{{ c.drivingLicense }}</td>
            <td><div class="actions">
              <button class="btn-sm cyan" (click)="history(c)">📜 History</button>
              <button class="btn-sm" (click)="edit(c)">✏️ Edit</button>
              <button class="btn-sm danger" (click)="remove(c)">🗑️</button>
            </div></td>
          </tr>
          <tr *ngIf="filtered().length === 0"><td colspan="4"><div class="empty"><div class="big">👥</div>No customers found.</div></td></tr>
        </table>
      </div>
    </div>

    <div class="overlay" *ngIf="showForm" (click)="closeForm()">
      <div class="modal" (click)="$event.stopPropagation()">
        <h3>{{ editingId ? '✏️ Edit customer' : '👤 Add customer' }}</h3>
        <form (ngSubmit)="save()" #f="ngForm">
          <div class="grid">
            <label>Name<input name="name" [(ngModel)]="form.name" required></label>
            <label>Email<input name="email" type="email" [(ngModel)]="form.email" required></label>
            <label>Phone<input name="phone" [(ngModel)]="form.phone" required></label>
            <label>Driving licence no.<input name="dl" [(ngModel)]="form.drivingLicense" required></label>
          </div>
          <div class="row-btn">
            <button type="submit" class="btn-grad" [disabled]="f.invalid">{{ editingId ? 'Update' : 'Add customer' }}</button>
            <button type="button" class="secondary" (click)="closeForm()">Cancel</button>
          </div>
        </form>
      </div>
    </div>

    <div class="overlay" *ngIf="histOf" (click)="histOf = null">
      <div class="modal" (click)="$event.stopPropagation()">
        <h3>📜 Booking history · {{ histOf.name }}</h3>
        <p class="muted">{{ hist.length }} bookings · total spent <b>₹{{ spent() | number:'1.0-2' }}</b></p>
        <div class="table-wrap">
          <table>
            <tr><th>Vehicle</th><th>Dates</th><th>Total</th><th>Status</th></tr>
            <tr class="row" *ngFor="let b of hist">
              <td>{{ b.vehicle.make }} {{ b.vehicle.model }}</td>
              <td>{{ b.startDate }} → {{ b.endDate }}</td>
              <td>₹{{ b.totalAmount | number:'1.0-2' }}</td>
              <td><span class="badge" [ngClass]="b.status">{{ b.status }}</span></td>
            </tr>
            <tr *ngIf="hist.length === 0"><td colspan="4" class="muted">No bookings yet.</td></tr>
          </table>
        </div>
        <div class="row-btn"><button class="secondary" (click)="histOf = null">Close</button></div>
      </div>
    </div>
  `
})
export class CustomersComponent implements OnInit {
  customers: Customer[] = [];
  form: Customer = this.blank();
  editingId: number | null = null;
  showForm = false;
  loading = true;
  q = '';
  histOf: Customer | null = null;
  hist: Booking[] = [];
  private palette = ['#6366f1', '#ec4899', '#06b6d4', '#f59e0b', '#10b981', '#8b5cf6', '#f43f5e', '#3b82f6'];

  constructor(private api: ApiService, private toast: ToastService) {}

  ngOnInit() { this.load(); }

  blank(): Customer { return { name: '', email: '', phone: '', drivingLicense: '' }; }

  initials(n: string) { return n.split(' ').filter(Boolean).slice(0, 2).map(p => p[0].toUpperCase()).join(''); }
  color(c: Customer) { return this.palette[(c.id || 0) % this.palette.length]; }

  filtered(): Customer[] {
    const q = this.q.trim().toLowerCase();
    return this.customers.filter(c => !q || `${c.name} ${c.email} ${c.phone}`.toLowerCase().includes(q));
  }

  load() {
    this.api.getCustomers().subscribe({
      next: c => { this.customers = c; this.loading = false; },
      error: e => { this.loading = false; this.toast.error(errMsg(e)); }
    });
  }

  openForm() { this.form = this.blank(); this.editingId = null; this.showForm = true; }
  closeForm() { this.showForm = false; this.editingId = null; }
  edit(c: Customer) { this.form = { ...c }; this.editingId = c.id!; this.showForm = true; }

  save() {
    const wasEdit = !!this.editingId;
    const req = wasEdit ? this.api.updateCustomer(this.editingId!, this.form) : this.api.addCustomer(this.form);
    req.subscribe({
      next: () => { this.toast.ok(wasEdit ? 'Customer updated' : 'Customer added'); this.closeForm(); this.load(); },
      error: e => this.toast.error(errMsg(e))
    });
  }

  history(c: Customer) {
    this.api.getCustomerBookings(c.id!).subscribe({
      next: b => { this.hist = b; this.histOf = c; },
      error: e => this.toast.error(errMsg(e))
    });
  }

  spent(): number {
    return this.hist.filter(b => b.status !== 'CANCELLED').reduce((s, b) => s + Number(b.totalAmount || 0), 0);
  }

  remove(c: Customer) {
    if (!confirm(`Delete customer ${c.name}?`)) return;
    this.api.deleteCustomer(c.id!).subscribe({
      next: () => { this.toast.ok('Customer deleted'); this.load(); },
      error: e => this.toast.error(errMsg(e))
    });
  }
}
