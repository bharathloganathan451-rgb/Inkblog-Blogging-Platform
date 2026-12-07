# INKBLOG Database Setup & Schema Guide

INKBLOG uses **PostgreSQL 17** managed via **Prisma ORM**.

## 1. Entity Relationship Overview

| Model | Purpose | Key Relationships |
| --- | --- | --- |
| `User` | Core authentication & account status (`USER` / `ADMIN`) | 1:1 `UserProfile`, 1:N `BlogPost`, 1:N `Comment`, 1:N `CommentLike` |
| `UserProfile` | Public author biography, avatar, website, and location | Belongs to `User` (`onDelete: Cascade`) |
| `Category` | Editorial topics (8+ seeded categories) | 1:N `BlogPost` (`onDelete: Restrict`) |
| `BlogPost` | Articles with `DRAFT`, `PUBLISHED`, `ARCHIVED` statuses | Belongs to `User` & `Category`; 1:N `Comment`, M:N `Tag` via `BlogPostTag` |
| `Tag` | Flexible article tags | M:N `BlogPost` via `BlogPostTag` |
| `BlogPostTag` | Join table linking articles and tags | Composite PK `(blogPostId, tagId)` |
| `Comment` | Reader comments with optional `parentId` nested replies | Belongs to `User`, `BlogPost`, optional self-relation `Comment` |
| `CommentLike` | User likes on comments | Composite PK `(userId, commentId)` |

## 2. Enums

- **`UserRole`**: `USER`, `ADMIN`
- **`BlogStatus`**: `DRAFT`, `PUBLISHED`, `ARCHIVED`

## 3. PostgreSQL Setup

Create a PostgreSQL database named `inkblog`:

```sql
CREATE DATABASE inkblog;
```

Configure `backend/.env`:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/inkblog?schema=public"
```

## 4. Migrations & Seeding

```bash
cd backend
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed
```

The seed script (`backend/prisma/seed.js`) populates:
- 1 administrator account + 5 author accounts (`bcryptjs` hashed passwords)
- 8 editorial categories
- 16 tags
- 22 articles (20 `PUBLISHED`, 2 `DRAFT`)
- Threaded sample comments and comment likes
