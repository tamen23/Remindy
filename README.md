# Remindy

> A personal-finance app that turns receipts and reminders into a clear view of your spending — with a NestJS API, a React Native mobile app, and a web admin panel.

**Epitech MSc Pro — T-ESP (End-of-Studies / group project).**

Remindy helps users track expenses and financial reminders. It is a full three-tier
system: a **NestJS** REST API backed by **PostgreSQL**, a **React Native (Expo)**
mobile application, and a **React (Vite)** administration interface.

---

## Table of contents

- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Quick start](#quick-start)
- [Backend setup](#backend-setup)
- [Mobile app setup](#mobile-app-setup)
- [Admin panel setup](#admin-panel-setup)
- [API documentation](#api-documentation)
- [Testing](#testing)
- [Team](#team)

---

## Tech stack

| Component        | Technologies |
|------------------|--------------|
| **Backend API**  | NestJS, TypeORM, PostgreSQL, JWT (Passport), BullMQ, Swagger, SendGrid (email) |
| **Mobile app**   | React Native, Expo |
| **Admin panel**  | React, Vite |
| **Tooling**      | Jest, ESLint, Prettier, GitHub Actions (CI) |

---

## Project structure

```
.
├── backend/           # NestJS REST API (TypeORM + PostgreSQL)
├── frontend_mobile/   # React Native / Expo mobile app
└── frontend_admin/    # React + Vite admin dashboard
```

---

## Prerequisites

- **Node.js 18+** and **npm**
- A **PostgreSQL** database (the team used [Neon](https://neon.tech), but any Postgres works)
- For mobile development: **Expo Go** on a physical device, or an Android/iOS emulator
- (Optional) A **SendGrid** account for transactional email

---

## Quick start

```bash
git clone https://github.com/tamen23/Remindy.git
cd Remindy

# Backend
cd backend && npm install && npm run start:dev
# → API on http://localhost:3000, Swagger docs on http://localhost:3000/api

# Mobile app (new terminal)
cd frontend_mobile && npm install && npm start
# → scan the QR code with Expo Go

# Admin panel (new terminal)
cd frontend_admin && npm install && npm run dev
```

Each app needs its own environment file — see the sections below.

---

## Backend setup

```bash
cd backend
npm install
```

Create a `.env.develop` file in `backend/`:

```env
# Database
NEON_DATABASE_URL_DEV=postgresql://user:password@host/database
NEON_DATABASE_URL_TEST=postgresql://user:password@host/test_database
NODE_ENV=development

# Server
BACKEND_PORT=3000

# JWT
JWT_ACCESS_TOKEN_SECRET=your_access_token_secret
JWT_REFRESH_TOKEN_SECRET=your_refresh_token_secret
JWT_ACCESS_TOKEN_EXPIRATION=15m
JWT_REFRESH_TOKEN_EXPIRATION=30d
JWT_PASSWORD_RESET_SECRET=your_password_reset_secret

# Email (SendGrid)
SENDGRID_API_KEY=your_sendgrid_api_key
MAIL_FROM=your_email@example.com

# Frontend URL (used in email links)
FRONTEND_URL=http://localhost:5173
```

> ⚠️ **Never commit real secrets.** Use your own SendGrid key and JWT secrets, and keep `.env*` files out of version control.

Run the database migrations, then start the API:

```bash
npm run migration:run
npm run start:dev        # watch mode
```

The API is served at `http://localhost:3000`.

---

## Mobile app setup

```bash
cd frontend_mobile
npm install
```

Create `.env.local` in `frontend_mobile/`:

```env
# For a physical phone, use your computer's LAN IP (not localhost).
#   Windows: ipconfig   |   macOS/Linux: ifconfig
EXPO_PUBLIC_BACKEND_API_URL=http://192.168.x.x:3000
EXPO_PUBLIC_BACKEND_API_TIMEOUT=30000
EXPO_PUBLIC_ENV=local
```

Start the app:

```bash
npm start                # local
npm run start:staging    # staging config
npm run start:prod       # production config
npm run android          # open Android emulator
npm run ios              # open iOS simulator
```

Scan the QR code with **Expo Go**.

> **Connecting a physical phone to the backend:** your phone and computer must be on the
> same Wi-Fi network, set `EXPO_PUBLIC_BACKEND_API_URL` to your computer's LAN IP, and
> allow inbound port `3000` through your firewall.

---

## Admin panel setup

```bash
cd frontend_admin
npm install
npm run dev              # Vite dev server (default http://localhost:5173)
npm run build            # production build
npm run preview          # preview the production build
```

---

## API documentation

With the backend running, interactive **Swagger** documentation is available at:

```
http://localhost:3000/api
```

---

## Testing

```bash
# Backend
cd backend
npm test                 # unit tests
npm run test:e2e         # end-to-end tests
npm run test:cov         # coverage

# Mobile
cd frontend_mobile
npm test
```

---

## Team

Remindy was built by a group of Epitech MSc Pro students. Full commit history and every
contributor is preserved in this repository.

---

## Notes

- Academic project — **Epitech MSc Pro (T-ESP)**.
- No live credentials are committed. Provide your own via the `.env*` files described above.
