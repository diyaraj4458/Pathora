# AI Career Compass

**Discover Your Interests. Explore Your Future.**

AI Career Compass is a full-stack MERN + Google Gemini career discovery and guidance platform built specifically for Indian school students in **Classes 9, 10, 11, and 12**. Instead of forcing students into narrow choices based on a single school subject, it evaluates multi-dimensional interest patterns across a 28-question assessment, calculates transparent compatibility scores, generates personalized Gemini AI explanations, and maps out class-aware roadmaps.

---

## Key Features

- **Student-First Public Landing Page**: Clean EdTech SaaS experience explaining how the platform works, career categories, AI transparency, and FAQs.
- **Privacy-Conscious Authentication**: JWT + bcrypt authentication for Classes 9–12 students with minimal data collection and explicit privacy consent.
- **Interactive 28-Question Career Assessment**:
  - Covers 10 categories (Subject Interests, Preferred Activities, Problem-Solving, Creativity, Analytical Thinking, Practical/Hands-On, Research, Communication, Leadership, Working Environment).
  - Supports single-choice, multiple-choice, 5-point Likert scales, and scenario-based questions.
  - Auto-save, manual save, resume incomplete assessments, and confirmation before submission.
- **Transparent Rule-Based Career Matching Engine**:
  - Normalizes 10 interest & working-style traits onto a 0–100 scale.
  - Computes compatibility alignment scores (explicitly framed as preference alignment, *not* a prediction of career success) and surfaces Top 5 matches + 4 additional exploration careers.
- **Google Gemini AI Integration (Backend-Only)**:
  - Structured JSON output (`@google/genai`) validated on the server before storing/returning.
  - Generates personalized explanations, supporting preferences, skills, relevant subjects, Indian education pathways, alternatives, and exploration ideas.
  - Includes an **AI Career Assistant** grounded in the application's career database.
  - Graceful, honest fallback if `GEMINI_API_KEY` is not configured or unavailable (never fakes AI responses).
- **Career Explorer & Personalized Class-Aware Roadmaps**:
  - 35 seeded career profiles across 6 categories (*Science & Technology*, *Medical & Life Sciences*, *Commerce & Finance*, *Arts & Humanities*, *Creative & Media*, *Other Careers*).
  - Search, category filtering, bookmarking, and 4-stage roadmaps (Class 9–10, Class 11–12, After Class 12, Higher Education & Beyond).
- **Student Dashboard, History & Profile**:
  - Dynamic assessment status, saved careers, assessment history, and profile editing.
- **Protected Admin Console**:
  - Role-based authorization enforced on both backend and frontend.
  - Platform analytics, privacy-safe student list, and full CRUD for career profiles and assessment questions.

---

## Technology Stack

- **Frontend**: React 18 (Vite), JavaScript, Tailwind CSS, React Router DOM, Axios, Lucide React, Recharts, React Hook Form.
- **Backend**: Node.js, Express.js, Mongoose ODM, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `express-validator`, `helmet`, `express-rate-limit`, `cors`, `morgan`.
- **Database**: MongoDB.
- **AI**: Google Gemini API via official `@google/genai` SDK.
- **Testing**: Node.js built-in test runner (`node --test`), Supertest, `mongodb-memory-server`.

---

## Project Structure

```text
ai-career-compass/
├── backend/
│   ├── config/          # Environment & MongoDB connection
│   ├── controllers/     # Request handlers (auth, student, assessment, career, ai, admin)
│   ├── middleware/      # JWT auth, role authorization, validation, centralized errors
│   ├── models/          # Mongoose schemas (User, Career, AssessmentQuestion, Assessment, CareerRecommendation, SavedCareer)
│   ├── routes/          # Express REST API routes
│   ├── seed/            # 35 career profiles, 28 assessment questions, seedRunner
│   ├── services/        # Rule-based matchingService & Google Gemini geminiService
│   ├── tests/           # Unit & API integration tests
│   ├── utils/           # AppError, asyncHandler, canonical traits/categories
│   ├── app.js           # Express app configuration
│   ├── server.js        # Server bootstrap
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/  # Navbar, Footer, CareerCard, CareerRoadmapTimeline, ProtectedRoute, HeroIllustration
│   │   ├── context/     # AuthContext, ToastContext
│   │   ├── hooks/       # useSavedCareers
│   │   ├── layouts/     # MainLayout
│   │   ├── pages/       # Landing, Login, Register, Dashboard, Assessment, Results, ExploreCareers, CareerDetail, Assistant, SavedCareers, History, Profile, Admin
│   │   ├── services/    # Axios API client
│   │   └── utils/       # Category styles, trait labels, formatting helpers
│   └── .env.example
└── README.md
```

---

## Environment Variables

### Backend (`backend/.env`)

Copy `backend/.env.example` to `backend/.env`:

| Variable | Description | Example |
|---|---|---|
| `PORT` | Backend server port | `5000` |
| `NODE_ENV` | `development`, `production`, or `test` | `development` |
| `MONGODB_URI` | MongoDB connection URI | `mongodb://127.0.0.1:27017/ai-career-compass` |
| `JWT_SECRET` | Strong random secret (min 16+ chars) | `replace_with_strong_random_secret` |
| `JWT_EXPIRES_IN` | JWT expiration duration | `7d` |
| `CLIENT_URL` | Allowed frontend origin(s), comma-separated | `http://localhost:5173` |
| `GEMINI_API_KEY` | Google Gemini API key (backend only) | `AIza...` |
| `GEMINI_MODEL` | Gemini model ID | `gemini-2.5-flash` |
| `ADMIN_NAME` | Initial admin display name for seeding | `Compass Admin` |
| `ADMIN_EMAIL` | Initial admin email for seeding | `admin@aicareercompass.local` |
| `ADMIN_PASSWORD` | Initial admin password for seeding | `ChangeMe123!` |

### Frontend (`frontend/.env`)

Copy `frontend/.env.example` to `frontend/.env`:

| Variable | Description | Example |
|---|---|---|
| `VITE_API_BASE_URL` | Backend API base URL | `http://localhost:5000/api` |

---

## Setup & Installation

### 1. MongoDB Setup

- **Local MongoDB**: Install MongoDB Community Server and ensure the MongoDB service is running on `mongodb://127.0.0.1:27017`.
- **MongoDB Atlas (Cloud)**: Create a free cluster at [cloud.mongodb.com](https://www.mongodb.com/atlas), whitelist your IP / deployment IP, create a database user, and copy your `mongodb+srv://...` URI into `MONGODB_URI` in `backend/.env`.

### 2. Google Gemini API Setup

1. Visit [Google AI Studio](https://aistudio.google.com/).
2. Sign in and click **Get API Key** -> **Create API key**.
3. Paste the key into `GEMINI_API_KEY` inside `backend/.env` (never expose it in `frontend/`).
4. If `GEMINI_API_KEY` is omitted, the app still runs cleanly: rule-based career matching and roadmaps work normally, and the UI transparently informs the user that Gemini AI features require configuring the key.

### 3. Install Dependencies & Seed Database

```bash
# Backend
cd backend
cp .env.example .env   # On Windows PowerShell: Copy-Item .env.example .env
npm install
npm run seed           # Seeds 35 careers, 28 assessment questions, and admin (if ADMIN_EMAIL/ADMIN_PASSWORD set)

# Frontend
cd ../frontend
cp .env.example .env   # On Windows PowerShell: Copy-Item .env.example .env
npm install
```

### 4. Run Locally

Open two terminals:

```bash
# Terminal 1 (Backend - http://localhost:5000)
cd backend
npm run dev

# Terminal 2 (Frontend - http://localhost:5173)
cd frontend
npm run dev
```

---

## Testing

The backend includes unit tests for the career-matching engine & Gemini JSON validation, plus full API integration tests backed by an in-memory MongoDB server (`mongodb-memory-server`):

```bash
cd backend
npm test
```

To verify the production frontend bundle:

```bash
cd frontend
npm run build
```

---

## Deployment Guide

### Backend (Render / Railway / Fly.io)
1. Deploy the `backend/` folder as a Node.js web service.
2. Build command: `npm install`
3. Start command: `npm start`
4. Set environment variables (`NODE_ENV=production`, `MONGODB_URI`, strong `JWT_SECRET`, `CLIENT_URL=https://your-frontend-domain.vercel.app`, `GEMINI_API_KEY`, `GEMINI_MODEL`).
5. Run `npm run seed` once (or via a one-off job) with `ADMIN_EMAIL` and `ADMIN_PASSWORD` configured to populate careers, questions, and your admin account.

### Frontend (Vercel / Netlify)
1. Deploy the `frontend/` folder as a Vite static site.
2. Build command: `npm run build`
3. Output directory: `dist`
4. Set `VITE_API_BASE_URL=https://your-backend-domain.onrender.com/api`.
5. Ensure SPA routing rewrites all unknown paths to `/index.html`.
