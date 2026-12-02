# EquipUSV Frontend

React and TypeScript frontend for the EquipUSV equipment lending system.

## Run locally

1. Start PostgreSQL and the backend in EquipUSV_Backend with ./mvnw spring-boot:run (Windows: mvnw.cmd spring-boot:run).
2. Install frontend packages with npm install.
3. Copy .env.example to .env.local if the backend API is not at its default URL.
4. Start Vite with npm run dev.

VITE_API_BASE_URL defaults to http://localhost:8080/api. The backend app.cors.allowed-origins setting must include the frontend origin when it differs from the local Vite defaults.

## Playwright in GitHub Actions

The Playwright workflow starts a temporary PostgreSQL database and the backend from `NuAvemNume/EquipUSV_Backend`, seeds isolated test users and equipment, and starts the frontend at `http://localhost:5173`. Each run uses its own database, so test data is discarded when the job ends.

If the backend repository is private, configure a `BACKEND_REPO_TOKEN` GitHub Actions secret with read access to that repository. Public backend repositories can use the workflow's default token.

The tests create and delete equipment and reservations. They run against the temporary CI backend and database, not production data.

## Connected features

- Register and sign in through /auth/register and /auth/login. The frontend stores the returned JWT and sends it with protected API requests. New accounts receive the USER role; administration routes require an ADMIN token.
- Browse, search and filter equipment, including unit counts, categories, status, and each model's maximum borrow duration.
- Reserve an available unit for a date range starting today or later. Each selected calendar day is reserved in full, up to the equipment-specific maximum of 1–14 days; the backend checks availability for the whole range and confirms successful reservations immediately.
- View active reservations and completed/cancelled history.
- Administer equipment stock and review reservations in “To be borrowed”, “Overdue” and history views; admins can mark an item returned or cancel its reservation.
- Keep overdue equipment unavailable until an admin marks it returned. A confirmed reservation becomes overdue after its last reserved calendar day ends.

## Backend limitations reflected in the UI

- The backend does not send reservation confirmation emails. The UI states this when a reservation is confirmed.
- Admin reservation responses include the borrower's user ID and equipment ID, but not a name or email. Past late-return counts are not stored; the admin screen shows current overdue reservations.
- Registration accepts USV and USM institution email suffixes in the frontend. The backend currently validates email format but does not enforce institution domains.
