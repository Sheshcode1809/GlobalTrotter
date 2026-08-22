# Auth Backend

FastAPI authentication backend with PostgreSQL, JWT (access + refresh tokens), and Alembic migrations.

## Stack

| | |
|---|---|
| Framework | FastAPI (async) |
| Database | PostgreSQL 16 |
| ORM | SQLAlchemy 2.0 (async) |
| Migrations | Alembic |
| Auth | JWT via `python-jose`, bcrypt via `passlib` |
| Deps | `uv` |
| Runtime | Docker + Docker Compose |

---

## Quickstart

### 1. Copy environment file

```bash
cp .env.example .env
```

Edit `.env` and set a strong `SECRET_KEY`:

```bash
openssl rand -hex 32
```

### 2. Start with Docker Compose

```bash
docker compose up --build
```

This will:
- Start a PostgreSQL 16 container
- Build the FastAPI image (with `uv` for deps)
- Run Alembic migrations automatically
- Start `uvicorn` on port 8000

### 3. Explore the API

| URL | Description |
|---|---|
| http://localhost:8000/docs | Swagger UI |
| http://localhost:8000/redoc | ReDoc |
| http://localhost:8000/health | Health check |

---

## API Endpoints

### Authentication & Profile
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/auth/signup` | — | Register new user (with optional profile photo upload) |
| `POST` | `/auth/login` | — | Login → access + refresh token |
| `POST` | `/auth/refresh` | — | Refresh access token |
| `POST` | `/auth/forgot-password` | — | Request password reset token |
| `POST` | `/auth/reset-password` | — | Reset password using reset token |
| `POST` | `/auth/me/photo` | Bearer token | Upload / update profile picture |
| `GET` | `/auth/me` | Bearer token | Get current user profile |

### GlobalTrotter Landing Page (Screen 3)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/landing/banners` | — | Active hero banners |
| `GET` | `/landing/regional-selections` | — | Top regional selections (Europe, Asia, etc.) |

### Trip Planner & Previous Trips
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/trips` | Bearer token | **+ Plan a trip** (Create new trip) |
| `GET` | `/trips` | Bearer token | Previous / upcoming trips (Search, Filter, Sort) |
| `GET` | `/trips/grouped` | Bearer token | Group trips by `country`, `status`, or `year` |
| `GET` | `/trips/{id}` | Bearer token | Get single trip details |
| `PUT` | `/trips/{id}` | Bearer token | Update trip details |
| `DELETE` | `/trips/{id}` | Bearer token | Delete a trip |
| `GET` | `/health` | — | Health check |

---

## Request Examples

### Signup (with optional profile photo file)
```http
POST /auth/signup
Content-Type: multipart/form-data

first_name: Jane
last_name: Doe
email: jane@example.com
phone_number: +1234567890
city: New York
country: US
password: StrongPass123!
additional_info: Optional extra info
photo: [optional file upload: JPEG, PNG, or WebP (max 5MB)]
```

### Login
```json
POST /auth/login
{
  "email": "jane@example.com",
  "password": "StrongPass123!"
}
```
Response:
```json
{
  "access_token": "eyJ...",
  "refresh_token": "eyJ...",
  "token_type": "bearer"
}
```

### Forgot Password
```json
POST /auth/forgot-password
{
  "email": "jane@example.com"
}
```
Response:
```json
{
  "message": "If an account with this email exists, a password reset token has been generated.",
  "reset_token": "eyJ..."
}
```

### Reset Password
```json
POST /auth/reset-password
{
  "token": "eyJ...",
  "new_password": "NewStrongPassword123!"
}
```
Response:
```json
{
  "message": "Password updated successfully."
}
```

### Upload Profile Photo
```http
POST /auth/me/photo
Authorization: Bearer <access_token>
Content-Type: multipart/form-data

file: [select image file: JPEG, PNG, or WebP (max 5MB)]
```
Response:
```json
{
  "id": "...",
  "email": "jane@example.com",
  "photo_url": "/static/uploads/photos/a1b2c3d4.jpg",
  ...
}
```

### Accessing Uploaded Photo
Static images are served directly at `http://localhost:8000/static/uploads/photos/<filename>`.

### Get Profile
```
GET /auth/me
Authorization: Bearer <access_token>
```

---

## Development (without Docker)

```bash
# Install deps
uv sync

# Set DATABASE_URL to a local PostgreSQL
# Then run migrations
uv run alembic upgrade head

# Start dev server
uv run uvicorn app.main:app --reload
```

---

## JWT Security

- Access token: **15 minutes** (per jwt-security best practices)
- Refresh token: **7 days** with **rotation** on every refresh
- Claims: `iss`, `sub`, `aud`, `exp`, `iat`, `nbf`, `jti`
- Algorithm whitelist: only `HS256` accepted (never `none`)
