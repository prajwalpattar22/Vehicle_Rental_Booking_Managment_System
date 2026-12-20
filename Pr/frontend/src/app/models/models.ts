export type VehicleType = 'CAR' | 'SUV' | 'BIKE' | 'VAN' | 'TRUCK';
export type BookingStatus = 'BOOKED' | 'COMPLETED' | 'CANCELLED';

export const TYPE_ICON: Record<string, string> = { CAR: '🚗', SUV: '🚙', BIKE: '🏍️', VAN: '🚐', TRUCK: '🚚' };
export const FUEL_TYPES = ['Petrol', 'Diesel', 'Electric', 'CNG', 'Hybrid'];

export interface Vehicle {
  id?: number;
  registrationNumber: string;
  make: string;
  model: string;
  type: VehicleType;
  seats: number;
  dailyRate: number;
  fuelType?: string;
  available: boolean;
}

export interface Customer {
  id?: number;
  name: string;
  email: string;
  phone: string;
  drivingLicense: string;
}

export interface Booking {
  id: number;
  vehicle: Vehicle;
  customer: Customer;
  startDate: string;
  endDate: string;
  totalAmount: number;
  discountAmount?: number;
  promoCode?: string;
  status: BookingStatus;
}

export interface BookingRequest {
  vehicleId: number;
  customerId: number;
  startDate: string;
  endDate: string;
  promoCode?: string;
}

export interface PriceQuote {
  days: number;
  dailyRate: number;
  subtotal: number;
  discountPercent: number;
  discountAmount: number;
  total: number;
  discountReason: string | null;
  promoCode: string | null;
}

export interface DashboardStats {
  totalVehicles: number;
  availableVehicles: number;
  rentedToday: number;
  totalCustomers: number;
  totalBookings: number;
  activeBookings: number;
  completedBookings: number;
  cancelledBookings: number;
  totalRevenue: number;
  fleetByType: Record<string, number>;
  monthlyRevenue: Record<string, number>;
  recentBookings: Booking[];
}
