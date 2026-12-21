

<h1 align="center">Solace</h1>

<p align="center">
  A calm, private place to talk things through, with AI-guided specialists.
</p>

<p align="center">
  <img alt="React" src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white">
  <img alt="Vite" src="https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white">
  <img alt="PHP" src="https://img.shields.io/badge/PHP-8.1%2B-777BB4?logo=php&logoColor=white">
  <img alt="MySQL" src="https://img.shields.io/badge/MySQL-InnoDB-4479A1?logo=mysql&logoColor=white">
  <img alt="Claude API" src="https://img.shields.io/badge/Claude-API-D97757">
</p>

<p align="center">
  <a href="https://www.ibrahimasiba.co.uk/solace/">Live demo</a> ·
  <a href="#screenshots">Screenshots</a> ·
  <a href="#getting-started">Getting started</a> ·
  <a href="#api-reference">API reference</a>
</p>

> **Solace offers AI Integration. It's therapy chat App, and it is not a substitute for professional or emergency care.**
> The specialists are AI personnels. Anyone in immediate danger should contact their local emergency number.

## What is Solace?

Solace is a full-stack web app where people create an account, choose a specialist, and chat about what is weighing on them. Each specialist is an AI personnel with a distinct approach (CBT-informed, solution-focused, grief and family-focused), defined by a system prompt stored in the database.

Conversations are saved, so a user can pick a chat back up, read an old transcript, or delete it permanently.

## Features

**For users**
- Register, sign in and stay signed in across page refreshes
- Choose from three specialists, each with their own style
- Start, resume and end chats; reopen finished chats as read-only transcripts
- Permanently delete completed sessions (their messages are deleted with them)

**Interface**
- Split-screen sign-in: a story-style quote slider with original SVG illustrations (autoplay, swipe, keyboard and tap-to-jump) beside the form
- Responsive from phone to desktop; specialist details open as a bottom sheet on mobile
- Transparent sticky navbar with a mobile menu, and a short footer
- Respects the reduced-motion setting

**Admin**
- Admins can see every session and delete any completed one

**Under the hood**
- Role-based permissions, checked on the server for every request
- Claude is called from the server only; the API key never reaches the browser
- Per-user hourly message cap and message-size limit to keep API costs predictable
- All timestamps are stored in UTC and shown in each visitor's local time

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite 5, React Router 6, plain CSS (no UI library) |
| Backend | PHP 8.1+ (PDO, cURL), JSON endpoints |
| Database | MySQL / MariaDB (InnoDB, foreign keys with cascading deletes) |
| AI | Anthropic Claude API, called from PHP |
| Local development | XAMPP (Apache + MySQL), Vite dev server with an `/api` proxy |
| Hosting | Any Apache host with PHP and MySQL, such as cPanel shared hosting |

## How it works

```mermaid
flowchart LR
    A["React app (Vite + React Router)"] -->|"JSON + Bearer token"| B["PHP API"]
    B --> C[("MySQL")]
    B -->|"API key stays server-side"| D["Claude API"]
```

When a user sends a message:

1. The React app posts it to `POST /api/chat.php` with the session id and the user's token.
2. PHP validates the token, checks that the session belongs to the user and is still active, and applies the hourly cap.
3. The message is saved, and the most recent messages are loaded as context.
4. PHP calls Claude with the specialist's system prompt (`counselors.system_prompt`).
5. The reply is saved and returned to the browser.

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) 18 or newer
- [XAMPP](https://www.apachefriends.org/) with PHP 8.1 or newer (developed on 8.2)
- An [Anthropic API key](https://console.anthropic.com/settings/keys)

### 1. Clone

```bash
git clone https://github.com/<your-username>/solace.git
cd solace
```

### 2. Backend

1. Copy `solace-backend/` into XAMPP's `htdocs/` folder, so the API is reachable at `http://localhost/solace-backend/api/`.
2. Start **Apache** and **MySQL** in the XAMPP control panel.
3. Open phpMyAdmin (`http://localhost/phpmyadmin`), choose **Import**, and import `solace-backend/sql/schema.sql`. It creates the `solace_db` database, the tables and the three specialists.
4. Create your local config:
   ```bash
   cp solace-backend/config/db.example.php solace-backend/config/db.php
   ```
   Open `db.php` and set your `ANTHROPIC_API_KEY`. The database defaults match XAMPP (`localhost`, `solace_db`, user `root`, empty password). `db.php` is git-ignored.
5. On Windows, if PHP cannot reach the Claude API (an SSL error), see [Troubleshooting](#troubleshooting).

### 3. Frontend

```bash
cd solace-frontend
npm install
npm run dev
```

Open `http://localhost:3000`. The dev server proxies `/api` to `http://localhost/solace-backend`, so the browser only ever talks to one origin.

| Script | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build locally |

### 4. Create your first admin

Register an account in the app, then promote it in phpMyAdmin (SQL tab):

```sql
UPDATE users SET role = 'admin' WHERE email = 'you@example.com';
```

Sign out and back in to see the Admin badge.

## Configuration

| Setting | Where | Purpose |
|---|---|---|
| `ANTHROPIC_API_KEY` | `solace-backend/config/db.php` | Anthropic API key, used only on the server |
| Database host, name, user, password | `solace-backend/config/db.php` | MySQL connection |
| `CLAUDE_MODEL` | `solace-backend/api/chat.php` | Model used for replies |
| `MAX_MESSAGES_PER_HOUR` | `solace-backend/api/chat.php` | Per-user hourly message cap (default 40) |
| `MAX_MESSAGE_BYTES` | `solace-backend/api/chat.php` | Longest accepted message (default 8000) |
| `HISTORY_LIMIT` | `solace-backend/api/chat.php` | Recent messages sent to Claude as context (default 30) |
| `base` | `solace-frontend/vite.config.js` | URL path the production build is served from (`/solace/` for production builds) |


### Routes

| Path | Access | Screen |
|---|---|---|
| `/login`, `/register` | Public | Slider and form |
| `/home` | Signed in | Specialists and session history |
| `/chat/:sessionId` | Signed in | Live chat, or a read-only transcript for ended sessions |

## API reference

Send the token as `Authorization: Bearer <token>`. Every endpoint returns JSON; errors look like `{ "error": "message" }`.

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/register.php` | Public | Create an account (bcrypt-hashed password) |
| POST | `/api/login.php` | Public | Check credentials, return a 7-day token and the user |
| POST | `/api/logout.php` | Token | Invalidate the current token |
| GET | `/api/me.php` | Token | Return the user for a saved token |
| GET | `/api/counselors.php` | Token | List specialists with their specialties |
| GET | `/api/sessions.php` | Token | List your sessions (admins: everyone's) |
| POST | `/api/sessions.php` | Token | Start a session with a specialist |
| PUT | `/api/sessions.php` | Token | End a session |
| DELETE | `/api/sessions.php` | Token | Delete a completed session and its messages |
| GET | `/api/messages.php?session_id=` | Token | Message history for a session |
| POST | `/api/chat.php` | Token | Send a message and receive the specialist's reply |

### Roles and permissions

| Permission | `user` | `admin` |
|---|:-:|:-:|
| `view_counselors`, `start_session`, `send_message`, `view_own_sessions` | ✓ | ✓ |
| `view_all_sessions` | | ✓ |
| `manage_users` (reserved, not used yet) | | ✓ |

The same list is mirrored in `solace-frontend/src/utils/permissions.js`, but that copy only shows or hides buttons. The server re-checks every request.

## Database

```mermaid
erDiagram
    users ||--o{ sessions : starts
    counselors ||--o{ sessions : hosts
    counselors ||--o{ counselor_specialties : has
    sessions ||--o{ messages : contains
    users ||--o{ auth_tokens : holds
```

| Table | Purpose |
|---|---|
| `users` | Accounts: name, email, bcrypt hash, role, status |
| `counselors` | Specialists: profile, colour, and the system prompt that defines their style |
| `counselor_specialties` | One row per specialty tag |
| `sessions` | A conversation between a user and a specialist (`active` or `completed`) |
| `messages` | Every message in a session (`user` or `assistant`) |
| `auth_tokens` | Random tokens with an expiry date |

Deleting a session removes its messages through `ON DELETE CASCADE`.

## Security notes

- Passwords are hashed with `password_hash()` (bcrypt); tokens are random, stored server-side and expire after 7 days.
- All queries use PDO prepared statements with emulation turned off.
- Every session endpoint checks ownership; admins are the only exception.
- Only completed sessions can be deleted, and only completed sessions open as read-only.
- The Claude API key exists only on the server. Keep real credentials out of Git: `config/db.php` is in `.gitignore`.
- In production, keep credentials in a file outside the web root and deny web access to `config/`.

Conversations are stored in your database and sent to Anthropic to generate replies. If you run Solace for the public, you are responsible for a privacy policy and for complying with the data-protection law that applies to your users (for example UK GDPR).

## Deployment

Solace runs on any Apache host with PHP and MySQL. For cPanel shared hosting, served from a folder such as `https://yourdomain.co.uk/solace`:

1. Run `npm run build`. The `base` option in `vite.config.js` must match the folder name.
2. Upload the **contents** of `dist/` to that folder, including the hidden `.htaccess`. It sends React routes to `index.html` and passes the `Authorization` header through to PHP, which many shared hosts otherwise strip.
3. Upload `api/` and `config/` into the same folder (so the API lives at `/solace/api`). Keep `config/.htaccess`.
4. Create a database and user in cPanel and import the schema **without** its `CREATE DATABASE` and `USE` lines, which shared hosting rejects.
5. Replace `config/db.php` with a version that reads credentials and the API key from a file outside the web root, and defines the same `$pdo` and `ANTHROPIC_API_KEY`.
6. Use PHP 8.1 or newer with `pdo_mysql`, `curl` and `openssl` enabled, and `display_errors` off.
7. Set a monthly spend limit on your Anthropic key. Registration is open, so this is your safety net.

## Roadmap

- Password reset and email verification
- Streaming replies
- Automated tests for the API and the main screens
- Detecting crisis language and showing local support resources

## Author

Built by Ibrahim Adelodun (www.linkedin.com/in/ibrahim-saliu-74431723b).
