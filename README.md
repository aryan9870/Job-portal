# InsiderJobs — Full-Stack Job Portal

A production-style job board web application where **Applicants** can discover and apply for jobs, and **Recruiters** can post and manage openings — with **real-time chat** between both sides. Built with the modern JavaScript stack and a clean separation between client and server.

> Live Demo: https://job-portal-one-plum.vercel.app

---

## ✨ Overview

InsiderJobs is a role-based job marketplace. Users register as either an **Applicant** or a **Recruiter**, and the app tailors the experience to that role — applicants browse, apply, and track applications, while recruiters post jobs, manage visibility, and review applications. Once an application exists, either party can open a **per-job conversation** and message in real time via Socket.IO.

---

## 🔐 Authentication & Authorization

- **JWT-based** authentication stored in **HTTP-only cookies**
- **Role-based access control** (Applicant vs. Recruiter)
- Protected API endpoints guarded by middleware (`isLoggedIn`, `isApplicant`, `isRecruiter`)
- Secure cookie flags (`httpOnly`, `secure`, `sameSite`) for production
- Auth loading state on the client so protected routes wait until session check finishes

---

## 👤 Applicant Features

- Register & login with profile image upload
- Browse all available jobs with search by **title** and **location**
- View detailed job descriptions (rich text)
- Upload resume (stored on Cloudinary) with size validation
- Apply for jobs (one application per job)
- Track application status — **Pending / Accepted / Rejected**
- View applied jobs dashboard
- **Chat with the recruiter** for each applied job (create/open conversation, real-time messaging)

## 🧑‍💼 Recruiter Features

- Register & login as a recruiter
- Create job listings with a rich-text editor (Quill)
- Manage posted jobs (toggle visibility, view applicant count)
- View all applicants per job with their resumes
- **Accept / Reject** applications
- **Chat with applicants** from the applications view
- Role-gated dashboard routes

## 💬 Real-Time Chat

- One conversation per **job + recruiter + applicant** trio (created on first open, reused after)
- Message history loaded over REST; new messages delivered live with **Socket.IO**
- Clients join a room (`conversation_<id>`) and receive `receiveMessage` events
- Separate chat UIs for applicants (`ChatBoxApplicant`) and recruiters (`ChatBoxRecruiter`)

---

## 🛠 Tech Stack

### Frontend
- React 19
- Vite
- Tailwind CSS 4
- React Router DOM 7
- Context API (global state)
- Axios (HTTP client)
- Socket.IO Client (real-time chat)
- Quill (rich-text editor)
- Moment.js (date formatting)

### Backend
- Node.js
- Express 5
- PostgreSQL (via `pg`) — Supabase
- Socket.IO (WebSocket server on the same HTTP server)
- JWT (JSON Web Tokens)
- bcrypt (password hashing)
- Multer + Cloudinary (file uploads)
- cookie-parser

### DevOps
- Docker + Docker Compose (separate `client` / `server` images, root `docker-compose.yml`)

---

## 🏗 Architecture

- **MVC-style** backend: routes → controllers → models (raw SQL)
- HTTP API + Socket.IO sharing one Node `httpServer`
- Centralized error handling (`ErrorHandler`)
- Middleware-based authentication & authorization
- Component-based frontend with Context API for shared state (auth, chat window, selected peer)
- Protected, role-gated client routes

---

## 📂 Project Structure

```
Job-portal/
├── client/                     # React + Vite frontend
│   ├── Dockerfile              # Client dev container (Vite, --host)
│   ├── .dockerignore           # Excludes node_modules, .env
│   └── src/
│       ├── components/         # UI (Navbar, JobCard, ChatBoxApplicant, ChatBoxRecruiter, etc.)
│       ├── context/            # AppContext & AlertContext (global state + chat)
│       ├── pages/              # Home, ApplyJob, Applications, Dashboard, ManageJobs, etc.
│       ├── App.jsx             # Routing + auth loading gate
│       └── main.jsx            # Entry point
│
├── server/                     # Node + Express backend
│   ├── Dockerfile              # Server container (npm start)
│   ├── .dockerignore           # Excludes node_modules, .env
│   ├── config/                 # DB connection, Cloudinary, Socket.IO
│   ├── controllers/            # Business logic (users, jobs, applications, chat)
│   ├── middleware/             # Auth & Multer
│   ├── models/                 # SQL query layer
│   ├── routes/                 # API routes (incl. chatRoutes)
│   ├── utils/                  # Error handler, Cloudinary upload
│   └── server.js               # Express + HTTP server + Socket.IO entry
│
└── docker-compose.yml          # Orchestrates client + server
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- A PostgreSQL database (e.g., Supabase) with tables for users, jobs, applications, **conversations**, and **messages**
- A Cloudinary account (for image/resume uploads)
- Docker Desktop (includes Compose, only for the Docker setup)

### Option A: Run manually (without Docker)

#### 1. Backend

```bash
cd server
npm install
```

Create a `.env` file (see `.env.example`):

```env
PORT=3000
NODE_ENV=development
JWT_SECRET=your_jwt_secret
CLOUD_NAME=your_cloud_name
API_KEY=your_api_key
API_SECRET=your_api_secret
DATABASE_URL=your_postgresql_connection_string
```

```bash
npm run dev
```

#### 2. Frontend

```bash
cd client
npm install
```

Create a `.env` file:

```env
VITE_BACKEND_URL=http://localhost:3000
```

```bash
npm run dev
```

### Option B: Run with Docker (easiest)

Use this if you don't want to do `npm install` twice. One command runs both frontend + backend.

**Step 1: Install Docker**

Install Docker Desktop and keep it running.

**Step 2: Create your env files**

You need 2 files. Just copy from examples:

```bash
# server env
cp server/.env.example server/.env

# client env
cp client/.env.example client/.env
```

> Windows CMD doesn't support `cp` — use `copy` instead, or use Git Bash.

Then open file and replace placeholders with actual values (`DATABASE_URL`, `JWT_SECRET`, Cloudinary keys, etc.).

**Step 3: Start the app**

Run this from project root

```bash
docker compose up --build
```

That's it. Docker will:
1. Build server image and run it on port `3000`
2. Build client image and run it on port `5173`
3. Automatically load your `.env` files

**Step 4: Open in browser**

- Frontend: http://localhost:5173
- Backend: http://localhost:3000

**Step 5: Stop the app**

```bash
docker compose down
```

---

## 🔌 API Endpoints

| Method | Endpoint                           | Access     | Description                        |
| ------ | ---------------------------------- | ---------- | ---------------------------------- |
| POST   | `/api/users/register`              | Public     | Register (multipart image upload)  |
| POST   | `/api/users/login`                 | Public     | Login                              |
| GET    | `/api/users/logout`                | Logged in  | Logout & clear cookie              |
| GET    | `/api/users/is-auth`               | Logged in  | Check auth status                  |
| POST   | `/api/users/resume`                | Applicant  | Upload resume                      |
| GET    | `/api/jobs`                        | Public     | List all visible jobs              |
| POST   | `/api/jobs`                        | Recruiter  | Create a job                       |
| GET    | `/api/jobs/recruiter`              | Recruiter  | List own jobs + applicant count    |
| GET    | `/api/jobs/:jobId`                 | Public     | Get a single job                   |
| PATCH  | `/api/jobs/:jobId`                 | Recruiter  | Toggle job visibility              |
| GET    | `/api/applications`                | Applicant  | List own applications              |
| GET    | `/api/applications/recruiter`      | Recruiter  | List applications on own jobs      |
| POST   | `/api/applications/:jobId`         | Applicant  | Apply for a job                    |
| PATCH  | `/api/applications/:applicationId` | Recruiter  | Accept / reject an application     |
| POST   | `/api/chats`                       | Logged in  | Create or return existing conversation |
| GET    | `/api/chats/:conversationId/messages` | Logged in | Fetch message history           |
| POST   | `/api/chats/:conversationId/messages` | Logged in | Send a message (also emits Socket.IO event) |

### Socket.IO events

| Direction | Event              | Description                                      |
| --------- | ------------------ | ------------------------------------------------ |
| Client → Server | `joinConversation` | Join room `conversation_<id>` for live updates |
| Server → Client | `receiveMessage`   | Broadcast a newly saved message to the room    |

---

## 👨‍💻 Author

**Aryan Singh** — Full Stack Developer

- GitHub: https://github.com/aryan9870
- LinkedIn: https://www.linkedin.com/in/aryan-singh-949144313/

---

## 📄 License

This project is open source and available for educational use.
