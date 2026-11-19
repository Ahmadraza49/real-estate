# Aurum Estates - MERN real estate site

Property-for-sale website: React + Vite + Tailwind + Framer Motion (client), Node + Express + MongoDB (server).

## Run

You need Node 20+ and a MongoDB (local MongoDB Community, or a free MongoDB Atlas cluster).

```powershell
# 1. API
cd server
copy .env.example .env        # then edit MONGO_URI / JWT_SECRET if needed
npm install
npm run dev                   # http://localhost:5000  (auto-seeds 12 sample properties + admin)

# 2. Website (second terminal)
cd client
npm install
npm run dev                   # http://localhost:5173  (proxies /api to :5000)
```

Admin login (created on first start, change it in `server/.env`):
`admin@estate.com` / `Admin@123`

`npm run seed` in `server/` resets the sample properties.

## Features

- Home with parallax hero, search bar, animated counters, featured listings, categories
- Listings with filters (type, city, price, bedrooms, text), sort, pagination, skeleton loaders
- Property page: gallery + lightbox, facts, features, map, mortgage calculator, agent card, enquiry form
- Register / login (JWT), favourites
- Admin dashboard: add / edit / delete properties, read and manage enquiries

## API

| Method | Route | Access |
| --- | --- | --- |
| POST | /api/auth/register, /api/auth/login | public |
| GET | /api/auth/me | user |
| GET | /api/properties, /api/properties/:id, /api/properties/meta/summary | public |
| POST / PUT / DELETE | /api/properties(/:id) | admin |
| POST | /api/inquiries | public |
| GET / PATCH / DELETE | /api/inquiries | admin |
| GET / POST / DELETE | /api/favorites(/:id) | user |
