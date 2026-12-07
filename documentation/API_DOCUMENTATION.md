# INKBLOG REST API Documentation

Base URL: `http://localhost:5000/api`

All protected routes accept `Authorization: Bearer <jwt_token>` header or the `inkblog_token` HTTP-only cookie.

---

## Health

- **`GET /health`** — Returns API health status and timestamp.

## Authentication (`/api/auth`)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Public | Register a new `USER` account (`name`, `username`, `email`, `password`) |
| `POST` | `/auth/login` | Public | Authenticate via email or username (`identifier`, `password`, `rememberMe`) |
| `POST` | `/auth/logout` | Public | Clear authentication cookie |
| `POST` | `/auth/forgot-password` | Public | Non-enumerating password reset request |
| `GET` | `/auth/me` | Protected | Get authenticated user and profile |

## Blog Posts (`/api/posts`)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/posts` | Public | List published posts (`search`, `category`, `tag`, `author`, `dateRange`, `sort`, `featured`, `page`, `limit`) |
| `GET` | `/posts/:slug` | Optional | Get full article by slug (or ID for owner/admin drafts) + related posts |
| `POST` | `/posts` | Protected | Create draft or published article (`authorId` derived from JWT) |
| `PUT` | `/posts/:id` | Owner/Admin | Update article fields, category, tags, or status |
| `DELETE` | `/posts/:id` | Owner/Admin | Permanently delete article |
| `PATCH` | `/posts/:id/publish` | Owner/Admin | Transition article to `PUBLISHED` |
| `PATCH` | `/posts/:id/archive` | Owner/Admin | Transition article to `ARCHIVED` |

## Comments (`/api/posts/:id/comments` & `/api/comments`)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/posts/:id/comments` | Optional | List chronological comments with nested replies and like counts |
| `POST` | `/posts/:id/comments` | Protected | Add top-level comment or reply (`content`, optional `parentId`) |
| `PUT` | `/comments/:id` | Owner/Admin | Edit comment content |
| `DELETE` | `/comments/:id` | Owner/Admin | Delete comment (cascades replies) |
| `POST` | `/comments/:id/like` | Protected | Toggle like on a comment |

## Categories & Tags

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/categories` | Public | List all categories with published post counts |
| `POST` | `/categories` | Admin | Create category |
| `PUT` | `/categories/:id` | Admin | Update category |
| `DELETE` | `/categories/:id` | Admin | Delete empty category |
| `GET` | `/tags` | Public | List all tags with post counts |
| `POST` | `/tags` | Protected | Create or retrieve tag |

## Users & Personal Dashboard

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/users/:username` | Public | Get author profile, bio, stats, and published posts |
| `PUT` | `/users/profile` | Protected | Update name, bio, avatar, website, and location |
| `PUT` | `/users/password` | Protected | Verify current password and update password |
| `GET` | `/users/my-posts` | Protected | List authenticated user's posts (filterable by `status`) |
| `GET` | `/dashboard/stats` | Protected | Personal KPIs (published, drafts, views, comments received, recent activity) |
| `GET` | `/dashboard/my-articles` | Protected | List user's articles with status & search filtering |
| `GET` | `/dashboard/my-comments` | Protected | Comments received on user's posts and comments authored |

## Admin Console (`/api/admin`)

All endpoints require `role === 'ADMIN'`.

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/admin/dashboard` | System totals, recent users, and chart datasets |
| `GET` | `/admin/users` | Paginated user directory with search/role/status filters |
| `PATCH` | `/admin/users/:id` | Update user `role` or `isActive` status |
| `GET` | `/admin/posts` | List all posts across all statuses |
| `GET` | `/admin/comments` | Search and moderate all comments |

## Uploads (`/api/uploads`)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/uploads/image?folder=articles\|avatars` | Protected | Upload image (`multipart/form-data` field `image`, JPG/PNG/WEBP/GIF, max 5MB) |
