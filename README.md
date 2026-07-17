# Remindy

> A personal-finance & document-management app — track expenses, scan receipts, and get reminders — built as a NestJS API with a React Native mobile app and a React admin dashboard.

**Epitech MSc Pro — T-ESP (End-of-Studies group project).**

Remindy is a full three-tier system:

- **Backend** — a **NestJS** REST API (TypeORM + **PostgreSQL**) with JWT + MFA auth, Google OAuth, receipt OCR via **Gemini**, file storage on **Cloudflare R2**, and transactional email.
- **Mobile app** — a **React Native (Expo)** application.
- **Admin panel** — a **React (Vite)** administration dashboard.

---

## Table of contents

- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Quick start (Makefile)](#quick-start-makefile)
- [Backend setup](#backend-setup)
- [Mobile app setup](#mobile-app-setup)
- [Admin panel setup](#admin-panel-setup)
- [API documentation](#api-documentation)
- [Testing](#testing)
- [Notes](#notes)

---

## Tech stack

| Component        | Technologies |
|------------------|--------------|
| **Backend API**  | NestJS, TypeORM, PostgreSQL (Neon), JWT + MFA (Passport), BullMQ, Swagger |
| **Auth**         | Email/password, MFA, Google OAuth |
| **Integrations** | Gemini (receipt OCR / AI), Cloudflare R2 (file storage), Brevo/SendGrid (email) |
| **Mobile app**   | React Native, Expo |
| **Admin panel**  | React, Vite |
| **Quality**      | Jest, ESLint, Prettier, SonarQube, Husky, GitHub Actions (CI) |

---

## Project structure

```
.
├── backend/           # NestJS REST API (TypeORM + PostgreSQL) — port 3000
├── frontend_mobile/   # React Native / Expo mobile app
├── frontend_admin/    # React + Vite admin dashboard
├── scripts/           # setup helpers (env generation, etc.)
└── Makefile           # one-command dev workflow
```

---

## Prerequisites

- **Node.js 18+** and **npm**
- A **PostgreSQL** database (the team used [Neon](https://neon.tech); any Postgres works)
- **[ngrok](https://ngrok.com)** with a free static domain — required for Google OAuth and for testing on a physical phone
- **Android Studio** + emulator, **or** a physical Android device with USB/Wi-Fi debugging
- (Optional) accounts for the integrations you want to exercise: Google OAuth, Cloudflare R2, Gemini, Brevo/SendGrid

---

## Quick start (Makefile)

```bash
git clone https://github.com/tamen23/Remindy.git
cd Remindy

make setup         # detects your LAN IP and generates frontend_mobile/.env.local
make install       # install dependencies for all apps
make dev-backend   # start NestJS in watch mode (http://localhost:3000)
make dev-mobile    # start Expo
make dev-admin     # start the Vite admin dashboard
make migrate       # apply TypeORM migrations
make help          # list all targets
```

On Windows (PowerShell), the env setup can also be run directly:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/setup-env.ps1
```

Each app still needs its own environment file — see below.

---

## Backend setup

```bash
cd backend
npm install
```

Copy `.env.exemple` → `.env.develop` and fill in your values:

```env
# Database (Neon PostgreSQL)
NEON_DATABASE_URL_DEV=postgresql://user:password@host/database
NEON_DATABASE_URL_TEST=postgresql://user:password@host/test_database
NODE_ENV=development

# JWT + MFA
JWT_ACCESS_TOKEN_SECRET=your_access_secret
JWT_REFRESH_TOKEN_SECRET=your_refresh_secret
JWT_ACCESS_TOKEN_EXPIRATION=15m
JWT_REFRESH_TOKEN_EXPIRATION=30d
JWT_PASSWORD_RESET_SECRET=your_reset_secret
MFA_SECRET_KEY=your_mfa_secret

# Email (Brevo / SendGrid)
SENDGRID_API_KEY=your_email_provider_key
MAIL_FROM=noreply@yourdomain.com

# Cloudflare R2 (file storage)
R2_ACCOUNT_ID=your_account_id
R2_ACCESS_KEY_ID=your_access_key_id
R2_SECRET_ACCESS_KEY=your_secret_access_key
R2_BUCKET_NAME=your_bucket

# AI (receipt OCR)
GEMINI_API_KEY=your_gemini_key

# URLs — use your static ngrok domain
FRONTEND_URL=http://localhost:5173
BACKEND_URL=https://your-domain.ngrok-free.dev

# Google OAuth
GOOGLE_CLIENT_ID=xxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_google_secret
GOOGLE_MOBILE_CALLBACK_URL=https://your-domain.ngrok-free.dev/auth/oauth/google/mobile/callback
```

> ⚠️ **Never commit real secrets.** Copy the `.env.exemple` template and keep your `.env*` files out of version control.

Run and expose the backend:

```bash
npm run start:dev                                   # http://localhost:3000
ngrok http --domain=your-domain.ngrok-free.dev 3000 # required for OAuth + physical phone
```

Create a free static domain at [dashboard.ngrok.com/domains](https://dashboard.ngrok.com/domains) — it never changes, so you configure Google Cloud Console only once.

---

## Mobile app setup

```bash
cd frontend_mobile
npm install
```

Copy `.env.exemple` → `.env.local` (git-ignored):

```env
EXPO_PUBLIC_BACKEND_API_URL=https://your-domain.ngrok-free.dev
EXPO_PUBLIC_BACKEND_API_TIMEOUT=30000
EXPO_PUBLIC_ENV=local

# Google OAuth (from Google Cloud Console)
EXPO_PUBLIC_GOOGLE_CLIENT_ID=xxx.apps.googleusercontent.com
EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID=xxx.apps.googleusercontent.com
```

Start it:

```bash
npm start        # or: make dev-mobile
npm run android  # open Android emulator
npm run ios      # open iOS simulator
```

Scan the QR code with **Expo Go**.

---

## Admin panel setup

```bash
cd frontend_admin
npm install
npm run dev       # Vite dev server (default http://localhost:5173)
npm run build     # production build
npm run preview   # preview the production build
```

---

## API documentation

With the backend running, interactive **Swagger** documentation is available at:

```
http://localhost:3000/swagger/v1
```

---

## Testing

```bash
make test-backend   # backend unit + e2e (or: cd backend && npm test)
make test-mobile    # mobile tests (or: cd frontend_mobile && npm test)
```

---

## Notes

- Academic group project — **Epitech MSc Pro (T-ESP)**. Full commit history and every contributor is preserved in this repository.
- No live credentials are committed; provide your own via the `.env*` templates above.
- This `main` branch is the **finished** version of the project. Earlier development branches (`develop`, feature branches) are kept for history.
