# ELITE POWER GYM - Full Stack Web Application

## Overview
Enterprise-level gym website for "ELITE POWER GYM" featuring membership management with admission system, class scheduling, trainer profiles with session booking, pricing tiers, user authentication, an e-commerce shop, admin panel, and an AI fitness assistant chatbot. Built with a light premium aesthetic using soft blue primary color, white backgrounds, and rounded corners.

## Recent Changes
- 2026-02-22: Added Email OTP verification to user signup flow
  - Users must verify email with 6-digit OTP before logging in
  - POST /api/auth/verify-otp (6-digit code, 5 attempts max)
  - POST /api/auth/resend-otp (60s cooldown, 3 max resends)
  - Login blocked for unverified users (redirects to /verify-email)
  - OTP fields added to users table (otpCode, otpExpires, otpAttempts, otpResendCount, otpLastResendAt)
  - Register no longer auto-logs in; redirects to /verify-email page
  - Verify success auto-logs in and redirects to /admission
  - OTP email uses existing email templates (sendOtpEmail)
  - Admin user pre-set as emailVerified=true
- 2026-02-22: Simplified Inquiry page to simple lead form (removed OTP/reCAPTCHA)
  - Inquiry page now submits directly to POST /api/leads
  - Admin "Leads" tab renamed to "Inquiries"
  - "Inquiry" link added to navbar
- 2026-02-21: Added e-commerce shop with cart system and order management
  - shopOrders table with products (JSON), payment details, screenshot upload, status tracking
  - Cart system using localStorage with CartProvider context (persistent across sessions)
  - Cart icon in navbar with live item count badge
  - Shop page: Add to Cart buttons with quantity badges on product cards
  - Checkout page: cart review, quantity adjustment (+/-), remove items, total calculation
  - Payment instructions for Pakistani methods (EasyPaisa/JazzCash/SadaPay) with screenshot upload
  - Admin Orders tab: search/filter, view products, screenshot preview, approve/reject with notes
  - Order history in user dashboard showing recent orders with status badges
  - API: POST /api/shop-orders, GET /api/shop-orders/mine, GET/PUT /api/admin/shop-orders
- 2026-02-21: Enhanced BMI calculator on dashboard
  - Weight + Height input with live BMI preview before submitting
  - Color-coded BMI categories (Underweight/Normal/Overweight/Obese)
  - Height placeholder shows existing height value
- 2026-02-21: Added admin message management system
  - contactMessages table updated with phone, status, replied fields
  - Admin "Messages" tab: table view, detail modal, search/filter by status, sort by date, delete
  - Message statuses: new, read, replied (auto-marks "new" → "read" on view)
  - Admin email notification on new contact form submissions (sendNewMessageNotification)
  - Contact page: added phone field, subject field, animated success state with "Thank you" message
  - Admin routes: GET/PUT/DELETE /api/admin/messages
- 2026-02-21: Added lead collection system with inquiry modal
  - New leads table (name, phone, email, age, weight, goal, service, preferredTime, status)
  - Animated modal popup on Services page "Inquire Now" buttons
  - Auto-filled service name based on button clicked
  - Form validation (phone format, email, required fields)
  - Success animation with WhatsApp contact + pricing link
  - Admin "Leads" tab: view all leads, search, filter by status, sort by date, delete, mark as contacted
  - Lead statuses: new, contacted, converted, closed
  - Public POST /api/leads route (no auth required)
- 2026-02-21: Added email notification system for payment verification
  - Nodemailer with Gmail SMTP (service: gmail)
  - Branded HTML email templates matching Elite Power Gym design
  - Payment submitted → admin email notification
  - Payment approved → user email with membership dates
  - Payment rejected → user email with reason + resubmit link
  - notificationLogs table for tracking all sent emails
  - Rate limiting: 10 emails per user per hour
  - Fallback admin email via ADMIN_EMAIL env var
  - phoneNumber + emailVerified fields added to users
- 2026-02-21: Implemented manual payment verification system (EasyPaisa/JazzCash/SadaPay)
  - New manualPayments table for tracking payment submissions
  - Payment instructions page with account numbers and screenshot upload
  - File uploads via Replit Object Storage (images only, 5MB limit)
  - Admin Payments tab for reviewing/approving/rejecting payments
  - Server-side validation: plan verification, method whitelist, duplicate prevention
  - Approval auto-activates membership + sends notification
  - Rejection sends notification with admin note
  - Dashboard shows payment status (pending/rejected)
  - Pricing page redirects to payment instructions instead of auto-activating
- 2026-02-21: Full system check and bug fixes (see details below)
  - Fixed admin panel frontend protection (non-admin users redirected to dashboard)
  - Fixed login/register pages redirect logged-in users to dashboard
  - Fixed membership duration from 1 day to 30 days (monthly)
  - Updated product/plan names: "Starter", "Elite", "VIP" (removed old IronForge branding)
  - Removed broken /about navbar link
  - Fixed dashboard 401 race condition after login
  - Added server-side error logging to all API route catch blocks
  - Updated Express.User type to include all user fields (role, admissionStatus, etc.)
  - Fixed pricing page: logged-in users subscribe directly instead of redirect to /register
- 2026-02-21: Complete rebrand from "IronForge Gym" (dark) to "ELITE POWER GYM" (light premium theme)
- 2026-02-21: Added admission system with 4-step physical checkup (blood pressure, heart rate, body fat, medical questionnaire)
- 2026-02-21: Built comprehensive admin panel with tabs (Overview, Users, Admissions, Trainers, Memberships)
- 2026-02-21: Enhanced user dashboard with weight tracking chart, BMI display, membership countdown, notifications
- 2026-02-21: Added session booking and feedback system for trainers
- 2026-02-21: Expanded schema: 6 new tables (weightHistory, checkups, membershipSubscriptions, notifications, sessionBookings, trainerFeedback)
- 2026-02-21: Added 11 new user fields (role, BMI, weight, height, goals, emergency contact, admission status, etc.)
- 2026-02-21: Added AI Fitness Agent chatbot with streaming SSE responses (OpenAI via Replit AI Integrations)
- 2026-02-21: Seeded admin user (admin@elitepowergym.com / admin123)

## User Preferences
- Design: Light premium aesthetic with rounded corners (0.75rem radius)
- Colors: White/light grey backgrounds, soft blue primary (210 90% 55%), subtle shadows
- Fonts: Oswald for headings, Inter for UI text
- No emojis in communication
- Publishing via Replit's built-in system

## Project Architecture
- **Frontend**: React + Vite + TypeScript, TanStack Query, wouter routing, shadcn/ui, framer-motion
- **Backend**: Express.js + TypeScript, Passport.js local auth, express-session with PostgreSQL store
- **Database**: PostgreSQL with Drizzle ORM
- **Auth**: Session-based with bcrypt password hashing, role-based (user/admin)
- **AI**: OpenAI via Replit AI Integrations (SSE streaming)

### Key Files
- `shared/schema.ts` - Data models (users, trainers, classes, membershipPlans, products, contactMessages, classBookings, weightHistory, checkups, membershipSubscriptions, notifications, sessionBookings, trainerFeedback, manualPayments, notificationLogs, leads, shopOrders)
- `server/db.ts` - Database connection (pg Pool + Drizzle)
- `server/storage.ts` - Storage interface (DatabaseStorage class with 40+ methods)
- `server/auth.ts` - Passport.js + session setup + hashPassword export
- `server/routes.ts` - All API routes prefixed with /api (including admin routes)
- `server/seed.ts` - Database seeding script (admin user, trainers, plans, classes, products)
- `client/src/lib/auth.tsx` - AuthProvider context + useAuth hook (extended with new user fields)
- `client/src/lib/data.ts` - Static service descriptions (used by Home page)
- `client/src/pages/AIAgent.tsx` - AI fitness chatbot page with streaming SSE
- `client/src/pages/Admin.tsx` - Admin panel with tabbed interface
- `client/src/pages/Admission.tsx` - Multi-step physical checkup form
- `client/src/pages/Dashboard.tsx` - Enhanced user dashboard with BMI calculator
- `client/src/pages/Shop.tsx` - E-commerce shop page
- `client/src/pages/Checkout.tsx` - Cart checkout with payment
- `client/src/lib/cart.tsx` - CartProvider context (localStorage-based cart)
- `server/replit_integrations/chat/` - Chat API routes and storage (OpenAI integration)
- `shared/models/chat.ts` - Conversations and messages schema

### API Endpoints
**Auth:**
- POST /api/auth/register, /api/auth/login, /api/auth/logout, GET /api/auth/me

**Public:**
- GET /api/trainers, /api/trainers/:id, /api/trainers/:id/feedback
- GET /api/classes, /api/classes/day/:day
- GET /api/plans
- GET /api/products?category=
- POST /api/contact

**Authenticated:**
- PUT /api/user/profile, GET /api/user/weight-history
- POST /api/checkups, GET /api/checkups/mine
- POST /api/subscriptions, GET /api/subscriptions/active, GET /api/subscriptions/history
- GET /api/notifications, PUT /api/notifications/:id/read
- POST /api/session-bookings, GET /api/session-bookings, PUT /api/session-bookings/:id
- POST /api/feedback
- POST /api/bookings, GET /api/bookings
- POST /api/manual-payments, GET /api/manual-payments/mine
- POST /api/uploads/request-url (image uploads, 5MB limit)
- POST /api/shop-orders, GET /api/shop-orders/mine

**Admin Only:**
- GET /api/admin/users, PUT /api/admin/users/:id
- GET /api/admin/checkups, PUT /api/admin/checkups/:id
- GET /api/admin/stats
- POST /api/admin/trainers, PUT /api/admin/trainers/:id, DELETE /api/admin/trainers/:id
- POST /api/admin/notifications/broadcast
- GET /api/admin/manual-payments, PUT /api/admin/manual-payments/:id
- GET /api/admin/shop-orders, PUT /api/admin/shop-orders/:id
- GET/PUT/DELETE /api/admin/messages
- GET/DELETE /api/admin/leads, PUT /api/admin/leads/:id

**AI Chat:**
- GET /api/conversations, POST /api/conversations, DELETE /api/conversations/:id
- GET /api/conversations/:id, POST /api/conversations/:id/messages (SSE streaming)

### Pages
Home, Services, Trainers (with booking/feedback), Pricing, Schedule, Shop, Checkout, Contact, Login, Register, Dashboard, Admission, Admin, AI Agent, Payment Instructions

### Admin Access
- Email: admin@elitepowergym.com
- Password: admin123
