# EquipUSV Frontend

React and TypeScript frontend for the EquipUSV equipment lending system.

## Run locally

1. Start PostgreSQL and the backend in EquipUSV_Backend with ./mvnw spring-boot:run (Windows: mvnw.cmd spring-boot:run).
2. Install frontend packages with npm install.
3. Copy .env.example to .env.local if the backend API is not at its default URL.
4. Start Vite with npm run dev.

VITE_API_BASE_URL defaults to http://localhost:8080/api. The backend app.cors.allowed-origins setting must include the frontend origin when it differs from the local Vite defaults.

## Connected features

- Register and sign in through /auth/register and /auth/login. The frontend stores the returned JWT and sends it with protected API requests. New accounts receive the USER role; administration routes require an ADMIN token.
- Browse, search and filter equipment, including unit counts, categories, status, and each model's maximum borrow duration.
- Reserve an available unit for 2 hours through its equipment-specific maximum of 1–14 days. The backend checks overlapping bookings and confirms successful reservations immediately.
- View active reservations and completed/cancelled history.
- Administer equipment stock and review all reservations; admins can mark a confirmed reservation returned or cancelled.
- Flag confirmed reservations whose end time has passed.

## Backend limitations reflected in the UI

- The backend does not send reservation confirmation emails. The UI states this when a reservation is confirmed.
- Admin reservation responses include the borrower's user ID and equipment ID, but not a name or email. Past late-return counts are not stored; the admin screen shows current overdue reservations.
- Registration accepts USV and USM institution email suffixes in the frontend. The backend currently validates email format but does not enforce institution domains.
