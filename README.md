# CRM Dashboard

A React and TypeScript dashboard for exploring tasks, designer workload and project activity. This repository is a frontend code sample.

## Features

- Overview with task-status charts and designer workload views.
- Separate task and designer pages with route-based lazy loading.
- Comment and activity components.
- English/Russian localization and theme state.
- Redux Toolkit slices with asynchronous API requests and loading/error state.

## Stack

React 18 · TypeScript · Vite · Redux Toolkit · Material UI · Recharts · Axios · i18next · React Router

## Run locally

```sh
npm ci
npm run dev
```

```sh
npm run build
npm run lint
```

API URLs are defined in `src/serveces/apiConst.ts`. The frontend uses the external `sandbox.creos.me` API; a backend and offline fixtures are not included. Data availability depends on that service.

## Code to explore

- Route-level pages for the overview, tasks and designers.
- Redux slices for tasks, comments, designers, theme and locale.
- Task-status visualizations, designer cards and reusable list components.

## Next improvements

Add deterministic API fixtures, component tests for loading/error/empty states, and an end-to-end dashboard scenario. Current documentation describes the repository contents; it does not assert production deployment or current availability of the external API.
