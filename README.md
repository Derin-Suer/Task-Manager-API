# Task Manifest — Task Manager API

A full-stack task management application with JWT authentication, a Dockerized REST API, and a React frontend — deployed live on Google Cloud Run and Firebase Hosting.

**Live app:** [taskmanager-501903.web.app](https://taskmanager-501903.web.app)
**Live API:** `https://task-manager-api-900477873956.us-central1.run.app/api`

---

## Overview

Task Manifest is a REST API for managing personal tasks, paired with a React frontend styled around a "dispatch ticket" visual identity — each task renders as a manifest ticket with a priority stamp (LOW / MEDIUM / HIGH). Users register, log in, and manage their own private task list, protected end-to-end by JWT authentication.

This project was built to demonstrate a complete engineering workflow: backend API design, containerization, cloud database integration, frontend development, and cloud deployment — from a local Docker environment to a publicly accessible, HTTPS-secured production deployment.

---

## Tech stack

| Layer | Technology |
|---|---|
| Backend | Node.js, Express |
| Database | MongoDB (Mongoose ODM), hosted on MongoDB Atlas |
| Auth | JSON Web Tokens (JWT), bcrypt password hashing |
| Frontend | React (Vite) |
| Local dev | Docker, Docker Compose |
| Cloud hosting (API) | Google Cloud Run |
| Cloud hosting (frontend) | Firebase Hosting |

---

## Features

- User registration and login with hashed passwords (bcrypt) and JWT-based sessions
- Full CRUD on tasks: create, read, update, delete
- Task priority levels (low / medium / high) with visual color-coded stamps
- Filterable task board (by priority) and toggle-to-complete
- Protected routes — task data is scoped per authenticated user
- Fully containerized local development environment via Docker Compose
- Live production deployment on Google Cloud infrastructure

---

## Architecture

```
┌─────────────────┐        HTTPS         ┌──────────────────────┐        ┌──────────────────┐
│  React (Vite)    │ ───────────────────▶ │  Express REST API    │ ─────▶ │  MongoDB Atlas   │
│  Firebase Hosting │ ◀─────────────────── │  Google Cloud Run     │ ◀───── │  (M0 free tier)  │
└─────────────────┘      JSON + JWT       └──────────────────────┘        └──────────────────┘
```

- The frontend never talks to MongoDB directly — all data access goes through the authenticated API.
- The API validates a JWT on every protected route and scopes all task queries to the requesting user's ID.

---

## API Reference

Base URL (local): `http://localhost:3000/api`
Base URL (production): `https://task-manager-api-900477873956.us-central1.run.app/api`

| Method | Route | Auth required | Description |
|---|---|---|---|
| POST | `/auth/register` | No | Create a new user account |
| POST | `/auth/login` | No | Authenticate and receive a JWT |
| GET | `/tasks` | Yes | Get all tasks for the authenticated user |
| POST | `/tasks` | Yes | Create a new task |
| PUT | `/tasks/:id` | Yes | Update an existing task |
| DELETE | `/tasks/:id` | Yes | Delete a task |

Protected routes require an `Authorization: Bearer <token>` header.

**Example — register:**
```bash
curl -X POST https://task-manager-api-900477873956.us-central1.run.app/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"you@example.com","password":"yourpassword"}'
```

---

## Running locally

### Prerequisites
- Docker Desktop
- Node.js 20+ (for running the client outside Docker)

### 1. Clone and configure
```bash
git clone <this-repo-url>
cd task-manager-api
```

Create a `.env` file in the project root:
```
MONGO_URI=mongodb://mongo:27017/taskmanager
JWT_SECRET=your-local-dev-secret
PORT=3000
```

### 2. Start the API + database
```bash
docker-compose up --build
```
This spins up three containers:
- `api` — the Express server (`localhost:3000`)
- `mongo` — MongoDB (`localhost:27017`)
- `mongo-express` — a visual DB browser (`localhost:8081`, login `admin` / `pass`)

### 3. Start the frontend
```bash
cd client
npm install
npm run dev
```
The app will be available at `http://localhost:5173`, pointed at your local API by default.

---

## Deployment

The production version of this app is deployed as follows:

1. **Database:** MongoDB Atlas (M0 free-tier cluster).
2. **API:** Deployed to Google Cloud Run directly from source:
   ```bash
   gcloud run deploy task-manager-api \
     --source . \
     --region us-central1 \
     --allow-unauthenticated \
     --set-env-vars MONGO_URI="<atlas-connection-string>",JWT_SECRET="<secret>"
   ```
3. **Frontend:** Built with Vite and deployed to Firebase Hosting:
   ```bash
   cd client
   npm run build
   firebase deploy --only hosting
   ```

CORS on the API is restricted to the production frontend origin.

---

## Security notes

This project implements core security practices — password hashing, JWT-based auth, HTTPS on all endpoints, and per-user data scoping. It's built as a learning and portfolio project rather than a hardened production system, and there are a few known gaps that would be addressed before handling real user data at scale:

- **No rate limiting** on auth endpoints (planned: `express-rate-limit`)
- **Limited input validation** beyond schema-level requirements (planned: `express-validator`)
- **No JWT revocation** — tokens remain valid until expiry (7 days) even after logout
- **Database network access** is currently open (`0.0.0.0/0`) at the Atlas network layer, relying on authentication rather than IP restriction

---

## Roadmap

- [ ] GitHub Actions CI/CD pipeline (test → build → deploy on merge to `main`)
- [ ] Rate limiting on authentication routes
- [ ] Request validation middleware
- [ ] Refresh token / logout revocation flow
- [ ] Kubernetes deployment variant for orchestration practice

---

## License

MIT