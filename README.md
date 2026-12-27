<img src="assets/project-header.svg" alt="Eco Banking Tracker — a full-stack educational prototype" width="100%" />

<div align="center">

# Eco Banking Tracker

**A full-stack educational eco-finance dashboard with simulated banking, environmental analytics and gamified sustainability feedback.**

[![CI](https://github.com/YgalaxyY/eco-banking-tracker/actions/workflows/checks.yml/badge.svg)](https://github.com/YgalaxyY/eco-banking-tracker/actions/workflows/checks.yml)
[![License](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-22%2B-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![pnpm](https://img.shields.io/badge/pnpm-11-F69220?logo=pnpm&logoColor=white)](https://pnpm.io/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

[Quick start](#quick-start) · [Demo walkthrough](#demo-walkthrough) · [Interface gallery](Preview/README.md) · [Known limitations](#known-limitations)

</div>

---

## Overview

Eco Banking Tracker is a portfolio prototype of a conscious banking product. It combines a responsive finance dashboard with illustrative carbon-footprint estimates, Green Points, achievements, eco-challenges, a reward marketplace and educational sustainability content.

The Express backend initializes SQLite, exposes persistence APIs and serves the React client. The demo entrance opens a local wallet without creating an API session. When an API token is already present, the wallet loads the default card from the same origin on entry and on refresh. The rest of the interface runs primarily on local demo state. The backend can optionally request category tips from Gemini and has a built-in set of tips for offline use.

> **Important:** this is not a banking product and does not process real payments. Balances, rewards, certificates, eco-scores and environmental calculations are demonstration data, not financial advice or verified environmental accounting.

## Feature highlights

| Area | What is demonstrated |
| --- | --- |
| Wallet and cards | Responsive balance dashboard, masked card details, budget and CO₂-limit widgets, transaction activity and a transaction simulator |
| Eco analytics | Category breakdowns, trend and projection charts, personal impact equivalents and tailored demonstration tips |
| Gamification | Green Points, level-up feedback, achievements, challenge proof submission, redeemable rewards and promo-code presentation |
| Eco content | Eco Pulse sections for news, brands, global impact and personal impact, plus an eco encyclopedia |
| Backend API | Express endpoints for authentication, cards, transactions, statistics, challenges, rewards, badges and generated tips |
| Local persistence | SQLite schema and data-access models with automatic database initialization for local demo accounts |
| Responsive UX | Desktop and mobile layouts captured across the complete interface gallery |

## Interface preview

<div align="center">
  <a href="Preview/desktop/03-wallet-overview.png"><img src="Preview/desktop/03-wallet-overview.png" width="820" alt="Desktop wallet overview" /></a>
  <br />
  <a href="Preview/mobile/03-wallet-overview.png"><img src="Preview/mobile/03-wallet-overview.png" width="190" alt="Mobile wallet overview" /></a>
  <a href="Preview/mobile/16-challenges.png"><img src="Preview/mobile/16-challenges.png" width="190" alt="Mobile eco challenges" /></a>
  <a href="Preview/mobile/18-store.png"><img src="Preview/mobile/18-store.png" width="190" alt="Mobile reward marketplace" /></a>
  <a href="Preview/mobile/20-analytics.png"><img src="Preview/mobile/20-analytics.png" width="190" alt="Mobile eco analytics" /></a>
</div>

The full numbered gallery contains **21 desktop captures** and **21 matching mobile captures**: [open the interface gallery](Preview/README.md). The gallery uses a fictional local account with a demo API session. A fresh session using the simulated login shows a different sample balance and card number.

## Demo walkthrough

A concise product demo takes about five minutes:

1. Start the project and open `http://127.0.0.1:3000`.
2. On the login screen, keep the prefilled fictional credentials and press **«Войти в онлайн-банк»**.
3. Show the wallet overview: card balance, monthly budget, CO₂ limit, eco-score and transaction activity.
4. Open the transaction simulator and demonstrate how a purchase changes the dashboard state. If an eco-positive action crosses a level threshold, use the level-up modal as the gamification moment and close it.
5. Open card details from the balance card to show the masked virtual card.
6. Move through **Эко-Импульс**, **Эко-Квесты**, **Маркет Наград** and **Эко-Аналитика** in the main navigation.
7. In **Эко-Квесты**, open a proof-submission modal; in **Маркет Наград**, open a discount reward to show the promo-code modal.
8. Finish in **Эко-Аналитика** with category spending, CO₂ trends and personalized local fallback tips.

Suggested narrative: the product helps a user connect everyday spending with understandable environmental feedback, then reinforces better habits through points, challenges and rewards.

## Quick start

### Requirements

- Node.js 22 LTS or newer
- pnpm 11
- A local development environment capable of building the native `better-sqlite3` module when no prebuilt binary is available

### Windows one-click setup

Double-click `start.bat` or run it from a terminal:

```bat
start.bat
```

The launcher checks Node.js, can offer Node.js LTS installation through `winget`, creates `.env` with a random `JWT_SECRET`, installs locked dependencies through `pnpm@11.25.0`, starts the development server and opens the local demo page.

### Manual setup

```sh
pnpm install --frozen-lockfile
cp .env.example .env
```

Set `JWT_SECRET` in `.env` to a random value of at least 32 characters. One way to generate a local value is:

```sh
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

Then start the development server:

```sh
pnpm dev
```

Open `http://127.0.0.1:3000`. Use fictional data only. A local SQLite database is created automatically under `database/` and is excluded from Git.

### Production-style local run

```sh
pnpm build
pnpm start
```

The production server binds to loopback and serves the built client from `dist/`.

## Configuration

| Variable | Required | Purpose |
| --- | --- | --- |
| `JWT_SECRET` | Yes | Signs local demo authentication tokens; use a random value of at least 32 characters |
| `GEMINI_API_KEY` | No | Enables Gemini-generated category tips; without it the server uses built-in local fallback tips |

Keep secrets in `.env` or the server environment. Do not commit keys or place them in frontend code. If Gemini is enabled, category and spend summaries are sent to Google's API, so use fictional demo data only.

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind CSS, Motion, Lucide icons, D3 |
| Backend | Node.js, Express, JSON Web Tokens, bcryptjs |
| Data | SQLite through better-sqlite3, SQL schema and typed model helpers |
| External integration | Optional Google Gemini API with built-in fallback tips |
| Tooling | pnpm, TypeScript compiler checks, esbuild server bundling, GitHub Actions |

## Project structure

```text
.
├── assets/                    # README artwork and visual identity
├── database/                  # SQLite schema and data-access models
├── Preview/                   # Canonical desktop/mobile screenshot gallery
│   ├── desktop/               # 21 desktop captures, 1440 × 1000
│   └── mobile/                # 21 mobile captures, 780 × 1688 PNG output
├── scripts/                   # Repository verification utilities
├── src/
│   ├── api/                   # Frontend API client
│   ├── components/            # Product screens, modals, charts and widgets
│   ├── utils/                 # Client-side utilities
│   ├── App.tsx                # Main application state and navigation
│   └── main.tsx               # React entry point
├── server.ts                  # Express API, development middleware and production serving
├── start.bat                  # Windows one-click setup launcher
├── .env.example               # Environment variable template
└── package.json               # Scripts and dependency metadata
```

## Verification

Run the same checks locally before publishing changes:

```sh
pnpm verify:repo
pnpm lint
pnpm build
```

- `pnpm verify:repo` checks required release files, README/Preview links, screenshot completeness and dimensions, ignore rules and accidentally tracked artifacts.
- `pnpm lint` performs the TypeScript no-emit check.
- `pnpm build` creates the client bundle and the production server bundle.

GitHub Actions runs repository verification, type checking and the production build for pushes and pull requests. These checks establish reproducibility, not production readiness.

## Project context

This is a personal educational project assembled with substantial AI assistance. It is intended as a portfolio demo for studying product structure, full-stack integration and interface presentation. Original Apache-2.0 source notices and dependency attribution are retained.

## Known limitations

- The visible sign-in flow is a polished demonstration entrance: it simulates the transition into the wallet and is not yet wired to the backend login form logic.
- Backend registration and authentication endpoints exist, but complete UI-driven registration/login integration remains future work.
- Carbon factors, rewards, eco-ranks, certificates and impact equivalents are illustrative demonstration logic.
- The prototype does not include comprehensive request validation, abuse controls, API integration tests, backup procedures or a production security review.
- SQLite is appropriate for the local demo but is not presented as a managed multi-user production data layer.
- The current client bundle is relatively large; route-level code splitting is a useful future optimization.

## Roadmap

1. Connect the login and registration forms end-to-end to the existing backend auth API.
2. Wire transaction, challenge, reward and analytics flows consistently to backend persistence.
3. Add API integration tests for auth, cards, transactions, challenges and rewards.
4. Add stronger request validation, rate limiting and security hardening before any public deployment.
5. Introduce route-level code splitting and bundle-size monitoring.
6. Document or automate repeatable screenshot regeneration as the interface evolves.

## License

Apache-2.0; see [LICENSE](LICENSE). Dependencies retain their own licenses.
