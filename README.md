# Birthday Surprise — Personalized Celebration Website & Admin Dashboard

A warm, responsive, interactive **Birthday Surprise** full-stack web application built for celebrating one special person, complete with a **private Admin Dashboard** (`/admin`) and a clean REST API ready for a **future Android APK**.

> **Privacy Note:** Only `/admin` is password-protected. Anyone who has your public website link can view the public birthday celebration page unless you add an extra passcode lock later.

---

## Project Structure

```text
happy-brthday/
├── backend/                 # Node.js + Express + SQLite REST API
│   ├── scripts/
│   │   └── create-admin.js  # Secure CLI to create/update the first admin account
│   ├── src/
│   │   ├── config/env.js
│   │   ├── db/              # Database abstraction + migrations + default content seed
│   │   ├── middleware/      # Auth, CSRF, Multer uploads, centralized error handler
│   │   ├── routes/          # Public & Admin REST routes
│   │   ├── services/        # Business logic & pluggable storage service
│   │   └── utils/           # Magic-byte file validation & Zod schemas
│   ├── data/                # SQLite database file (created automatically)
│   ├── uploads/             # Locally uploaded photos & audio (created automatically)
│   └── .env.example
├── frontend/                # React + Vite + Tailwind CSS + Framer Motion
│   ├── src/
│   │   ├── components/      # Welcome, Hero, Countdown, Gallery, Letter, Cake, Surprise, Music
│   │   ├── components/admin/# Login & Admin management tabs
│   │   ├── lib/             # API client, timezone countdown, theme system
│   │   └── pages/           # PublicBirthdayPage & AdminPage
│   └── .env.example
├── docs/
│   └── API.md               # Complete REST API documentation
└── README.md
```

---

## 1. Software You Need on Windows

Install these free tools before starting:

1. **Node.js (LTS or v22+ / v24+ / v26+)** — Download from [https://nodejs.org](https://nodejs.org).  
   *(Note: This project uses Node.js's built-in `node:sqlite`, so you do NOT need Python or Visual Studio C++ Build Tools.)*
2. **Git** (optional, for version control / deploying) — [https://git-scm.com](https://git-scm.com)
3. **VS Code** (recommended code editor) — [https://code.visualstudio.com](https://code.visualstudio.com)

Verify Node is installed by opening PowerShell or Command Prompt:
```cmd
node --version
npm.cmd --version
```
*(Tip: If Windows PowerShell blocks `npm` with an execution policy error, always run `npm.cmd` instead of `npm`, or use Command Prompt `cmd.exe`.)*

---

## 2. Install Project Dependencies

Open two terminals (or run sequentially):

### Backend dependencies
```cmd
cd backend
npm.cmd install
```

### Frontend dependencies
```cmd
cd frontend
npm.cmd install
```

---

## 3. Configure the `.env` File

1. Go into `backend/` and copy `.env.example` to `.env`:
   ```cmd
   cd backend
   copy .env.example .env
   ```
2. Open `backend/.env` and generate a strong random `SESSION_SECRET`:
   ```cmd
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```
   Paste that output into `SESSION_SECRET=...` inside `backend/.env`.
3. *(Optional)* For local development, `frontend/` does **not** need a `.env` file because Vite automatically forwards `/api` and `/uploads` requests to `http://localhost:4000`. When deploying to production, copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_BASE_URL=https://your-backend-url.com`.

---

## 4. Create the First Admin Account

For security, **no default admin password is stored in the code**. Create your admin login from the terminal:

```cmd
cd backend
npm.cmd run create-admin
```

It will ask you for:
- **Username** (at least 2 characters)
- **Password** (at least 8 characters — hashed with `bcrypt` before saving into SQLite)

If you ever forget your password, run `npm.cmd run create-admin` again with the same username to reset it.

---

## 5. Start Frontend and Backend Locally

You need **two terminals running at the same time**:

**Terminal 1 — Backend API (`http://localhost:4000`):**
```cmd
cd backend
npm.cmd run dev
```

**Terminal 2 — Frontend Website (`http://localhost:5173`):**
```cmd
cd frontend
npm.cmd run dev
```

---

## 6 & 7. URLs to Open

- **Public Birthday Website:** [http://localhost:5173/](http://localhost:5173/)
- **Private Admin Dashboard:** [http://localhost:5173/admin](http://localhost:5173/admin)
- **Backend Health Check:** [http://localhost:4000/api/health](http://localhost:4000/api/health)

---

## 8 & 9. How to Add/Delete Photos & Update Messages

1. Open [http://localhost:5173/admin](http://localhost:5173/admin) and sign in with the account you created in Step 4.
2. **Update Name, Date, Timezone & Greeting:** Go to **Birthday Details**, edit the fields, upload an optional profile photo, and click **Save Birthday Details**.
3. **Add, Edit, Reorder or Delete Photos:** Go to **Gallery Manager**, choose an image (JPG, PNG, WebP, GIF up to 5 MB), enter a title/description/date, and click **Upload Photo**. Use the Up/Down arrows to reorder or click **Edit** / **Delete**.
4. **Edit Personal Letter & Final Surprise:** Go to **Letter & Surprise**, update the letter text or surprise message/photo, and click **Save**.
5. **Change Colours, Theme & Visible Sections:** Go to **Theme Settings** to pick a pastel preset or custom colours and toggle individual sections on/off (including Mini-Games, Scratch Card, and Wishes Wall).
6. **Games, Scratch Card, Wishes & Security:** Go to **Games, Wishes & Security** to customize the Scratch Card Gift Voucher, add/remove Birthday Quiz questions, approve/hide/delete Wishes Wall messages, or change your admin password.
7. **Optional Music:** Go to **Music Settings** to upload a royalty-free or permitted audio file (MP3, WAV, OGG, M4A up to 15 MB). Music never autoplays — visitors must tap Play.
8. Click **Preview Public Site** in the top bar (and refresh if already open) to see your live changes!

---

## 10. Where Database & Uploaded Files Are Stored

- **SQLite Database:** `backend/data/birthday.sqlite`
- **Uploaded Photos & Audio:**
  - `backend/uploads/photos/` (gallery images)
  - `backend/uploads/profile/` (hero profile image)
  - `backend/uploads/surprise/` (surprise image)
  - `backend/uploads/music/` (optional audio file)

---

## 11. How to Back Up and Restore Data

> **Important Cloud Warning:** On some free cloud hosting platforms (such as Render's free web service tier or ephemeral containers), local disk files in `uploads/` and `data/` are wiped whenever the server restarts or redeploys! See **Section 16** before deploying to production.

### Local Backup (Windows)
1. Stop the backend server (`Ctrl + C`) so SQLite finishes writing cleanly.
2. Copy both folders to a safe backup drive / Google Drive / ZIP archive:
   - `backend/data/`
   - `backend/uploads/`

### Local Restore
1. Stop the backend server.
2. Paste your backed-up `data/` and `uploads/` folders back inside `backend/`.
3. Start the backend again with `npm.cmd run dev`.

---

## 12. Connecting a Future Android App / APK

You have two ways to build your Android app later using this same backend (see [docs/API.md](./docs/API.md) for full request/response examples):

### Option A vs Option B (Simple Hinglish Explanation)

- **Option A — Native Android App (Java + Retrofit/OkHttp):**  
  Isme aap Android Studio mein Java use karke native screens banate ho. App internet se `GET /api/public/birthday` call karke JSON data (name, message, countdown date, photo URLs) laata hai aur native RecyclerView / Glide se dikhata hai.  
  - *Fayda:* Smooth native feel, offline caching easy, Play Store polish.
  - *Mehnat:* Thoda zyada code likhna padta hai (activities, adapters, Retrofit models).

- **Option B — WebView Android App:**  
  Isme Android app ke andar ek `WebView` component hota hai jo seedha aapki live website URL (e.g. `https://birthday.yourdomain.com`) ko app ke andar open kar deta hai.  
  - *Fayda:* Bahut jaldi banta hai, aur aapki saari animations (cake, envelope, confetti) automatically same chalti hain.
  - *Limit:* Purely website par depend karta hai; bina internet ke blank dikhega jab tak cache na lagao.

### Public vs Admin Requests in Android
- **Public Birthday App (Gift APK):** Sirf `GET /api/public/birthday`, `GET /api/public/photos`, `GET /api/public/surprise`, `GET /api/public/theme`, aur `/uploads/...` media URLs call karega. **Public APK mein kabhi bhi admin username, password, ya admin token mat daalna!**
- **Admin App (optional future feature):** Agar aap khud ke liye ek alag Admin APK banana chahte ho, toh `POST /api/admin/login` mein `"clientType": "mobile"` bhej kar `token` milega, jise `Authorization: Bearer <token>` header mein bhejna hoga.

### Where to Add Backend URL & Why `localhost` Won't Work on Another Phone
- Future Java Android app mein aap ek constant file (jaise `ApiConfig.java`) mein `BASE_URL = "https://your-live-backend.onrender.com/"` daloge (ya WebView mein `webView.loadUrl("https://your-live-frontend.vercel.app")`).
- **`http://localhost:4000` doosre phone par kaam kyun nahi karega?** Kyunki phone ke liye `localhost` ka matlab *phone khud* hota hai, aapka PC nahi! Same Wi-Fi par PC ka local IP (`http://192.168.x.x:4000`) sirf ghar ke Wi-Fi par kaam karega, bahar mobile data par nahi.
- **Public HTTPS Backend kyun zaroori hai?** Taaki birthday person kahin se bhi (mobile data ya kisi bhi Wi-Fi se) APK ya website khole toh data aur photos securely load ho sakein (Android 9+ default mein `http://` clear-text block karta hai, isliye **HTTPS** zaroori hai).

---

## 13 & 14. Backend Hosting & Why Static Hosting Cannot Run It

- **Why static-only hosting (GitHub Pages, basic Netlify static, Cloudflare Pages static) CANNOT run the backend:** Static hosts only serve pre-built HTML/CSS/JS files. They cannot keep a Node.js Express server running, cannot accept `POST` photo uploads, and cannot read/write your SQLite database.
- **What hosting you need for the backend:** A **Node.js server host** such as **Render**, **Railway**, **Fly.io**, **DigitalOcean App Platform**, or a **VPS** (Ubuntu).
- You can host the **Frontend (`frontend/dist`)** on Vercel / Netlify / Cloudflare Pages, and host the **Backend (`backend/`)** on Render / Railway / Fly.io / VPS.

---

## 15. How to Deploy Full Site on Render (Recommended Single-Service Method)

This repository includes a ready-to-use `render.yaml` Blueprint so you can deploy **both Frontend + Backend on one Render Web Service** (same HTTPS domain = zero CORS or cookie issues!):

1. Push your project to a GitHub repository (`.gitignore` already excludes `.env`, `data/`, and `uploads/`).
2. On [https://render.com](https://render.com), click **New + → Web Service** (or **New + → Blueprint** to use `render.yaml` automatically).
3. If configuring manually:
   - **Runtime:** `Node`
   - **Build Command:** `cd frontend && npm install --include=dev && npm run build && cd ../backend && npm install --omit=dev`
   - **Start Command:** `cd backend && npm start`
   - **Environment Variables:**
     - `NODE_ENV` = `production`
     - `NODE_VERSION` = `22.14.0`
     - `SERVE_FRONTEND` = `true`
     - `COOKIE_SECURE` = `true`
     - `SESSION_SECRET` = *(click Generate or paste a 48+ char random hex string)*
     - `ADMIN_INIT_USERNAME` = *(your chosen admin username)*
     - `ADMIN_INIT_PASSWORD` = *(your chosen strong password, min 8 chars)*
4. Deploy! Open `https://your-service.onrender.com/` for the birthday website and `https://your-service.onrender.com/admin` for the admin dashboard.
5. **Important for Production Storage:** On Render's Free tier, local disk (`data/` and `uploads/`) resets when the service restarts or sleeps. For permanent photos/MP3s, attach a **Render Persistent Disk** at `/var/data` (set `DB_PATH=/var/data/birthday.sqlite` and `UPLOADS_DIR=/var/data/uploads`) or upgrade storage to PostgreSQL + Cloudinary/S3 (see Section 16).

---

## 16. Changes Needed for Persistent Storage in Production

For reliable production hosting where photos and messages are **never lost** on restarts:
1. **Database:** Replace `backend/src/db/database.js` SQLite adapter with **PostgreSQL** (`pg` package) using a managed PostgreSQL database (Supabase, Neon, Render Postgres, Railway Postgres). Because all queries are isolated behind `db.query / db.get / db.run / db.transaction`, swapping is clean and localized.
2. **File Uploads:** Replace `backend/src/services/storageService.js` `LocalStorageService` with **Cloudflare R2**, **AWS S3**, or **Cloudinary** so uploaded photos and audio live permanently outside the container filesystem.
   *(Alternative if using a single VPS or Render Paid Disk: mount a Persistent Disk at `/var/data` and point `DB_PATH=/var/data/birthday.sqlite` and `UPLOADS_DIR=/var/data/uploads`.)*

---

## 17. Troubleshooting Common Errors

- **`npm.ps1 cannot be loaded because running scripts is disabled` (Windows PowerShell):**  
  Use `npm.cmd` instead of `npm` (e.g. `npm.cmd run dev`), or run commands in Windows Command Prompt (`cmd.exe`).
- **`No admin account created yet` on `/admin`:**  
  Run `cd backend && npm.cmd run create-admin` in your terminal to create your username and password.
- **`Origin is not allowed by CORS policy`:**  
  Make sure `CORS_ORIGINS` in `backend/.env` includes your exact frontend URL (for example `http://localhost:5173` locally or `https://your-site.vercel.app` in production, without a trailing slash).
- **Port `4000` or `5173` already in use:**  
  Change `PORT` in `backend/.env` (and update `frontend/vite.config.js` proxy target if changed locally).
- **Images or audio fail to upload:**  
  Check file type and size limits: Images must be valid JPG, PNG, WebP, or GIF (max **5 MB**). Audio must be valid MP3, WAV, OGG, or M4A (max **15 MB**).
