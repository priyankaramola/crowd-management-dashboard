# Crowd Management System: Dashboard

A responsive single-page dashboard for monitoring live crowd occupancy, footfall, dwell time and demographics, with real-time Socket.IO alerts. Built for the Kloudspot Frontend Software Engineer assessment.

**Live demo:** https://gleeful-praline-d65800.netlify.app

## Features

- **Login**: email/login ID and password (with show/hide toggle), inline error on failure, token kept in `sessionStorage`, protected routes, logout.
- **Overview**
  - Live Occupancy, Today's Footfall and Average Dwell Time, each compared with the previous day.
  - Overall Occupancy time-series chart with a LIVE marker that moves as events arrive.
  - Demographics donut and Male vs Female timeline.
  - Date picker to inspect any day, and a site selector populated from `GET /api/sites`.
- **Crowd Entries**: paginated visitor table (name, gender, entry, exit, dwell time).
- **Real-time alerts**: Socket.IO `alert` events feed a bell with unread indicator and a slide-in drawer (zone, action, severity); live occupancy events update the headline number and chart without polling.
- **Simulator control**: Start/Stop button for `GET /api/sim/start` and `/stop` (the data and live events come from the backend simulator).
- **Responsive and accessible**: works from phone to desktop; keyboard focus styles, labelled controls, `aria-live` regions, Esc closes the drawer, reduced-motion support.

## Tech

Plain HTML, CSS and JavaScript with no build step. Libraries load from cdnjs: [Chart.js 4.4.1](https://www.chartjs.org/) and [Socket.IO client 4.7.5](https://socket.io/).

## Run locally

```bash
python3 -m http.server 8000     # or: npx serve .
# open http://localhost:8000
```

Staging test accounts: `test@test.com` / `1234567890` and `dummy@example.com` / `1234567890`.
After logging in, click **Start simulation** so the backend generates data and live events.

> The browser calls the API directly, so the backend must allow your origin via CORS.

## Project structure

```
index.html          page shell and script loading order
css/styles.css      all styles (responsive, RTL-aware)
js/config.js        API base URL, endpoint paths, request-body builders
js/utils.js         helpers, icons, app state
js/api.js           fetch wrapper (auth header, error handling) and response normalisers
js/app-shell.js     routing, login view, sidebar/top-bar shell
js/realtime.js      Socket.IO connection, alerts drawer, live occupancy
js/charts.js        Chart.js helpers and plugins
js/dashboard.js     Overview page
js/entries.js       Crowd Entries page
js/demo.js          fake data for the optional demo button
js/main.js          entry point
```

## Configuration and assumptions

Everything that depends on the backend contract lives in `js/config.js`:

- Requests send `Authorization: Bearer <token>`. Analytics and entries calls send `fromUtc` / `toUtc` in epoch milliseconds plus the selected `siteId`.
- Today's numbers are compared with yesterday **up to the same time of day**, so the trend is like-for-like.
- Response parsing in `js/api.js` is deliberately tolerant of common field names and wrappers (`data`, `result`, and so on), and dwell values are read as minutes (very large values are treated as milliseconds).
- Socket events listened for are defined in `CFG.events`.
- Errors from the API are read from `errorMessage`, `message` or `error`.
- Tokens are held in `sessionStorage` and never logged.

## Demo data

The login screen has an **Explore with demo data** link that runs the UI on simulated data and simulated live events, for previewing without the API. To remove it, delete `js/demo.js`, the `#dm` button in `js/app-shell.js`, and the demo branches in `js/api.js` and `js/realtime.js`.

## Deploy

It is a static site: drag the folder onto Netlify, or import the repo in Vercel / GitHub Pages / Render (no build command, publish directory is the repo root).
