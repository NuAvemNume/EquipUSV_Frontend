# EquipUSV Frontend

The frontend reads equipment units from the EquipUSV backend. Each unit has its own UUID and status, plus a shared model name, category, description, product picture, and maximum borrow time.

## Run locally

1. Start PostgreSQL and the backend in `EquipUSV_Backend` with `./mvnw spring-boot:run` (Windows: `mvnw.cmd spring-boot:run`).
2. Install frontend packages with `npm install`.
3. Copy `.env.example` to `.env.local` if the backend API is not at its default URL.
4. Start Vite with `npm run dev`.

`VITE_API_BASE_URL` defaults to `http://localhost:8080/api`. The backend's `app.cors.allowed-origins` setting must include the frontend origin when it differs from the local Vite defaults.

## Equipment API

- `GET /equipment` loads inventory records.
- `POST /equipment` creates an equipment record.
- `POST /equipment/batch` creates 1–100 separate equipment records from one model form submission; every unit receives its own UUID.
- `PUT /equipment/{id}` edits an equipment record.
- `DELETE /equipment/{id}` deletes an equipment record. The backend returns `409 Conflict` when a reservation still references the equipment.

Maximum borrow time is stored per unit and validated from 1 to 14 days. Product pictures are resized in the browser and stored with the equipment records.

The backend currently does not expose reservation or account endpoints. The frontend borrowing flow stores active reservations and signed responsibility acknowledgements in browser local storage so the flow can be used before those backend services are developed. This local data is limited to the current browser and is not shared with other users or devices. Reservation persistence, availability updates, and account identity should move to backend services when they are available.
