# SmartPark frontend

React 18 + Vite client for the SmartPark Spring Boot backend (PRD v1.0, no auth).

## Run

```bash
npm install
npm run dev        # http://localhost:5173
```

Start the backend first (`./mvnw spring-boot:run`, port 8080, MySQL database `smartpark`).
The dev server proxies `/api` and `/ws` to `localhost:8080`, so there are no CORS issues in development.
To point at another backend: `VITE_BACKEND_URL=http://host:8080 npm run dev`.

On first run the database is empty. The app opens a setup page with a **Load demo data** button
(9 users, 5 vehicles, 60 slots, pricing rules) that uses the normal REST API.

## Screens (PRD section 8)

| Route | Screen | Who sees it |
|---|---|---|
| /dashboard | Today at a glance: KPIs, hourly heat-bars, revenue, slot-type split | Manager |
| /map | Live slot map with price quote panel | Everyone |
| /book | Search, itemised quote, timeline, confirm | Everyone |
| /bookings | Operator desk: check-in/out by code or plate, walk-in, cancel, extend, receipt, history | Everyone (drivers see their own) |
| /vehicles | Register and remove vehicles | Everyone |
| /slots | Create, edit, block/unblock, delete slots | Manager |
| /pricing | Edit rules, active switch, "what would a driver pay" simulator | Manager |
| /reports | Daily table, CSV export, Excel export | Manager |

Persona is chosen with the Active User Switcher (top right); it sends `X-User-Id` on every request.

## Where the frontend fills gaps in the backend

The backend does not yet have a pricing engine, scheduler, reports or live status. Until it does, the UI
computes these itself (see `src/lib/pricing.js`, `status.js`, `report.js`). Fix the backend as described in
`SmartPark_Backend_Issues_and_Fixes.md`, and the screens keep working with no change.
