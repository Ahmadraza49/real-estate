# Aurum Estates: MERN Real Estate Website

A full-stack property-for-sale website with listings, search, favourites, viewing requests, a "sell your property" form, a property chat assistant and an admin dashboard.

**Live demo:** _coming soon_ &nbsp;·&nbsp; **Demo dashboard login:** `demo@estate.com` / `demo1234` (read-only)

<!-- Add screenshots here, e.g. ![Home page](docs/home.png) -->

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-20+-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white)

> Aurum Estates is a fictional company. The listings, agents and contact details are sample data.

## Features

**For visitors**
- Home page with a parallax hero, search, animated counters, featured listings and categories
- Listings with filters (type, city, price, bedrooms, text), sorting, pagination and skeleton loaders
- Typo-tolerant search with suggestions ("islammabad" finds Islamabad, "flat" finds apartments)
- Property page: photo gallery with lightbox, facts, features, map, mortgage calculator, agent card, enquiry and viewing-request forms
- "Sell your property" form with photo upload (compressed in the browser)
- Chat assistant that understands queries like "3 bed house in Lahore under 5 crore", including Roman Urdu, with voice input
- Register / log in (JWT) and save favourites
- Optional forgot password: emailed reset link (valid 30 minutes), resetting signs out every other device. Switched on by adding a free Brevo API key; without it the link is hidden
- Newsletter sign-up

**For the admin**
- Dashboard to add, edit and delete properties
- Read and manage enquiries, viewing requests, sell requests and newsletter subscribers
- Optional read-only **demo account**: visitors can look around the dashboard, changes are blocked on the server, and contact details are masked

**Under the hood**
- Security: Helmet, CORS allow-list, rate limiting on auth/forms/chat, bcrypt password hashing, input validation
- Pages are code-split and load on demand
- View counts are counted once per visitor session

## Tech stack

| Part | Tools |
| --- | --- |
| Client | React 19, Vite, Tailwind CSS 4, Framer Motion, React Router, React Icons |
| Server | Node.js, Express 5, Mongoose, JSON Web Tokens, bcrypt, Helmet, express-rate-limit |
| Database | MongoDB (local or MongoDB Atlas) |

## Run locally

You need Node 20+ and a MongoDB database (local MongoDB Community, or a free MongoDB Atlas cluster).

```powershell
# 1. API (first terminal)
cd server
copy .env.example .env        # then set MONGO_URI, JWT_SECRET and ADMIN_PASSWORD
npm install
npm run dev                   # http://localhost:5000  (adds 12 sample properties + the admin account)

# 2. Website (second terminal)
cd client
npm install
npm run dev                   # http://localhost:5173  (forwards /api to :5000)
```

The admin account is created from `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `server/.env`. Change the password there and restart the server to update it.

`npm run seed` in `server/` resets the sample properties.

## Environment variables

**server/.env**

| Name | Purpose |
| --- | --- |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Long random string used to sign logins (required, 24+ characters in production) |
| `CLIENT_URL` | Address of the website, for CORS (comma-separate several) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | The admin account |
| `DEMO_EMAIL`, `DEMO_PASSWORD` | Optional read-only demo account |
| `BREVO_API_KEY`, `MAIL_FROM`, `MAIL_FROM_NAME` | Optional: sends "forgot password" emails through [Brevo](https://www.brevo.com) (free). Without them the reset link is printed in the server terminal during development |

**client/.env**

| Name | Purpose |
| --- | --- |
| `VITE_API_URL` | Address of the deployed API, e.g. `https://your-api.onrender.com/api` (leave empty locally) |
| `VITE_WHATSAPP_NUMBER` | Optional WhatsApp number, digits only (the button is hidden when empty) |
| `VITE_FACEBOOK_URL`, `VITE_INSTAGRAM_URL`, `VITE_LINKEDIN_URL` | Optional social links |

## API

| Method | Route | Access |
| --- | --- | --- |
| POST | /api/auth/register, /api/auth/login, /api/auth/forgot, /api/auth/reset | public |
| GET | /api/auth/me | user |
| GET | /api/properties, /api/properties/:id, /api/properties/suggest, /api/properties/meta/summary | public |
| POST | /api/properties/:id/view | public |
| POST / PUT / DELETE | /api/properties(/:id) | admin |
| POST | /api/inquiries, /api/newsletter, /api/chat | public |
| GET | /api/inquiries, /api/newsletter | admin, demo |
| GET | /api/inquiries/:id/images | admin |
| PATCH / DELETE | /api/inquiries/:id, /api/newsletter/:id | admin |
| GET / POST / DELETE | /api/favorites(/:id) | user |
