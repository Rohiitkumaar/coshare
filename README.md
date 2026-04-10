# CoShare

A fast, frictionless code-sharing platform for labs and classrooms.  
Write code → Share a link → Anyone can view. No account walls.

## Features

- **Username + 4-digit PIN login** — works across any PC in the lab
- **Monaco Editor** (VS Code in the browser) with syntax highlighting
- **12 languages** supported: JS, TS, Python, Java, C++, C, Go, Rust, HTML, CSS, SQL, Bash
- **Public sharing** — anyone with a link can view, no login needed
- **Owner-only delete** — only you can delete your own gists
- **Admin dashboard** at `/admin` — see all users, activity, gists

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
# Edit .env and set your DATABASE_URL and NEXT_PUBLIC_ADMIN_PIN
```

### 3. Run database migrations
```bash
npm run migrate:dev
# or for production:
npm run migrate:prod
```

### 4. Start the dev server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Admin Dashboard

Visit `/admin` and enter your `NEXT_PUBLIC_ADMIN_PIN` to see:
- Total users & gists
- Active users today
- Top contributors
- Full user table with last active time
- Full gists table

## How Login Works

1. User enters a **username** — we check if it exists
2. If new → they create a **4-digit PIN** and an account is made
3. If returning → they enter their PIN to sign in
4. Session is saved in `localStorage` — auto-restores on the same browser
5. On a **different PC** → just type username + PIN again, works instantly

## Project Structure

```
app/
  auth/AuthContext.tsx     ← Global auth state (localStorage)
  actions/
    user.ts                ← signup, signin, checkUsername, touchUser
    gist.ts                ← CRUD for gists
    admin.ts               ← admin stats, users, gists
  admin/page.tsx           ← Admin dashboard (PIN protected)
  coshares/page.tsx        ← All public gists
  coshare/[...gistId]/     ← View a single gist (no login needed)
components/
  LoginModal.tsx           ← 2-step login: username → PIN
  Hero.tsx                 ← Code editor (home page)
  ui/AppBar.tsx            ← Nav with username + logout
prisma/
  schema.prisma            ← User + Gist models
```
