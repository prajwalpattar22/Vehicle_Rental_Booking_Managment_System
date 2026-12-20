import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ThemeService } from './services/theme.service';
import { ToastsComponent } from './components/toast.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ToastsComponent],
  template: `
    <nav>
      <span class="brand"><span class="logo">🚘</span><span class="t">RentRide Manager</span></span>
      <a routerLink="/dashboard" routerLinkActive="active">📊 Dashboard</a>
      <a routerLink="/vehicles" routerLinkActive="active">🚗 Vehicles</a>
      <a routerLink="/customers" routerLinkActive="active">👥 Customers</a>
      <a routerLink="/bookings" routerLinkActive="active">📅 Bookings</a>
      <button class="theme-btn" (click)="theme.toggle()" [title]="theme.dark ? 'Switch to light mode' : 'Switch to dark mode'">
        {{ theme.dark ? '☀️' : '🌙' }}
      </button>
    </nav>
    <main><router-outlet></router-outlet></main>
    <app-toasts></app-toasts>
  `
})
export class AppComponent {
  constructor(public theme: ThemeService) {}
}
