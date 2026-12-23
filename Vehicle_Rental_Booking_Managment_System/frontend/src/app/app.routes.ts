import { Routes } from '@angular/router';
import { DashboardComponent } from './pages/dashboard.component';
import { VehiclesComponent } from './pages/vehicles.component';
import { CustomersComponent } from './pages/customers.component';
import { BookingsComponent } from './pages/bookings.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'vehicles', component: VehiclesComponent },
  { path: 'customers', component: CustomersComponent },
  { path: 'bookings', component: BookingsComponent },
  { path: '**', redirectTo: 'dashboard' }
];
