# EquipUSV Frontend

The frontend reads equipment records from the EquipUSV backend. Equipment records use the backend database fields: UUID `id`, `name`, optional `description`, `category`, and `status`.

## Run locally

1. Start PostgreSQL and the backend in `EquipUSV_Backend` with `./mvnw spring-boot:run` (Windows: `mvnw.cmd spring-boot:run`).
2. Install frontend packages with `npm install`.
3. Copy `.env.example` to `.env.local` if the backend API is not at its default URL.
4. Start Vite with `npm run dev`.

`VITE_API_BASE_URL` defaults to `http://localhost:8080/api`. The backend's `app.cors.allowed-origins` setting must include the frontend origin when it differs from the local Vite defaults.

## Equipment API

- `GET /equipment` loads inventory records.
- `POST /equipment` creates an equipment record.
- `PUT /equipment/{id}` edits an equipment record.
- `DELETE /equipment/{id}` deletes an equipment record. The backend returns `409 Conflict` when a reservation still references the equipment.

The backend currently does not expose reservation or account endpoints, so the frontend does not display sample reservation data or provide booking actions.
