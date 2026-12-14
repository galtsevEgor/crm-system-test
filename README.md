<div align="center">

# B2B CRM Dashboard (React + TypeScript)

**Frontend dashboard for tracking team task metrics, designer workload, weekly revenue/expense breakdowns and recent project activity**

![React 18](https://img.shields.io/badge/React-18-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=flat-square&logo=vite&logoColor=white)
![Redux Toolkit](https://img.shields.io/badge/Redux%20Toolkit-2.2-764ABC?style=flat-square&logo=redux&logoColor=white)
![Material UI](https://img.shields.io/badge/Material%20UI-5-007FFF?style=flat-square&logo=mui&logoColor=white)
![Recharts](https://img.shields.io/badge/Recharts-2.12-194C3F?style=flat-square)
![i18next](https://img.shields.io/badge/i18next-EN%20%2F%20RU-181715?style=flat-square)

</div>

<p align="center">
  <img src="assets/01-tasks-analytics.png" alt="Tasks analytics page with weekly revenue/expense bar chart and task status pie chart" width="100%" />
</p>

> **Sample API note:** `src/serveces/apiConst.ts` points to the external `sandbox.creos.me` test backend (no backend or offline fixtures ship in this repository, and the external sandbox is currently unreachable). All screenshots above were captured locally from the production Vite build using synthetic API fixtures matching `src/types.ts`.

---

## Interface Gallery

<table>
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

- **Weekly Financial & Status Analytics (`/tasks`):** Recharts stacked/grouped `BarChart` comparing weekly revenue, expenses and profit over a configurable lookback window, paired with a `TaskStatusPieChart` breakdown (`Done`, `In Progress`, `New`).
- **Team Overview & Activity Feed (`/`):** Sorts designer cards by median resolution time (`medianTime`) or completed task volume (`totalTasksCompleted`) and maps comment issue keys to project names.
- **Designer Workload Explorer (`/designers`):** Responsive table on desktop (`xs`/`md` card layout fallback) with status filtering (`All`, `Free`, `Busy`), sorting (`username`, `email`) and pagination.
- **Localization & Theme Switching:** Persistent EN/RU interface translation via `i18next` and light/dark palette tokens driven by Redux Toolkit state.
- **Lazy-Loaded Routing:** Split page bundles (`TasksPage`, `DesignersPage`, `CommentsList`) with React `Suspense`.

---

## Project Structure

| Path | Role |
| --- | --- |
| `src/pages/` | Route views: `MainPage`, `TasksPage` (`TaskStatusPieChart`), and `DesignersPage` |
| `src/store/slices/` | Redux Toolkit slices (`tasksSlice`, `designersSlice`, `mainPageSlice`, `commentsSlice`, `localeSlice`, `themeSlice`) |
| `src/components/header/` | Navigation bar (`Header.tsx`) with theme toggle, EN/RU switcher and ISO work week indicator |
| `src/locales/` | `i18next` setup (`i18n.ts`) and `en.json` / `ru.json` dictionaries |
| `src/serveces/apiConst.ts` | REST endpoints for projects, designers, issues and comments |
| `src/types.ts` | Shared TypeScript interfaces (`IDesigner`, `IDesignIssue`, `IProject`, `IComment`, `ITask`) |

---

## Local Run

Requires Node.js (v18+ / v20+):

```sh
npm ci
npm run dev
```

Build and lint verification:

```sh
npm run build
npm run lint
```

---

## Planned Improvements

- Bundle optional local mock fixtures for offline preview when the external `sandbox.creos.me` API is unavailable.
- Add unit tests for Redux metric reducers (median completion time and weekly financial aggregations) plus component tests for loading/error states.
