# RentRide Manager - Vehicle Rental and Booking Management System (v2)

**Spring Boot 3 (Java 17)** REST backend + **Angular 17** frontend + database (H2 by default, MySQL optional).

## What's new in v2
- Vibrant gradient UI, animated cards, page transitions, animated counters and charts
- **Dark / light mode** toggle (🌙 / ☀️) - remembered in the browser, follows system theme first time
- Toast notifications instead of static banners
- **Vehicles**: card grid, search, type filter, sorting, fuel type, one-click maintenance toggle
- **Customers**: search, avatars, **booking history & total spend**
- **Bookings**: live **price quote**, **promo codes** (`WELCOME10`, `WEEKEND15`, `FESTIVE20`), automatic 10% off for 7+ days,
  **extend a booking**, status filter + search, **export to CSV**
- **Dashboard**: status donut chart, 6-month revenue chart, fleet breakdown, availability / on-rent-today, recent bookings

## Structure
```
Pr/
├── backend/   controller / model / repository / service / dto / exception / config
└── frontend/  Angular 17 (pages: dashboard, vehicles, customers, bookings)
```

## Run the backend (port 8080)
Needs JDK 17+ and Maven.
```
cd backend
mvn spring-boot:run
```
Demo data (8 vehicles, 3 customers, 5 bookings) is inserted on the first start.
H2 console: http://localhost:8080/h2-console (JDBC URL `jdbc:h2:file:./data/vrbms`, user `sa`, empty password).
For MySQL, edit `backend/src/main/resources/application.properties`.

> If you ran the old version before, delete the old `data` folder (or use this new folder) so the new columns and demo data are created cleanly.

## Run the frontend (port 4200)
Needs Node 18+.
```
cd frontend
npm install
npm start
```
Open http://localhost:4200

## REST API
| Method | URL | Description |
|---|---|---|
| GET/POST | /api/vehicles | list / add |
| GET | /api/vehicles/available?start=&end= | free vehicles for dates |
| GET/PUT/DELETE | /api/vehicles/{id} | one / update / delete |
| PATCH | /api/vehicles/{id}/availability | toggle maintenance |
| GET/POST | /api/customers | list / add |
| GET/PUT/DELETE | /api/customers/{id} | one / update / delete |
| GET/POST | /api/bookings | list / create (optional `promoCode`) |
| GET | /api/bookings/quote?vehicleId=&start=&end=&promo= | price breakdown |
| GET | /api/bookings/customer/{id} | customer history |
| PUT | /api/bookings/{id}/extend?newEndDate= | extend rental |
| PUT | /api/bookings/{id}/cancel , /complete | change status |
| GET | /api/dashboard | analytics |
