# Workzen — Internship Management & Workforce Intelligence Platform

Workzen is a full-stack web platform built with React, Vite, Tailwind CSS v4, Node.js, Express, and PostgreSQL. It supports day-to-day internship operations (tasks, attendance, weekly reports, mentor feedback, and progress tracking) alongside two separate Mentor-only analytics modules: **Workforce Analytics** (live internship data) and **Employee Attrition Intelligence** (uploaded employee CSV/XLSX datasets).

---

## Key Features

### Authentication & Theme System
- JWT-based registration and login (`/login`, `/register`) supporting **Intern** and **Mentor** roles.
- Automatic Bearer token attachment and `401` expired/invalid session handling in `frontend/src/services/authService.js` (clears session storage and redirects to `/login` while preserving UI theme preferences).
- Light and Dark themes (`ThemeContext`) persisted in `localStorage` with pre-render initialization in `frontend/index.html`.
- Responsive collapsible sidebar, sticky top navbar, reusable UI primitives (`frontend/src/components/ui/`), and `react-hot-toast` notifications.

### Core Internship Workspace
- **Role-Based Dashboards (`/dashboard`)**: KPI cards, charts (`recharts`), and activity summaries tailored to **Intern** and **Mentor** accounts.
- **Tasks (`/tasks`)**: Create, assign (`Mentor`), update status/priority, search/filter, inspect details, and delete tasks.
- **Attendance (`/attendance`)**: Log status (`Present`, `Absent`, `Half Day`, `Leave`) with optional check-in/check-out times, filter records, and review attendance rates.
- **Weekly Reports (`/reports`)**: Submit, edit, view, filter, and delete weekly progress reports.
- **Feedback (`/feedback`)**: Mentors submit, edit, and delete rated feedback for interns; interns view mentor evaluations and average ratings.
- **Progress (`/progress`)**: Real-time internship progress overview for interns and per-intern selector for mentors.
- **Profile (`/profile`)**: View and edit account and internship/mentor profile fields.

### Mentor-Only Intelligence Modules
- **Workforce Analytics (`/workforce-analytics`)**: Read-only aggregation over Workzen internship PostgreSQL tables (`tasks`, `attendance`, `reports`, `feedbacks`, `users`) with `internId`, `from`, and `to` filters.
- **Employee Attrition Intelligence (`/employee-attrition`)**: Secure CSV and Excel (`.xlsx`) upload, header normalization, content/ZIP safety validation, data quality & duplicate reporting, descriptive attrition charts, record preview (15 rows max per dataset response), and cascading dataset deletion.

---

## Workforce Analytics vs. Employee Attrition

| Aspect | Workforce Analytics (`/workforce-analytics`) | Employee Attrition (`/employee-attrition`) |
| --- | --- | --- |
| **Data Source** | Live Workzen internship database (`users`, `tasks`, `attendance`, `reports`, `feedbacks`) | Mentor-uploaded employee CSV/XLSX datasets (`attrition_datasets`, `attrition_records`) |
| **Endpoint(s)** | `GET /api/analytics/workforce` | `POST /api/attrition/upload`, `GET /api/attrition/datasets`, `GET /api/attrition/datasets/:id`, `DELETE /api/attrition/datasets/:id` |
| **Access Scope** | Mentor role only (read-only across interns) | Mentor role only (strictly scoped per uploader via `uploaded_by = req.user.id`) |
| **Isolation** | Never reads employee attrition tables | Completely isolated from internship records; never mixed with intern metrics |

---

## Technology Stack

### Frontend (`frontend/`)
- **Framework & Build**: React 19 (`^19.2.6`), Vite 8 (`^8.0.12`), `@vitejs/plugin-react` (`^6.0.1`)
- **Styling**: Tailwind CSS v4 (`^4.3.1`), `@tailwindcss/vite` (`^4.3.1`)
- **Routing & State**: `react-router-dom` (`^7.18.0`), React Context (`AppContext`, `ThemeContext`)
- **HTTP, Forms & Validation**: `axios`, `formik`, `yup`
- **Charts, Icons & Notifications**: `recharts`, `react-icons`, `react-hot-toast`

### Backend (`backend/`)
- **Runtime & Web**: Node.js, Express (`^5.2.1`), `cors` (`^2.8.6`), `dotenv` (`^17.4.2`)
- **Database**: PostgreSQL via `pg` (`^8.22.0`)
- **Authentication**: `jsonwebtoken` (`^9.0.3`), `bcryptjs` (`^3.0.3`)
- **Dataset Ingestion**: `multer` (`^2.5.0`), `csv-parse` (`^7.0.3`), `read-excel-file` (`^9.3.28`)
- **Dev Tooling**: `nodemon` (`^3.1.14`)

---

## Project Structure

```text
Internship-Management-System/
├── backend/
│   ├── config/          # PostgreSQL connection pool (db.js)
│   ├── controllers/     # Route handlers (auth, dashboard, tasks, attendance, reports, feedback, progress, analytics, attrition, profile, users)
│   ├── middleware/      # JWT authMiddleware & attritionUploadMiddleware
│   ├── migrations/      # 001_create_attrition_tables.sql
│   ├── routes/          # Express route definitions
│   ├── utils/           # attritionParser.js (CSV & XLSX security + validation)
│   ├── .env.example     # Environment variable template
│   └── server.js        # Express application entry point
├── frontend/
│   ├── src/
│   │   ├── components/  # Sidebar, Navbar, ui primitives, analytics charts, attrition upload/analytics, task/report/attendance components
│   │   ├── context/     # AppContext, ThemeContext
│   │   ├── layouts/     # DashboardLayout
│   │   ├── pages/       # Login, Register, Dashboard, Tasks, Attendance, Reports, Feedback, Progress, Profile, WorkforceAnalytics, EmployeeAttrition
│   │   ├── routes/      # AppRoutes & ProtectedRoute
│   │   ├── services/    # authService.js (centralized apiClient + endpoints)
│   │   └── styles/      # global.css (Tailwind v4 + Light/Dark CSS variables)
│   └── index.html       # Font & initial theme script
└── ims_backup.sql       # PostgreSQL schema & baseline database backup
```

---

## Setup & Installation

### 1. Prerequisites
- Node.js (v18+ or v20+/v22 LTS recommended)
- PostgreSQL (v14+ recommended)

### 2. PostgreSQL Database Setup

1. Create a PostgreSQL database (for example, `ims_db`):
   ```sql
   CREATE DATABASE ims_db;
   ```
2. Restore the base internship schema from `ims_backup.sql`:
   ```bash
   psql -U <your_db_user> -d <your_db_name> -f ims_backup.sql
   ```
3. Run the Employee Attrition Intelligence migration (`backend/migrations/001_create_attrition_tables.sql`):
   ```bash
   psql -U <your_db_user> -d <your_db_name> -f backend/migrations/001_create_attrition_tables.sql
   ```
   This creates `attrition_datasets` and `attrition_records` with foreign keys (`ON DELETE CASCADE`), constraints, and indexes without modifying any existing internship tables.

### 3. Environment Variables

Create `backend/.env` based on `backend/.env.example`. Do **not** commit `.env` or real secrets.

**Backend (`backend/.env`):**
- `PORT` — HTTP port for the Express server (default `5000`)
- `DB_USER` — PostgreSQL username
- `DB_HOST` — PostgreSQL host (e.g., `localhost`)
- `DB_NAME` — PostgreSQL database name
- `DB_PASSWORD` — PostgreSQL password
- `DB_PORT` — PostgreSQL port (default `5432`)
- `JWT_SECRET` — Secret key used to sign and verify JWT tokens

**Frontend (`frontend/.env`, optional):**
- `VITE_API_URL` — Backend API base URL (defaults to `http://localhost:5000/api` in `frontend/src/services/authService.js`)

### 4. Install Dependencies & Run

#### Backend
```bash
cd backend
npm install
npm run dev     # Development with nodemon
# or
npm start       # Run node server.js
```

#### Frontend
```bash
cd frontend
npm install
npm run dev     # Vite dev server (typically http://localhost:5173)
```

#### Frontend Lint & Production Build
```bash
cd frontend
npm run lint
npm run build
```

---

## Roles & Access Control

Workzen defines two roles: **`Intern`** and **`Mentor`** (there is no `Admin` role).

| Feature / Route | Intern | Mentor |
| --- | --- | --- |
| `/dashboard`, `/profile`, `/progress` | Own summary & data | Overview across interns & selector |
| `/tasks` | View assigned tasks & update progress | Create, assign, edit, and delete tasks |
| `/attendance` | View & log own attendance | View interns' attendance, log, and delete records |
| `/reports` | Create, view, edit, and delete own reports | View weekly reports submitted by interns |
| `/feedback` | View feedback received | Submit, edit, view, and delete feedback for interns |
| `/workforce-analytics` | Blocked (`ProtectedRoute` + HTTP `403`) | Full read-only internship analytics |
| `/employee-attrition` | Blocked (`ProtectedRoute` + HTTP `403`) | Upload, analyze, and delete own datasets |

---

## Employee Attrition Dataset Requirements

Uploaded files in **Employee Attrition Intelligence (`/employee-attrition`)** are processed in memory (`multer.memoryStorage()`), validated before database insertion, and stored transactionally in PostgreSQL (`attrition_datasets` + `attrition_records`).

- **Supported Formats**: `.csv` and `.xlsx` (OOXML Excel). Legacy `.xls` is not supported.
- **Limits**:
  - Maximum file size: **5 MB** (`5,242,880` bytes)
  - Maximum data rows: **10,000** rows per upload
  - XLSX archive safety caps in `backend/utils/attritionParser.js`: max **200** ZIP entries, **25 MB** total uncompressed bytes, and **20 MB** single XML entry size; formulas starting with `=`, `+`, `@`, or non-numeric `-` are rejected.
- **Required Columns** (headers are normalized case-insensitively with punctuation/spaces stripped):
  - `Attrition` — allowed values: `Yes`/`No` (case-insensitive), `True`/`False`, `1`/`0`, or `Y`/`N` (normalized to `'Yes'` / `'No'`).
  - `Department` (alias: `Dept`) — non-empty string.
- **Supported Optional Columns**:
  - Employee Reference: `EmployeeNumber`, `EmployeeID`, `EmpID`, `EmpNumber`
  - Job Role: `JobRole`, `Role`, `Designation`, `Position`
  - Age: `Age` (integer `14`–`100`)
  - Years at Company / Tenure: `YearsAtCompany`, `TotalWorkingYears`, `Experience`, `Tenure`, `YearsExperience` (non-negative numeric)
  - Job Satisfaction: `JobSatisfaction`, `Satisfaction` (numeric `1`–`5`)
  - Work-Life Balance: `WorkLifeBalance`, `WLB` (numeric `1`–`5`)
  - Monthly Income: `MonthlyIncome`, `Income`, `Salary` (non-negative numeric)
  - OverTime: `OverTime` (`Yes`/`No`, `True`/`False`, `1`/`0`, `Y`/`N`)
- **Ambiguous Header & Duplicate Rules**:
  - Uploads containing multiple columns resolving to the same canonical field (for example, both `Department` and `Dept`) are rejected.
  - Duplicate Employee IDs and identical rows are preserved, counted (extra occurrences + affected row numbers), warned about in the UI, and disclosed as included in descriptive analytics calculations.

---

## Known Limitations

1. **Authentication Session Storage**: JWT tokens are stored in `localStorage` under `token`; existing registration and login flows intentionally contain no email verification, OAuth, or forgot-password recovery endpoints.
2. **Backend `npm audit` DevDependency Notice**: `nodemon` (`^3.1.14`) retains 2 moderate advisories via `minimatch@10.2.6`; resolving them via `npm audit fix --force` would force a breaking `nodemon` downgrade (`nodemon@3.1.11`), whereas production runtime dependencies (`npm audit --omit=dev`) have 0 reported advisories.
3. **Descriptive Analytics Only**: Employee Attrition Intelligence provides descriptive validation and visualizations only; machine learning attrition prediction is not implemented.
