import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService, errMsg } from '../services/api.service';
import { ToastService } from '../services/toast.service';
import { FUEL_TYPES, TYPE_ICON, Vehicle } from '../models/models';

@Component({
  selector: 'app-vehicles',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-head">
      <div><h2>Vehicles</h2><p class="muted">Showing {{ filtered().length }} of {{ vehicles.length }} vehicles</p></div>
      <button class="btn-grad" (click)="openForm()">＋ Add vehicle</button>
    </div>

    <div class="toolbar">
      <input class="search" placeholder="🔍 Search make, model or reg. no..." [(ngModel)]="q">
      <div class="chips">
        <button class="chip" *ngFor="let t of typeFilters" [class.on]="typeFilter === t" (click)="typeFilter = t">
          {{ t === 'ALL' ? '✨ All' : icon(t) + ' ' + t }}
        </button>
      </div>
      <select [(ngModel)]="sort">
        <option value="name">Sort: Name</option>
        <option value="rateAsc">Price: low to high</option>
        <option value="rateDesc">Price: high to low</option>
        <option value="seats">Most seats</option>
      </select>
    </div>

    <div class="spinner" *ngIf="loading"></div>
    <div class="empty" *ngIf="!loading && filtered().length === 0"><div class="big">🔍</div>No vehicles match your search.</div>

    <div class="vgrid">
      <div class="vcard" *ngFor="let v of filtered(); let i = index" [style.animation-delay]="(i % 12) * 55 + 'ms'">
        <div class="vtop" [ngClass]="'t-' + v.type">
          <span class="vemoji">{{ icon(v.type) }}</span>
          <span class="badge" [ngClass]="v.available ? 'yes' : 'no'">{{ v.available ? '● Available' : '● Maintenance' }}</span>
        </div>
        <div class="vbody">
          <h3>{{ v.make }} {{ v.model }}</h3>
          <p class="muted">{{ v.registrationNumber }}</p>
          <div class="tags"><span>👥 {{ v.seats }} seats</span><span>⛽ {{ v.fuelType || '—' }}</span><span>{{ v.type }}</span></div>
          <div class="price">₹{{ v.dailyRate | number:'1.0-0' }}<small> / day</small></div>
          <div class="actions">
            <button class="btn-sm" (click)="edit(v)">✏️ Edit</button>
            <button class="btn-sm warn" (click)="toggle(v)">{{ v.available ? '🔧 Maintenance' : '✅ Activate' }}</button>
            <button class="btn-sm danger" (click)="remove(v)">🗑️</button>
          </div>
        </div>
      </div>
    </div>

    <div class="overlay" *ngIf="showForm" (click)="closeForm()">
      <div class="modal" (click)="$event.stopPropagation()">
        <h3>{{ editingId ? '✏️ Edit vehicle' : '🚘 Add vehicle' }}</h3>
        <form (ngSubmit)="save()" #f="ngForm">
          <div class="grid">
            <label>Registration no.<input name="reg" [(ngModel)]="form.registrationNumber" required></label>
            <label>Make<input name="make" [(ngModel)]="form.make" required></label>
            <label>Model<input name="model" [(ngModel)]="form.model" required></label>
            <label>Type
              <select name="type" [(ngModel)]="form.type" required>
                <option *ngFor="let t of types" [value]="t">{{ icon(t) }} {{ t }}</option>
              </select>
            </label>
            <label>Fuel
              <select name="fuel" [(ngModel)]="form.fuelType">
                <option *ngFor="let t of fuels" [value]="t">{{ t }}</option>
              </select>
            </label>
            <label>Seats<input name="seats" type="number" min="1" [(ngModel)]="form.seats" required></label>
            <label>Daily rate (₹)<input name="rate" type="number" min="1" [(ngModel)]="form.dailyRate" required></label>
            <label>Available for rent
              <select name="avail" [(ngModel)]="form.available">
                <option [ngValue]="true">Yes</option>
                <option [ngValue]="false">No (maintenance)</option>
              </select>
            </label>
          </div>
          <div class="row-btn">
            <button type="submit" class="btn-grad" [disabled]="f.invalid">{{ editingId ? 'Update vehicle' : 'Add vehicle' }}</button>
            <button type="button" class="secondary" (click)="closeForm()">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  `
})
export class VehiclesComponent implements OnInit {
  vehicles: Vehicle[] = [];
  types = ['CAR', 'SUV', 'BIKE', 'VAN', 'TRUCK'];
  typeFilters = ['ALL', ...this.types];
  fuels = FUEL_TYPES;
  form: Vehicle = this.blank();
  editingId: number | null = null;
  showForm = false;
  loading = true;
  q = '';
  typeFilter = 'ALL';
  sort = 'name';

  constructor(private api: ApiService, private toast: ToastService) {}

  ngOnInit() { this.load(); }

  icon(t: string) { return TYPE_ICON[t] || '🚗'; }

  blank(): Vehicle {
    return { registrationNumber: '', make: '', model: '', type: 'CAR', seats: 4, dailyRate: 1000, fuelType: 'Petrol', available: true };
  }

  filtered(): Vehicle[] {
    const q = this.q.trim().toLowerCase();
    let list = this.vehicles.filter(v =>
      (this.typeFilter === 'ALL' || v.type === this.typeFilter) &&
      (!q || `${v.make} ${v.model} ${v.registrationNumber}`.toLowerCase().includes(q)));
    switch (this.sort) {
      case 'rateAsc': list = [...list].sort((a, b) => a.dailyRate - b.dailyRate); break;
      case 'rateDesc': list = [...list].sort((a, b) => b.dailyRate - a.dailyRate); break;
      case 'seats': list = [...list].sort((a, b) => b.seats - a.seats); break;
      default: list = [...list].sort((a, b) => (a.make + a.model).localeCompare(b.make + b.model));
    }
    return list;
  }

  load() {
    this.api.getVehicles().subscribe({
      next: v => { this.vehicles = v; this.loading = false; },
      error: e => { this.loading = false; this.toast.error(errMsg(e)); }
    });
  }

  openForm() { this.form = this.blank(); this.editingId = null; this.showForm = true; }
  closeForm() { this.showForm = false; this.editingId = null; }

  edit(v: Vehicle) { this.form = { ...v }; this.editingId = v.id!; this.showForm = true; }

  save() {
    const req = this.editingId
      ? this.api.updateVehicle(this.editingId, this.form)
      : this.api.addVehicle(this.form);
    const wasEdit = !!this.editingId;
    req.subscribe({
      next: () => { this.toast.ok(wasEdit ? 'Vehicle updated' : 'Vehicle added'); this.closeForm(); this.load(); },
      error: e => this.toast.error(errMsg(e))
    });
  }

  toggle(v: Vehicle) {
    this.api.toggleVehicle(v.id!).subscribe({
      next: u => { v.available = u.available; this.toast.info(u.available ? `${v.make} ${v.model} is available again` : `${v.make} ${v.model} sent to maintenance`); },
      error: e => this.toast.error(errMsg(e))
    });
  }

  remove(v: Vehicle) {
    if (!confirm(`Delete ${v.make} ${v.model}?`)) return;
    this.api.deleteVehicle(v.id!).subscribe({
      next: () => { this.toast.ok('Vehicle deleted'); this.load(); },
      error: e => this.toast.error(errMsg(e))
    });
  }
}
