# Skillcase Shorts — Mini Short-Video Learning Platform

A full-stack vertical short-video learning platform (similar to Instagram Reels / YouTube Shorts) built as a Skillcase Intern Assessment.

---

## Architecture

```
skillcase-shorts/
├── backend/              # Node.js + Express + PostgreSQL API
│   ├── src/
│   │   ├── config/       # Database, Multer, and DB initialization
│   │   ├── controllers/  # Request handlers (no business logic)
│   │   ├── middlewares/   # Auth, error handling, validation
│   │   ├── models/        # SQL schema file
│   │   ├── routes/        # Express route definitions
│   │   ├── services/      # Business logic layer
│   │   └── utils/         # AppError, catchAsync helpers
│   ├── uploads/           # Video files (excluded from git)
│   └── .env.example       # Environment variable template
│
└── frontend/             # React + Vite + Redux Toolkit SPA
    └── src/
        ├── api/           # Centralized Axios instance & API functions
        ├── components/    # Reusable UI components
        ├── hooks/         # Custom React hooks
        ├── pages/         # Route-level page components
        └── redux/         # Redux Toolkit store, slices
```

### Backend Architecture
- **Routes** → define endpoints; no business logic
- **Controllers** → handle request/response; delegate to services
- **Services** → contain all business logic and database queries
- **Middlewares** → JWT auth, centralized error handling, input validation
- **Config** → DB pool, Multer upload, schema initialization

### Frontend Architecture
- **Redux Toolkit** manages authentication state and video list
- **Optimistic UI** for like/bookmark — updates instantly, reverts on API failure
- **Framer Motion** for smooth animations (page transitions, overlays, comment sheet)
- **IntersectionObserver** hook for autoplay-on-scroll behavior
- **Centralized Axios** with request/response interceptors for token management

---

## Tech Stack

| Layer    | Technology                          |
|----------|-------------------------------------|
| Backend  | Node.js, Express, PostgreSQL        |
| Auth     | JWT (jsonwebtoken), bcrypt          |
| Upload   | Multer, Express static middleware   |
| Frontend | React 18, Vite, Redux Toolkit       |
| Styling  | Tailwind CSS                        |
| Anim.    | Framer Motion                       |
| Icons    | Lucide React                        |
| HTTP     | Axios                               |

---

## Setup Instructions

### Prerequisites
- Node.js 18+
- PostgreSQL database (Neon / Supabase recommended)
- npm or yarn

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd skillcase-shorts
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create `.env` from the template:
```bash
cp .env.example .env
```

Edit `.env` with your values:
```
PORT=5000
DATABASE_URL=postgresql://<user>:<password>@<host>:5432/<dbname>?sslmode=require
JWT_SECRET=your_strong_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Place **3 video files** in the `backend/uploads/` folder. These are not committed to git.

Start the backend:
```bash
npm run dev
```

The server auto-creates all database tables on startup via the SQL schema.

### 3. Frontend Setup
```bash
cd frontend
npm install
```

Create `.env` if needed (optional — defaults to `http://localhost:5000`):
```
VITE_API_URL=http://localhost:5000
```

Start the frontend:
```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## API Endpoints

### Authentication
| Method | Endpoint         | Auth     | Description          |
|--------|------------------|----------|----------------------|
| POST   | `/auth/register` | Public   | Register new user    |
| POST   | `/auth/login`    | Public   | Login & receive JWT  |
| GET    | `/auth/me`       | Required | Get current user     |

### Videos
| Method | Endpoint             | Auth     | Description               |
|--------|----------------------|----------|---------------------------|
| POST   | `/videos`            | Required | Upload a new video        |
| GET    | `/videos`            | Optional | List all videos (newest)  |
| GET    | `/videos/:id`        | Optional | Get single video          |

### Interactions
| Method | Endpoint                 | Auth     | Description          |
|--------|--------------------------|----------|----------------------|
| POST   | `/videos/:id/like`       | Required | Toggle like          |
| POST   | `/videos/:id/comment`    | Required | Add comment          |
| GET    | `/videos/:id/comments`   | Public   | Get all comments     |
| POST   | `/videos/:id/bookmark`   | Required | Toggle bookmark      |

---

## Database Schema

See [`backend/src/models/schema.sql`](backend/src/models/schema.sql) for the full schema.

**Tables:** `users`, `videos`, `likes`, `comments`, `bookmarks`

Key design decisions:
- Composite primary keys on `likes` and `bookmarks` prevent duplicates at DB level
- `like_count` is incremented/decremented atomically inside transactions
- Index on `videos.category` for efficient filtering
- Foreign keys with `ON DELETE CASCADE` for referential integrity

---

## Features

- **Full-screen vertical video feed** with scroll-snap navigation
- **Autoplay** when video enters viewport (IntersectionObserver)
- **Like / Comment / Bookmark** overlay buttons with animations
- **Optimistic UI** for likes — instant feedback, server sync in background
- **Slide-up comment sheet** with real-time posting
- **JWT authentication** with protected routes
- **Clean, minimal, dark-themed UI** with Framer Motion animations
- **Centralized error handling** on both backend and frontend

---

## Video Files

The 3 provided videos must be placed in `backend/uploads/`. They are excluded from git via `.gitignore`. After placing them, create video records via the `POST /videos` endpoint or seed them manually.

---

## License

This project was built for the Skillcase Intern Assessment.
