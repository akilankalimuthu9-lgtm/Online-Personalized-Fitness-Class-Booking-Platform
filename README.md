# FitBook — Fitness Class Booking Platform

A MERN application with role-based accounts, trainer profiles and availability, class discovery, bookings, reviews, recommendations, notifications, and Razorpay-ready payments.

## Requirements
- Node.js 18+
- MongoDB Atlas connection string
- npm

## Local setup

### 1. Backend
```bash
cd server
cp .env.example .env
npm install
npm run dev
```
Set `MONGODB_URI`, `JWT_SECRET`, and `CLIENT_URL` in `server/.env`.

### 2. Frontend
In a second terminal:
```bash
cd client
cp .env.example .env
npm install
npm run dev
```
Open the Vite URL shown in the terminal.

## Demo accounts
Register a normal user in the UI. To create a trainer or admin, register and update the user's `role` in MongoDB Atlas (`users` collection) to `trainer` or `admin`. Trainers can then create classes and manage availability.

## Deployment

### Render (backend)
- Root Directory: `server`
- Build Command: `npm install`
- Start Command: `npm start`
- Add environment variables from `server/.env.example`.
- Set `CLIENT_URL` to your deployed Netlify URL.

### Netlify (frontend)
- Base directory: `client`
- Build command: `npm run build`
- Publish directory: `dist`
- Add `VITE_API_URL` with your Render backend URL, ending in `/api`.

## Main API
- `/api/auth` — register, login, current user
- `/api/trainers` — trainer profiles and availability
- `/api/classes` — class discovery and trainer CRUD
- `/api/bookings` — create, list, reschedule, cancel
- `/api/reviews` — class reviews and trainer feedback
- `/api/recommendations` — preference-based suggestions
- `/api/payments` — Razorpay order and signature verification
- `/api/notifications` — user notifications

## Payment configuration
The app supports Razorpay when `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` are configured. Without credentials, bookings can still be created with `paymentMethod: "pay_later"` for development/testing. Never commit `.env` files or production secrets.
