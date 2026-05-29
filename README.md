# XasPrint — 3D Printing Platform

A high-performance, OLED-friendly dark-theme 3D printing platform built for the Ukrainian market. It provides a role-based dashboard, gamification, marketplace, order tracking, VIP chat, and admin control.

## Key Technologies

- **Framework**: TanStack Start (React 19 + Vite)
- **Styling**: Tailwind CSS v4, custom OLED-black design system
- **Authentication**: Netlify Identity (`@netlify/identity`)
- **Database**: Netlify Database (Postgres) via Drizzle ORM (beta)
- **Routing**: TanStack Router (file-based)
- **Icons**: Lucide React

## Features

- **Role-based dashboards**: Client, VIP, Master (3D worker), Courier, Admin
- **Gamification**: XP + coins system, rank progression, daily login streaks
- **Quests**: Flower Constructor quest + 3 other achievement quests
- **Marketplace**: Pre-printed models catalog with category filters
- **Order tracking**: Full status pipeline with visual progress tracker
- **VIP Chat**: Real-time-style private chat for VIP members
- **Admin panel**: User management, role assignment, order stats

## Running Locally

```bash
npm install
netlify dev
```

> Note: Netlify Identity authentication requires a real Netlify deployment. Use `netlify dev` for local development but auth will only work after deploying to Netlify.

## Environment Variables

None required — the Netlify Database connection is configured automatically by the platform.

## Special Access

- **VIP activation code**: `xaski2014`
- **Admin email**: `admin@xaski.com` (set admin role via Netlify Identity dashboard)
