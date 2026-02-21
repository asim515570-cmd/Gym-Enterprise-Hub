# IronForge Gym - Full Stack Web Application

## Overview
Enterprise-level gym website for "IronForge Gym" featuring membership management, class scheduling, trainer profiles, pricing tiers, user authentication, and an e-commerce shop. Built with a dark "Industrial Fitness" aesthetic with vibrant orange (#FF4500) accents.

## Recent Changes
- 2026-02-21: Upgraded from mockup to full-stack application
- 2026-02-21: Added PostgreSQL database with Drizzle ORM
- 2026-02-21: Implemented user authentication with Passport.js + sessions
- 2026-02-21: Created API routes for trainers, classes, plans, products, contact, bookings
- 2026-02-21: Seeded database with trainers, membership plans, class schedule, and products
- 2026-02-21: Connected all frontend pages to real API data

## User Preferences
- Design: Industrial/Dark Future aesthetic with sharp edges (border-radius: 0)
- Colors: Dark backgrounds (zinc-950/zinc-900), orange primary (#FF4500)
- Fonts: Oswald for headings (uppercase, bold), Inter for UI text
- Images: Grayscale that colorize on hover
- No emojis in communication

## Project Architecture
- **Frontend**: React + Vite + TypeScript, TanStack Query, wouter routing, shadcn/ui, framer-motion
- **Backend**: Express.js + TypeScript, Passport.js local auth, express-session with PostgreSQL store
- **Database**: PostgreSQL with Drizzle ORM
- **Auth**: Session-based with bcrypt password hashing

### Key Files
- `shared/schema.ts` - Data models (users, trainers, classes, membershipPlans, products, contactMessages, classBookings)
- `server/db.ts` - Database connection (pg Pool + Drizzle)
- `server/storage.ts` - Storage interface (DatabaseStorage class)
- `server/auth.ts` - Passport.js + session setup
- `server/routes.ts` - All API routes prefixed with /api
- `server/seed.ts` - Database seeding script
- `client/src/lib/auth.tsx` - AuthProvider context + useAuth hook
- `client/src/lib/data.ts` - Static service descriptions (used by Home page)

### API Endpoints
- POST /api/auth/register, /api/auth/login, /api/auth/logout, GET /api/auth/me
- GET /api/trainers, /api/trainers/:id
- GET /api/classes, /api/classes/day/:day
- GET /api/plans
- POST /api/membership/select (auth required)
- GET /api/products?category=
- POST /api/contact
- POST /api/bookings, GET /api/bookings (auth required)

### Pages
Home, Services, Trainers, Pricing, Schedule, Shop, Contact, Login, Register, Dashboard
