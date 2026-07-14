# FinTrack — Premium Expense Tracker

A full-stack expense tracker application with a premium finance dashboard UI. Track income, expenses, categories, and budgets with beautiful charts, animated counters, and a glassmorphism design.

## Tech Stack

- **Frontend:** React 18, Vite, React Router, Recharts, Font Awesome, Google Fonts (Inter + Sora)
- **Backend:** Supabase (PostgreSQL database, Auth, Row-Level Security)
- **Styling:** Custom CSS3 design system — glassmorphism, gradients, animations, responsive layout

## Features

### 5 Core Modules (full CRUD)
1. **User Management** — secure auth with Supabase, profile with name/phone/city
2. **Income** — track multiple income sources with dates and descriptions
3. **Expenses** — categorize spending by payment method (Cash, UPI, Debit Card, Credit Card, Net Banking)
4. **Categories** — custom expense categories with monthly limits
5. **Budget** — monthly budgets with auto-calculated savings and budget status

### Pages
- **Home** — hero, features, about, services, contact, CTA, footer
- **Login / Register** — premium auth screens with validation
- **Dashboard** — animated stat cards, income vs expense bar chart, category pie chart, recent transactions, budget progress bars
- **Income / Expenses / Categories / Budget** — searchable, filterable CRUD tables with modals

### UI Highlights
- Glassmorphism cards with backdrop blur
- Gradient backgrounds with animated blobs
- Sticky navigation with scroll effect
- Animated counters on stat cards
- Toast notifications
- Delete confirmation modals
- Loading spinners
- Empty states
- Fully responsive (mobile to desktop)
- Custom gradient scrollbars
- Hover animations and micro-interactions

## Getting Started

The Supabase database is pre-configured — credentials are in `.env`.

```bash
npm install
npm run dev
```

The dev server runs automatically. Open the displayed URL to use the app.

## Database Schema

All tables use Row-Level Security (RLS) so each user only sees their own data:

| Table | Purpose |
|-------|---------|
| `profiles` | Extends `auth.users` with full_name, phone, city |
| `income` | Income records (source, amount, received_date, description) |
| `expenses` | Expense records (category, amount, expense_date, payment_method, description) |
| `categories` | Custom categories (category_name, monthly_limit, description) |
| `budgets` | Monthly budgets (month, total_income, total_expense, savings, budget_status) |

## Build

```bash
npm run build
```

Produces optimized output in `dist/`.
