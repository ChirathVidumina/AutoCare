# Auto Care

**Integrated Vehicle Service Centre Management System and Customer Portal**

Auto Care helps a vehicle service centre run its daily work: customers and vehicles, job cards, the service catalogue and packages, bookings and billing, inventory and staff. It also gives customers a portal to book services, buy packages, track repairs and pay invoices.

> **Project status:** the frontend runs on mock data while the Spring Boot backend is being built. Data you add in the UI is kept in memory only and is lost on refresh.

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4, React Router 7, Recharts, lucide-react |
| Backend (planned) | Java Spring Boot, Spring Security, Lombok |
| Database (planned) | PostgreSQL with Flyway migrations, HikariCP connection pool |
| Deployment (planned) | Docker |

---

## Getting started

**Requirements:** Node.js 20.19 or newer, and npm.

```bash
cd frontend
npm ci          # install exact dependency versions from package-lock.json
npm run dev     # start the dev server at http://localhost:5173
```

Optional: set the API base URL in `frontend/.env.local` (defaults to `/api`):

```bash
VITE_API_BASE_URL=http://localhost:8080/api
```

### Scripts (run inside `frontend/`)

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server with hot reload |
| `npm run build` | Type-check and build for production into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run the TypeScript compiler without building |

---

## Project structure

```
frontend/src
├── assets/          Images and other static files
├── components/      Reusable UI, grouped by module (layout, ui, operations, catalogue, …)
├── constants/       App-wide constants and route paths
├── context/         React context providers (authentication)
├── hooks/           Custom hooks
├── interceptors/    Request/response interceptors (headers, trace ID, error handling)
├── middleware/      Client-side access checks
├── mocks/           Temporary mock data until the backend is ready
├── pages/           One folder per page / section; folder names follow the URL
├── routes/          Route definitions
├── services/        API calls, one service per module
├── types/           Shared TypeScript types
└── utils/           Shared helpers (dates, formatting, validation)
```

The structure follows the team's mentor guidelines: API calls stay in `services/`, shared logic stays in `utils/`, and images live in `assets/`.

---

## Modules and owners

| Module | Scope | Owner |
|---|---|---|
| M1 | Authentication, live assistance, notifications | Abiman |
| M2 | Operations: customers, vehicles, job cards, dashboard | Naotunna |
| M3 | Service catalogue, packages, custom package builder | Vidumina |
| M4 | Bookings, billing, payments | Withana |
| M5 | Inventory, mechanics, staff, support, reports, settings | Dewmini |

---

## How we work

- **Branches:** `main` is the release branch and `develop` is the integration branch. Create work branches from `develop`:
  `feature/<module>-<short-name>`, `fix/<short-name>` or `chore/<short-name>`.
- **Pull requests:** open every PR against `develop`. CI must pass (type-check, lint, build), and at least one teammate must review before merging.
- **Commit messages:** use [Conventional Commits](https://www.conventionalcommits.org/), e.g. `feat(m2): add vehicle history`, `fix(m3): remove duplicate page headers`.
- **No secrets in git:** keep local settings in `.env.local` (git-ignored).
