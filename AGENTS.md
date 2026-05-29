# XasPrint — Agent Architecture Guide

## Project Overview

A full-stack 3D printing platform built with TanStack Start on Netlify. Features a dark OLED-optimized UI with Ukrainian language. Supports multiple user roles with dedicated dashboards.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | TanStack Start |
| Frontend | React 19, TanStack Router v1 |
| Build | Vite 7 |
| Styling | Tailwind CSS 4 |
| Auth | Netlify Identity (`@netlify/identity`) |
| Database | Netlify Database (Postgres) + Drizzle ORM beta |
| Icons | Lucide React |
| Deployment | Netlify |

## Directory Structure

```
src/
  routes/
    __root.tsx          # Root layout with IdentityProvider + CallbackHandler
    index.tsx           # Landing + login/signup page
    dashboard.tsx       # Main dashboard shell with sidebar nav
  components/
    CallbackHandler.tsx # Handles OAuth/email confirmation URL hashes
    dashboard/
      ClientDashboard   # Default role view with VIP activation + order creation
      VipDashboard      # VIP perks and status display
      MasterDashboard   # Worker view with order status advancement
      CourierDashboard  # Delivery management view
      AdminDashboard    # Full user/order management
      OrdersSection     # Order list with visual pipeline tracker
      MarketplaceSection # Pre-printed models catalog + creation (master/admin)
      QuestsSection     # Achievement quests with claim rewards
      VipChatSection    # Private VIP-only chat with auto-refresh
  lib/
    auth.ts             # getServerUser server function
    identity-context.tsx # React context for client-side auth state
    profile.ts          # User profile CRUD + daily login bonus logic
    orders.ts           # Order CRUD + XP award on creation
    marketplace.ts      # Marketplace item CRUD
    chat.ts             # VIP chat message CRUD
    quests.ts           # Quest initialization + reward claiming
  middleware/
    identity.ts         # Auth middleware helpers
db/
  schema.ts             # Drizzle schema definitions
  index.ts              # Drizzle client
netlify/
  functions/
    identity-signup.ts  # Sets default 'client' role on signup
  database/
    migrations/         # Auto-generated SQL — never edit manually
```

## Key Conventions

- **Server functions** use `createServerFn` from `@tanstack/react-start` for all DB operations
- **Roles**: `client` | `vip` | `master` | `courier` | `admin`
- **Profile creation** is lazy — happens on first `getMyProfile()` call, including daily login bonus
- **VIP activation code**: `xaski2014`
- **Admin email**: `admin@xaski.com` → auto-assigned admin role via identity-signup webhook
- Quest types: `flower_constructor`, `daily_login_7`, `first_order`, `vip_member`

## Design System

- Pure black (#000000) backgrounds for OLED optimization — no gray backgrounds
- Primary accent: `#00d4ff` (cyan)
- Card surfaces: `#0a0a0a` / `#111111`
- Borders only (no box-shadows) for OLED screens: `#1a1a1a` / `#1e1e1e`
- CSS animations in `src/styles.css`: `slide-in`, `pulse-glow`, `float`, `spin-slow`
- All text in Ukrainian (`uk` lang)

## Development Commands

```bash
npm run dev       # Vite dev server (port 3000)
netlify dev       # Full Netlify dev with Identity proxy (port 8888)
npx drizzle-kit generate  # Regenerate migrations after schema changes
```
