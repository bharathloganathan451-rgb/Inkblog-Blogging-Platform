# INKBLOG — Full-Stack Editorial Blogging Platform with Comments

**Tagline:** *Share Ideas. Tell Stories. Inspire Minds.*

Built as a Full Stack Development Internship project at **THIRANEX**, INKBLOG is a production-quality, multi-user editorial publishing platform powered by React, Redux Toolkit, Tailwind CSS, Node.js, Express, Prisma ORM, and PostgreSQL.

---

## 1. Project Overview

INKBLOG enables writers, engineers, designers, and curious readers to register accounts, publish rich long-form articles, manage drafts, engage in threaded comment discussions, customize author profiles, and oversee platform health through a dedicated role-protected Admin Dashboard.

## 2. Key Features

- **Public Editorial Website:** Curated homepage featuring Hero, Featured Stories, Trending Articles, Popular Categories, and Latest Published Stories.
- **Explore, Search & Discovery:** Search by title or content, filter by category and publication window, sort by newest/oldest/popularity, and paginate cleanly.
- **Rich Article Reading Experience:** Cover imagery, author attribution, reading time, view counter, social sharing (X, LinkedIn, copy-link), tags, sanitized prose rendering, and related articles.
- **Interactive Commenting System:** Authenticated commenting, chronological ordering, nested replies, comment likes, inline author edits, owner/admin deletion, and dynamic comment counters.
- **Rich Text Studio (Tiptap):** Bold, italic, underline, H1–H3 headings, bullet/numbered lists, blockquotes, code blocks, links, inline image uploads, cover upload, tag chips, live word/reading-time counters, draft saving, and article preview.
- **User Profiles & Writer Dashboard:** Public author pages (`/profile/:username`), avatar upload, biography/location/website editing, password change, personal KPI stats, and article/draft/comment management.
- **Admin Dashboard & Governance:** Recharts analytics (category distribution, status mix, top article views), user role & activation management, blog moderation, comment moderation, and category CRUD.
- **Security Hardening:** `bcryptjs` password hashing, JWT authentication, Helmet headers, CORS, Express rate limiting, Zod validation, `sanitize-html` + `DOMPurify` XSS defense, strict server-side ownership checks, and validated Multer image uploads.

## 3. Technology Stack

- **Frontend:** React 18, Vite, JavaScript, Tailwind CSS (`@tailwindcss/typography`), React Router DOM, Redux Toolkit, Axios, Tiptap, Recharts, Lucide React, React Hot Toast, DOMPurify.
- **Backend:** Node.js, Express.js, JavaScript (ESM), JWT, bcryptjs, Zod, Helmet, CORS, Express Rate Limit, Multer, sanitize-html.
- **Database:** PostgreSQL 17, Prisma ORM.
- **Testing:** Vitest, Supertest.

## 4. Visual Showcase & Screenshots

To capture screenshots for your portfolio or presentation, start the application locally and capture:
- Homepage editorial hero & featured stories (`/`)
- Explore search & category filtering (`/explore`)
- Article details & threaded comment discussion (`/article/:slug`)
- Rich text studio (`/write`) & Writer Dashboard (`/dashboard`)
- Admin Analytics Console with Recharts (`/admin`)

## 5. Application Architecture

```
React (Vite + Tailwind + Redux Toolkit)
        │  Axios (JWT Bearer / Cookie)
        ▼
Express.js REST API (Helmet + CORS + Rate Limiter + Zod + Auth Middleware)
        │  Prisma Client
        ▼
PostgreSQL 17 Database (8 Relational Models)
```

- **Backend** follows a clean `routes → validators → middleware → controllers → services → prisma` architecture.
- **Frontend** uses Redux Toolkit for session state, Axios interceptors for token injection, and route-level lazy loading (`React.lazy`).

## 6. Folder Structure

```text
inkblog/
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   ├── schema.prisma
│   │   └── seed.js
│   ├── src/
│   │   ├── config/        # env, prisma singleton, multer upload config
│   │   ├── controllers/   # auth, post, comment, category, tag, user, dashboard, admin, upload
│   │   ├── middleware/    # JWT auth, requireAdmin, Zod validate, rateLimiter, errorHandler
│   │   ├── routes/        # RESTful route modules
│   │   ├── services/      # auth, post, comment business logic
│   │   ├── utils/         # ApiError, asyncHandler, readingTime, sanitize, slugify
│   │   ├── validators/    # Zod schemas
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   │   └── api.test.js
│   ├── uploads/
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/    # blog, comments, common, editor, layout
│   │   ├── features/      # authSlice
│   │   ├── hooks/         # useAuth
│   │   ├── layouts/       # MainLayout
│   │   ├── pages/         # Home, Explore, Categories, About, BlogDetails, Login, Register, Create, Edit, Profile, Dashboard, Admin
│   │   ├── services/      # api, blogService
│   │   ├── store/         # Redux store
│   │   ├── utils/         # formatters & unit tests
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
├── documentation/
│   ├── API_DOCUMENTATION.md
│   └── DATABASE_SETUP.md
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## 7. Database Schema

See [documentation/DATABASE_SETUP.md](documentation/DATABASE_SETUP.md) for the complete schema guide covering `User`, `UserProfile`, `Category`, `BlogPost`, `Tag`, `BlogPostTag`, `Comment`, and `CommentLike`.

## 8. Installation Instructions

```bash
git clone <your-repo-url>
cd inkblog
npm run install:all
```

## 9. PostgreSQL Configuration

Ensure PostgreSQL 15+ is running locally and create the `inkblog` database:

```sql
CREATE DATABASE inkblog;
```

## 10. Environment Variables

Copy `.env.example` files before starting:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

`backend/.env`:
```env
PORT=5000
NODE_ENV=development
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/inkblog?schema=public"
JWT_SECRET="replace-with-a-strong-64-char-random-secret"
JWT_EXPIRES_IN="7d"
CLIENT_URL="http://localhost:5173"
UPLOAD_DIR="uploads"
MAX_FILE_SIZE_MB=5
```

`frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

## 11. Prisma Migration Commands

```bash
cd backend
npx prisma generate
npx prisma migrate dev --name init
```

## 12. Database Seed Commands

```bash
cd backend
npx prisma db seed
```

## 13. Frontend Startup Commands

```bash
npm run dev:frontend
# Runs Vite dev server at http://localhost:5173
```

## 14. Backend Startup Commands

```bash
npm run dev:backend
# Runs Express API server at http://localhost:5000
```

## 15. API Documentation

Full endpoint reference is maintained in [documentation/API_DOCUMENTATION.md](documentation/API_DOCUMENTATION.md).

## 16. Sample Development Credentials

The seeded database includes ready-to-test accounts (for local development only):

| Role | Email | Username | Password |
| --- | --- | --- | --- |
| **Admin** | `admin@inkblog.dev` | `admin` | `Admin@123456` |
| **Author** | `arjun@inkblog.dev` | `arjun_mehta` | `User@123456` |
| **Author** | `meera@inkblog.dev` | `meera_nair` | `User@123456` |
| **Author** | `kabir@inkblog.dev` | `kabir_sharma` | `User@123456` |
| **Author** | `ananya@inkblog.dev` | `ananya_rao` | `User@123456` |
| **Author** | `rohan@inkblog.dev` | `rohan_verma` | `User@123456` |

## 17. Testing Instructions

Run automated backend API integration tests (Vitest + Supertest against PostgreSQL):

```bash
npm run test:backend
```

Run frontend utility unit tests and production build check:

```bash
npm run test:frontend
npm run build:frontend
```

## 18. Deployment Instructions

1. Provision a managed PostgreSQL database (e.g., Neon, Supabase, Render, or Cloud SQL) and set `DATABASE_URL` in production environment variables.
2. Deploy `backend/` to Render, Railway, or Fly.io with build command `npm install && npx prisma generate && npx prisma migrate deploy` and start command `npm start`.
3. Set `NODE_ENV=production`, a strong 64+ character `JWT_SECRET`, and `CLIENT_URL` to your frontend domain.
4. Deploy `frontend/` (`npm run build`, output `dist/`) to Vercel, Netlify, or Cloudflare Pages with `VITE_API_URL` pointing to your live backend `/api` URL.
5. For persistent cloud media storage in production, swap Multer's disk storage in `backend/src/config/upload.js` with an S3/GCS/Cloudinary adapter.
