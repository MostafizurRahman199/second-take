# Second Take

An editorial film review and discovery platform built as a three-part full-stack application: a **NestJS** REST API, a **React** Editorial CMS, and a **Next.js** client storefront.

---

## Live Deployments
- **Client Frontend (Next.js):** https://second-take-web.vercel.app
- **Editorial CMS (React + Vite):** https://second-take-cms.vercel.app
- **Backend API (NestJS):** https://second-take-tawny.vercel.app

---

## Tech Stack

### Backend (`Backend/`)
- **Framework:** NestJS 11 (TypeScript)
- **ORM & Database:** TypeORM + PostgreSQL (hosted on Supabase via Session Pooler)
- **Media Storage:** Multer (memory storage) + Cloudinary (`upload_stream`)
- **Authentication:** JWT (`@nestjs/jwt`) + `bcryptjs` password hashing + Role/Approval Guards
- **Validation:** `class-validator` & `class-transformer`

### Editorial CMS (`CMS/`)
- **Framework:** React 19 + Vite 6 + TypeScript
- **UI Primitives:** Radix UI / shadcn-style `<Dialog>`, `<Select>`, `<ConfirmDialog>`, searchable genre combobox, and interactive half-star rating picker
- **Charts & Analytics:** Recharts (`BarChart`, `AreaChart`, `PieChart`)
- **Typography & Icons:** Local `@fontsource/instrument-serif` & `@fontsource/geist`, Lucide React

### Client Frontend (`Frontend/`)
- **Framework:** Next.js 15 (App Router, SSR / dynamic rendering) + React 19 + TypeScript
- **UI & Carousel:** Radix UI / shadcn `<Select>` & `<Dialog>`, Embla Carousel (`embla-carousel-react` + `embla-carousel-autoplay`)
- **Typography & Icons:** Local `@fontsource/instrument-serif` & `@fontsource/geist`, Lucide React

---

## Features

### Client Storefront (`Frontend/`)
- **Editor's Pick Hero:** Featured film spotlight with star rating, metadata, synopsis, and direct review link.
- **CMS-Controlled Discovery Views:** Dynamically switches between **Auto-looping Reel (Slider)** (hover to pause, drag/swipe, arrows, dots), **3-Column Ticket-Stub Grid**, and **List View** based on the CMS setting.
- **Filtering, Sorting & Pagination:** Filter by **Genre** and **Release year**, sort by **Highest rated**, **Newest**, **Oldest**, or **Title (A–Z)**, with shimmer skeleton loaders and ellipsis pagination (`1 2 3 … N`).
- **Editorial Note Modal:** Wide `16:9` scrollable dialog for quick editorial notes on any film card.
- **Film Detail & Reviews Page (`/films/[slug]`):** Overall score summary, individual reviews with **Story**, **Performances**, and **Visuals** half-star breakdowns, toggleable **Show/Hide spoilers**, and context-aware **Back to Home / Back to films** navigation.
- **Responsive Design:** Tailored desktop and mobile layouts matching the Figma design system (`#F7F4ED` canvas, `#FFFCF6` surfaces, `#C9BEB0` borders, `#A33C32` / `#B03A2E` terracotta accents).

### Editorial CMS (`CMS/`)
- **Authentication & Admin Approval:** Sign in / Register flow where newly registered editor accounts stay `pending` until approved by an administrator.
- **Left Sidebar Navigation:** **Dashboard**, **Films**, **Reviews**, **Genres**, **Users** (admin-only), and **Activity Logs**.
- **Analytics Dashboard:** Summary KPIs, **Client Discover Layout** switcher (`Slider`, `Grid`, `List`) with loading state, **Films by Genre**, **Films by Release Year**, **Rating Distribution**, **Genre Share** donut chart, and recent activity feed.
- **Films, Reviews & Genres Management:**
  - Full CRUD for films with Multer + Cloudinary still image upload & preview, Editor's Pick toggle, and searchable genre dropdown (with quick inline genre creation).
  - Full CRUD for reviews with an interactive `0.5`–`5.0` half-star picker and optional spoiler section.
  - Search and pagination (`20` items per page) across all CMS tables, plus shadcn confirmation dialogs for deletions.
- **Activity Logs:** Audit trail recording who performed each action (`CREATE_FILM`, `UPDATE_FILM`, `SET_EDITORS_PICK`, `CREATE_REVIEW`, `CREATE_GENRE`, `UPDATE_LAYOUT`, `APPROVE_USER`, `LOGIN`, etc.).

### Backend API (`Backend/`)
- `GET/POST/PATCH/DELETE /api/films`, `GET /api/films/editors-pick`, `GET /api/films/:idOrSlug`
- `GET/POST/PATCH/DELETE /api/reviews` (automatically recalculates parent film `averageRating` and `reviewCount`)
- `GET/POST/DELETE /api/genres`
- `GET/PATCH /api/settings` (persists `discoverLayout`)
- `POST /api/upload/image` (Multer + Cloudinary upload)
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `GET /api/users`, `PATCH /api/users/:id/status`
- `GET /api/logs`

---

## Project Structure

```text
Second Take/
├── Backend/    # NestJS + TypeORM + Supabase PostgreSQL + Cloudinary API
├── CMS/        # React + Vite Editorial Admin Dashboard
└── Frontend/   # Next.js 15 Client Web Application
```

---

## Getting Started

### 1. Configure Environment Variables
- **Backend:** Copy `Backend/.env.example` to `Backend/.env` and set:
  - `DATABASE_URL` (Supabase PostgreSQL Session Pooler URL)
  - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- **CMS:** Optional `CMS/.env` with `VITE_API_URL=http://localhost:4000/api`
- **Frontend:** Optional `Frontend/.env.local` with `NEXT_PUBLIC_API_URL=http://localhost:4000/api`

### 2. Install Dependencies & Seed Database
```bash
# Backend
cd Backend && npm install && npm run seed

# CMS
cd ../CMS && npm install

# Frontend
cd ../Frontend && npm install
```

### 3. Run All Three Apps
```bash
# Terminal 1 — Backend API (http://localhost:4000/api)
cd Backend && npm run start:dev

# Terminal 2 — Editorial CMS (http://localhost:5173)
cd CMS && npm run dev

# Terminal 3 — Client Frontend (http://localhost:3000)
cd Frontend && npm run dev
```

### Default CMS Admin Credentials
- **Username:** `admin`
- **Password:** `admin`
