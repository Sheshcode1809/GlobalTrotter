# ✈️ GlobalTrotter

[![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688.svg?style=flat&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-19.0-61DAFB.svg?style=flat&logo=react&logoColor=black)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-8.0-646CFF.svg?style=flat&logo=vite&logoColor=white)](https://vitejs.dev)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1.svg?style=flat&logo=postgresql&logoColor=white)](https://www.postgresql.org)
[![Docker](https://img.shields.io/badge/Docker-Enabled-2496ED.svg?style=flat&logo=docker&logoColor=white)](https://www.docker.com)
[![Python](https://img.shields.io/badge/Python-3.11+-3776AB.svg?style=flat&logo=python&logoColor=white)](https://www.python.org)

**GlobalTrotter** is a modern, full-stack travel planning and itinerary management platform. Built with a high-performance **FastAPI** backend and a dynamic **React + Vite** frontend, GlobalTrotter allows users to discover destinations, plan detailed trips, track past and upcoming travels, and manage user profiles seamlessly.

---

## 🌟 Key Features

### 🔐 Authentication & Profile Management
- **Secure JWT Authentication**: Access tokens (15-min expiry) + Refresh tokens (7-day rotation) with strict security claims (`iss`, `sub`, `aud`, `jti`).
- **User Registration & Login**: Full user onboarding with optional profile picture upload during registration.
- **Password Recovery Flow**: Forgot password token generation and password reset mechanisms.
- **Profile Customization**: Update user details and upload custom avatars (stored securely and served statically).

### 🧳 Trip Planner & Management
- **Trip CRUD Operations**: Create, edit, view, and delete travel itineraries.
- **Search, Filter & Sort**: Filter trips by status (e.g., *Upcoming*, *Completed*, *Draft*), date, or destination.
- **Trip Grouping**: Group trips dynamically by **Country**, **Status**, or **Year**.
- **Detailed Trip View**: Track itinerary details, schedules, destinations, and costs.

### 🌐 Destination Discovery & Landing
- **Hero Banners**: Interactive banners highlighting featured global destinations.
- **Regional Selections**: Curated travel destinations grouped by continent/region (Europe, Asia, Americas, etc.).
- **Community & Explore**: Community travel stories, shared trips, and analytics dashboards.

### 🛡️ Admin & Analytics
- **Admin Dashboard**: Overview of user management, trip statistics, and application metrics.

---

## 🛠️ Technology Stack

### Backend
- **Framework**: [FastAPI](https://fastapi.tiangolo.com/) (Async Python API)
- **Database**: [PostgreSQL 16](https://www.postgresql.org/)
- **ORM**: [SQLAlchemy 2.0](https://www.sqlalchemy.org/) (Async engine)
- **Database Migrations**: [Alembic](https://alembic.sqlalchemy.org/)
- **Authentication**: JWT (`python-jose`) & Password Hashing (`passlib` + `bcrypt`)
- **Package Manager**: [`uv`](https://github.com/astral-sh/uv) (Ultra-fast Python package manager)

### Frontend
- **Framework**: [React 19](https://react.dev/)
- **Build Tool**: [Vite](https://vitejs.dev/)
- **Styling**: [TailwindCSS 3](https://tailwindcss.com/) + PostCSS
- **Routing**: [React Router DOM v6](https://reactrouter.com/)
- **Linter**: [Oxlint](https://oxc.rs/)

### Infrastructure & DevOps
- **Containerization**: Docker & Docker Compose
- **Web Server**: Nginx (Production container for React frontend)

---

## 📂 Project Structure

```
GlobalTrotter/
├── Backend/                # FastAPI Backend Application
│   ├── alembic/            # Database migration scripts
│   ├── app/                # Application source code
│   │   ├── api/            # API routers & endpoints (auth, trips, landing, etc.)
│   │   ├── core/           # Core configurations, security, JWT utilities
│   │   ├── db/             # Database session & models
│   │   ├── schemas/        # Pydantic validation schemas
│   │   └── main.py         # FastAPI application entry point
│   ├── uploads/            # Uploaded user avatars and media
│   ├── Dockerfile          # Backend Docker configuration
│   ├── pyproject.toml      # Python dependencies & metadata
│   └── README.md           # Backend specific documentation
│
├── Frontend/               # React + Vite Frontend Application
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── context/        # React context (Auth context, Theme context)
│   │   ├── pages/          # Application views (Dashboard, Trips, Explore, Admin, etc.)
│   │   ├── services/       # API integration services
│   │   └── App.jsx         # Main React component & routes
│   ├── Dockerfile          # Frontend Docker configuration
│   ├── nginx.conf          # Nginx production configuration
│   ├── package.json        # Frontend dependencies & scripts
│   └── README.md           # Frontend specific documentation
│
├── docker-compose.yml      # Multi-container orchestration (DB + Backend + Frontend)
└── README.md               # Main project documentation
```

---

## 🚀 Getting Started

### Prerequisites

Ensure you have the following installed on your system:
- [Docker](https://www.docker.com/get-started) & Docker Compose
- *Optional for local dev without Docker*: [Node.js 18+](https://nodejs.org/), [Python 3.11+](https://www.python.org/), and [`uv`](https://github.com/astral-sh/uv).

---

### 🐳 Running with Docker Compose (Recommended)

The easiest way to start the entire GlobalTrotter platform (Database, Backend API, and Frontend) is using Docker Compose:

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Sheshcode1809/GlobalTrotter.git
   cd GlobalTrotter
   ```

2. **Start all services:**
   ```bash
   docker compose up --build
   ```

3. **Access the application:**
   - **Frontend App**: [http://localhost:3000](http://localhost:3000)
   - **Backend API**: [http://localhost:8000](http://localhost:8000)
   - **Interactive API Docs (Swagger UI)**: [http://localhost:8000/docs](http://localhost:8000/docs)
   - **ReDoc API Documentation**: [http://localhost:8000/redoc](http://localhost:8000/redoc)

---

### 🛠️ Local Development Setup (Without Docker)

#### 1. Backend Setup

```bash
cd Backend

# 1. Copy environment template
cp .env.example .env

# 2. Install dependencies using uv
uv sync

# 3. Apply database migrations
uv run alembic upgrade head

# 4. Start backend development server
uv run uvicorn app.main:app --reload --port 8000
```

#### 2. Frontend Setup

```bash
cd Frontend

# 1. Install dependencies
npm install

# 2. Start Vite development server
npm run dev
```

The frontend app will be running at [http://localhost:5173](http://localhost:5173).

---

## 🔑 Key API Endpoints

| Category | Method | Endpoint | Description |
|---|---|---|---|
| **Auth** | `POST` | `/auth/signup` | Register new user (supports avatar upload) |
| **Auth** | `POST` | `/auth/login` | Authenticate & receive access + refresh tokens |
| **Auth** | `POST` | `/auth/refresh` | Refresh access token |
| **Auth** | `POST` | `/auth/forgot-password` | Request password reset token |
| **Auth** | `POST` | `/auth/reset-password` | Reset password using token |
| **Auth** | `GET` | `/auth/me` | Fetch authenticated user profile |
| **Auth** | `POST` | `/auth/me/photo` | Upload user profile picture |
| **Landing** | `GET` | `/landing/banners` | Get active hero banners |
| **Landing** | `GET` | `/landing/regional-selections` | Get regional trip destinations |
| **Trips** | `POST` | `/trips` | Create a new trip itinerary |
| **Trips** | `GET` | `/trips` | List, search, and filter user trips |
| **Trips** | `GET` | `/trips/grouped` | Group trips by `country`, `status`, or `year` |
| **Trips** | `GET` | `/trips/{id}` | Get detailed trip info |
| **Trips** | `PUT` | `/trips/{id}` | Update trip itinerary |
| **Trips** | `DELETE`| `/trips/{id}` | Remove trip itinerary |
| **Health** | `GET` | `/health` | API health check |

---

## ⚙️ Environment Variables

### Backend (`Backend/.env`)
| Variable | Default Value | Description |
|---|---|---|
| `DATABASE_URL` | `postgresql+asyncpg://postgres:postgres@localhost:5433/authdb` | PostgreSQL connection URI |
| `SECRET_KEY` | `your-super-secret-key` | HMAC SHA256 secret key for signing JWTs |
| `ALGORITHM` | `HS256` | JWT signing algorithm |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `60` | Access token lifespan |
| `REFRESH_TOKEN_EXPIRE_DAYS` | `7` | Refresh token lifespan |
| `ALLOWED_ORIGINS` | `["http://localhost:3000","http://localhost:5173"]` | CORS allowed origins |

### Frontend (`Frontend/.env`)
| Variable | Default Value | Description |
|---|---|---|
| `VITE_API_BASE_URL` | `http://localhost:8000` | Backend API base URL |

---

## 📜 License

Distributed under the MIT License. See `LICENSE` for more details.

---

## 👨‍💻 Author

**Shesh Kanade**  
- GitHub: [@Sheshcode1809](https://github.com/Sheshcode1809)
- Repository: [GlobalTrotter](https://github.com/Sheshcode1809/GlobalTrotter)
