# API Routes

Base URL: `http://localhost:5000/api`

## Authentication (`/auth`)

| Method | Endpoint | Auth Required | Role | Description |
|--------|----------|---------------|------|-------------|
| POST | `/auth/register` | No | Any | Register a new user (rider or driver). |
| POST | `/auth/login` | No | Any | Login and receive a JWT. |
| GET | `/auth/me` | Yes | Any | Get current logged-in user details. |
| POST | `/auth/logout` | Yes | Any | Logout (mostly for audit logging). |

## Rider Endpoints (`/rider`)

*All routes require a valid JWT and `role === 'rider'`.*

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/rider/rides` | Book a new ride. Expects `pickup` and `dropoff` objects (lat, lng, address). |
| GET | `/rider/rides` | List all rides belonging to the authenticated rider. |
| GET | `/rider/rides/:id` | Get details of a specific ride. (Protected by ownership middleware). |
| PATCH | `/rider/rides/:id/cancel`| Cancel a ride if it is still in `requested` state. |

## Driver Endpoints (`/driver`)

*All routes require a valid JWT and `role === 'driver'`.*

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/driver/available-rides`| List all rides with status `requested`. |
| PATCH| `/driver/rides/:id/accept`| Accept a requested ride. |
| GET | `/driver/rides` | List all rides assigned to the authenticated driver. |
| PATCH| `/driver/rides/:id/complete`| Mark an active ride as `completed`. (Protected by ownership middleware). |
