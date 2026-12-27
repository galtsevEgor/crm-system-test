<div align="center">

# B2B CRM Dashboard (React + TypeScript)

**Frontend dashboard for tracking team task metrics, designer workload, weekly revenue/expense breakdowns and recent project activity**

[![CI](https://github.com/galtsevEgor/crm-system-test/actions/workflows/ci.yml/badge.svg?branch=master)](https://github.com/galtsevEgor/crm-system-test/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-194C3F?style=flat-square)](LICENSE)
![React 18](https://img.shields.io/badge/React-18-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=flat-square&logo=vite&logoColor=white)
![Redux Toolkit](https://img.shields.io/badge/Redux%20Toolkit-2.2-764ABC?style=flat-square&logo=redux&logoColor=white)
![Material UI](https://img.shields.io/badge/Material%20UI-5-007FFF?style=flat-square&logo=mui&logoColor=white)
![Recharts](https://img.shields.io/badge/Recharts-2.12-194C3F?style=flat-square)
![i18next](https://img.shields.io/badge/i18next-EN%20%2F%20RU-181715?style=flat-square)

</div>

**[Open the live dashboard demo](https://galtsevegor.github.io/galtsevEgor/assets/dashboard/index.html#/tasks)** · [Portfolio case](https://galtsevegor.github.io/galtsevEgor/?case=crm-dashboard&lang=en)

<p align="center">
  <img src="assets/04-project-skyline.png" alt="Interactive 3D project skyline on the Tasks analytics page with revenue/profit towers and synchronized filters" width="100%" />
</p>

> **Demo data & optional API mode:** The dashboard ships with built-in synthetic offline fixtures (`src/services/mockData.ts`) so the app renders immediately without an external backend. Set `VITE_API_BASE_URL` if you want to connect a live API endpoint; if the remote API is unreachable, requests gracefully fall back to the local demo dataset.

---

**Project skyline & standalone showcase.** Open `/#/tasks` and select a tower to filter the task list, KPIs and charts by project. Select it again to clear the project filter. Tower height represents revenue, illuminated windows show profit, and the other task filters update the entire skyline. A standalone showcase scene is also bundled at `public/showcase.html`.

## Interface Gallery

<table>
  <tr>
    <td colspan="2" valign="top">
      <a href="assets/01-tasks-analytics.png">
        <img src="assets/01-tasks-analytics.png" alt="Tasks analytics page with weekly revenue/expense bar chart and task status pie chart" width="100%" />
      </a>
      <p align="center"><sub><b>Tasks Analytics (<code>/tasks</code>)</b> - weekly revenue/expense bar chart, status breakdown pie chart and URL-synced filters.</sub></p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="assets/02-overview-feed.png">
        <img src="assets/02-overview-feed.png" alt="Overview feed with top designers sorted by median time and recent comments" width="100%" />
      </a>
      <p align="center"><sub><b>Overview (<code>/</code>)</b> - top designers sorted by median completion time or completed count alongside project comment feed.</sub></p>
    </td>
    <td width="50%" valign="top">
      <a href="assets/03-designers-table.png">
        <img src="assets/03-designers-table.png" alt="Designers workload table with status filters and sorting controls" width="100%" />
      </a>
      <p align="center"><sub><b>Designers Table (<code>/designers</code>)</b> - paginated designer workload view with Free/Busy status filtering and multi-field sorting.</sub></p>
    </td>
  </tr>
</table>

---

## Features

- **Task Analytics & Filtering (`/tasks`):** URL-synced filters (`weeks`, `status`, `project`, `designer`, `search`) with accessible controls and reset, KPI summary cards, empty state handling, and a synchronized Recharts weekly revenue/expense/profit `BarChart`, `TaskStatusPieChart` (`Done`, `In Progress`, `New`), and responsive filtered task list (table on desktop, cards on mobile).
- **Team Overview & Activity Feed (`/`):** Sorts designer cards by median resolution time (`medianTime`) or completed task volume (`totalTasksCompleted`) and maps comment issue keys to project names.
- **Designer Workload Explorer (`/designers`):** Responsive table on desktop (`xs`/`md` card layout fallback) with status filtering (`All`, `Free`, `Busy`), sorting (`username`, `email`) and pagination.
- **Localization & Theme Switching:** Persistent EN/RU interface translation via `i18next` and light/dark palette tokens driven by Redux Toolkit state.
- **Subdirectory-Safe Routing & Build:** Relative Vite `base: './'` output and `HashRouter` routing so the built `dist/` bundle can be served from any subdirectory without server-side rewrite rules.
- **Lazy-Loaded Routing:** Split page bundles (`TasksPage`, `DesignersPage`, `CommentsList`) with React `Suspense`.

---

## Project Structure

| Path | Role |
| --- | --- |
| `src/pages/` | Route views: `MainPage`, `TasksPage` (`TaskStatusPieChart`), and `DesignersPage` |
| `src/store/slices/` | Redux Toolkit slices (`tasksSlice`, `designersSlice`, `mainPageSlice`, `commentsSlice`, `localeSlice`, `themeSlice`) |
| `src/components/header/` | Navigation bar (`Header.tsx`) with theme toggle, EN/RU switcher and ISO work week indicator |
| `src/locales/` | `i18next` setup (`i18n.ts`) and `en.json` / `ru.json` dictionaries |
| `src/services/` | Data client (`api.ts`), endpoint configuration (`apiConst.ts`) and built-in synthetic fixtures (`mockData.ts`) |
| `src/utils/metrics.ts` | Pure metric helpers for median completion time, weekly financials and status aggregation |
| `src/utils/taskFilters.ts` | Pure task filtering, KPI summary calculation and URL query serialization/parsing |
| `src/types.ts` | Shared TypeScript interfaces (`IDesigner`, `IDesignIssue`, `IProject`, `IComment`, `ITask`) |

---

## Local Run

Requires Node.js (v18+ / v20+):

```sh
npm ci
npm run dev
```

Build, test and lint verification:

```sh
npm run lint
npm test
npm run build
```

---

## Verification & Quality

- Unit tests (`src/utils/metrics.test.ts`, `src/utils/taskFilters.test.ts`, and `src/store/slices/mainPageSlice.test.ts`) verify duration median calculations, weekly revenue/expense/profit aggregations, status counts, URL filter parsing/serialization, task filtering and Redux designer sorting reducers via Vitest.
- Automated GitHub Actions CI runs `npm run lint`, `npm test` and `npm run build` on every push and pull request.
