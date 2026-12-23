import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService, errMsg } from '../services/api.service';
import { ToastService } from '../services/toast.service';
import { CountComponent } from '../components/count.component';
import { DashboardStats, TYPE_ICON } from '../models/models';

interface StatCard { icon: string; label: string; value: number; prefix?: string; format?: string; cls: string; }
interface Seg { label: string; value: number; pct: number; offset: number; color: string; }

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, CountComponent],
  template: `
    <div class="page-head">
      <div><h2>Dashboard</h2><p class="muted">{{ today | date:'fullDate' }} · your business at a glance</p></div>
      <a routerLink="/bookings"><button class="btn-grad">＋ New booking</button></a>
    </div>

    <div class="spinner" *ngIf="!s && !failed"></div>
    <div class="empty" *ngIf="failed"><div class="big">🔌</div>Could not load data. Make sure the backend is running on port 8080.</div>

    <ng-container *ngIf="s">
      <div class="stats">
        <div class="stat" *ngFor="let c of cards; let i = index" [ngClass]="c.cls" [style.animation-delay]="i * 70 + 'ms'">
          <div class="ico">{{ c.icon }}</div>
          <div>
            <div class="n"><app-count [value]="c.value" [prefix]="c.prefix || ''" [format]="c.format || '1.0-0'"></app-count></div>
            <div class="l">{{ c.label }}</div>
          </div>
        </div>
      </div>

      <div class="charts">
        <div class="card">
          <h3>Booking status</h3>
          <div class="donut-wrap">
            <div style="position:relative;width:170px;height:170px">
              <svg class="donut" viewBox="0 0 36 36">
                <circle class="track" cx="18" cy="18" r="15.9155"></circle>
                <circle class="seg" *ngFor="let g of segs" cx="18" cy="18" r="15.9155"
                        [attr.stroke]="g.color" [attr.stroke-dasharray]="g.pct + ' ' + (100 - g.pct)"
                        [attr.stroke-dashoffset]="-g.offset"></circle>
              </svg>
              <div class="donut-center"><div>{{ s.totalBookings }}<small>bookings</small></div></div>
            </div>
            <div class="legend">
              <div *ngFor="let g of segs"><i [style.background]="g.color"></i>{{ g.label }}: <b>{{ g.value }}</b></div>
            </div>
          </div>
        </div>

        <div class="card">
          <h3>Revenue · last 6 months</h3>
          <div class="bars">
            <div class="bar-col" *ngFor="let m of months; let i = index">
              <span>{{ m.value | number:'1.0-0' }}</span>
              <div class="bar" [style.height.%]="m.pct" [style.animation-delay]="i * 90 + 'ms'"></div>
              <span>{{ m.label }}</span>
            </div>
          </div>
        </div>

        <div class="card">
          <h3>Fleet by type</h3>
          <div class="hbar" *ngFor="let f of fleet">
            <div class="top"><span>{{ f.icon }} {{ f.label }}</span><b>{{ f.value }}</b></div>
            <div class="track"><div class="fill" [style.width.%]="f.pct"></div></div>
          </div>
        </div>
      </div>

      <div class="card">
        <h3>Recent bookings</h3>
        <div class="table-wrap">
          <table>
            <tr><th>#</th><th>Customer</th><th>Vehicle</th><th>Dates</th><th>Total</th><th>Status</th></tr>
            <tr class="row" *ngFor="let b of s.recentBookings">
              <td>{{ b.id }}</td><td>{{ b.customer.name }}</td>
              <td>{{ icon(b.vehicle.type) }} {{ b.vehicle.make }} {{ b.vehicle.model }}</td>
              <td>{{ b.startDate }} → {{ b.endDate }}</td>
              <td>₹{{ b.totalAmount | number:'1.0-2' }}</td>
              <td><span class="badge" [ngClass]="b.status">{{ b.status }}</span></td>
            </tr>
            <tr *ngIf="s.recentBookings.length === 0"><td colspan="6" class="muted">No bookings yet.</td></tr>
          </table>
        </div>
      </div>
    </ng-container>
  `
})
export class DashboardComponent implements OnInit {
  s: DashboardStats | null = null;
  failed = false;
  today = new Date();
  cards: StatCard[] = [];
  segs: Seg[] = [];
  months: { label: string; value: number; pct: number }[] = [];
  fleet: { label: string; icon: string; value: number; pct: number }[] = [];

  constructor(private api: ApiService, private toast: ToastService) {}

  icon(t: string) { return TYPE_ICON[t] || '🚗'; }

  ngOnInit() {
    this.api.getStats().subscribe({
      next: s => { this.s = s; this.build(s); },
      error: e => { this.failed = true; this.toast.error(errMsg(e)); }
    });
  }

  private build(s: DashboardStats) {
    this.cards = [
      { icon: '🚘', label: 'Total vehicles', value: s.totalVehicles, cls: 'g1' },
      { icon: '✅', label: 'Available now', value: s.availableVehicles - s.rentedToday < 0 ? 0 : s.availableVehicles - s.rentedToday, cls: 'g4' },
      { icon: '🛣️', label: 'On rent today', value: s.rentedToday, cls: 'g3' },
      { icon: '👥', label: 'Customers', value: s.totalCustomers, cls: 'g2' },
      { icon: '📅', label: 'Active bookings', value: s.activeBookings, cls: 'g6' },
      { icon: '🏁', label: 'Completed', value: s.completedBookings, cls: 'g8' },
      { icon: '❌', label: 'Cancelled', value: s.cancelledBookings, cls: 'g7' },
      { icon: '💰', label: 'Total revenue', value: s.totalRevenue, prefix: '₹', cls: 'g5' }
    ];

    const parts = [
      { label: 'Active', value: s.activeBookings, color: '#6366f1' },
      { label: 'Completed', value: s.completedBookings, color: '#10b981' },
      { label: 'Cancelled', value: s.cancelledBookings, color: '#ef4444' }
    ];
    const total = parts.reduce((a, p) => a + p.value, 0);
    let off = 0;
    this.segs = total === 0 ? [] : parts.map(p => {
      const pct = (p.value / total) * 100;
      const seg = { ...p, pct, offset: off };
      off += pct;
      return seg;
    });

    const mEntries = Object.entries(s.monthlyRevenue || {});
    const mMax = Math.max(1, ...mEntries.map(e => Number(e[1])));
    this.months = mEntries.map(([label, v]) => ({ label, value: Number(v), pct: Math.max(3, (Number(v) / mMax) * 100) }));

    const fEntries = Object.entries(s.fleetByType || {});
    const fMax = Math.max(1, ...fEntries.map(e => Number(e[1])));
    this.fleet = fEntries.map(([label, v]) => ({ label, icon: TYPE_ICON[label] || '🚗', value: Number(v), pct: (Number(v) / fMax) * 100 }));
  }
}
