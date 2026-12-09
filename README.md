# It's me — MYDAY

**My Life. My Money. My Growth.**

A clean, private, local-first personal life journal application built with React, TypeScript, Vite, and Tailwind CSS.

## Features

- **Dashboard**: Daily welcome, date & day, motivational quote, live income/expenses/remaining balance, journal & improvement status, section navigation, and recent entries & lessons.
- **My Daily Journal**: Distraction-free diary supporting multiple entries per day, auto-save drafts, search, and date filtering.
- **Money Tracker**: Income and expense tracking (default Indian Rupees `₹`) with automatic daily and monthly balance calculations.
- **My Self Improvement**: 9 daily reflection prompts, written growth history, and side-by-side day comparison.
- **People & Their Words**: Private record of conversations, feelings, and lessons learned.
- **Things I Will Never Repeat & Things I Learned From People**: Life lessons with favourites and search.
- **Daily Reflection**: End-of-day check-in before sleep.
- **Calendar & History**: Browse any past date in one view.
- **My Reminders**: Personal dated goals and checklists.
- **Settings & Privacy**: Profile photo & name, light/dark themes, currency selection, SHA-256 PIN/password lock, JSON backup/restore, readable `.txt` export, and PWA Over-The-Air (OTA) app updates.

## Run Locally

```bash
npm install
npm run dev
```

## Build for Production

```bash
npm run build
```

## Live Deployment (GitHub Pages)

This repository includes `.github/workflows/deploy.yml` to automatically build and deploy to GitHub Pages whenever changes are pushed to `main`.

To enable GitHub Pages in your repository:
1. Open **Settings → Pages** in `Arya4569/It-s-me`.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. Your live app will be available at `https://arya4569.github.io/It-s-me/`.
