# Catawiki Auctions – Product Browser

A view-only website to browse Catawiki bidding products in an eBay-style layout. Built with **Next.js** (frontend) and **NestJS** (backend). Product data is stored in **MySQL**.

## Features

- **Authentication**: Sign up / sign in with email+password or Google. JWT stored in cookie.
- **Subscription**: $20/month via Stripe. Only subscribers can view the product list and details.
- **Listing page**: Grid of product cards (for subscribed users)
- **Product detail page**: Full description, image gallery, seller info, bid history
- **Search** by title, subtitle, or seller name; **filter** active only; **pagination**

## Tech stack

- **Frontend**: Next.js 16, React, Tailwind CSS
- **Backend**: NestJS, TypeORM, MySQL, Passport (JWT + Google OAuth), Stripe
- **Data**: MySQL (products + users tables)

## Quick start

### 1. MySQL

Create a database and run the schema scripts:

```sql
CREATE DATABASE catawiki_products;  -- or your DB name
-- Run backend/data/schema.sql for products table (if not already present).
-- Run backend/data/schema-users.sql for the users table (required for auth).
```

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your MYSQL_* and PORT
npm install
npm run start:dev
```

API runs at **http://localhost:4000**. Key endpoints:

- **Auth**: `POST /auth/register`, `POST /auth/login`, `GET /auth/google`, `GET /auth/me`, `POST /auth/logout`
- **Subscription**: `POST /subscription/create-checkout-session` (auth required), `POST /subscription/webhook` (Stripe)
- **Products** (auth + active subscription required): `GET /products`, `GET /products/:id`

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:3000**. Set `NEXT_PUBLIC_API_URL=http://localhost:4000` if needed.

### 4. Tests

```bash
cd backend
npm test
```

## Project structure

```
catawiki-subcription/
├── backend/
│   ├── data/
│   │   └── schema.sql       # Optional: manual MySQL table creation
│   ├── src/
│   │   ├── products/
│   │   │   ├── entities/    # Product entity (TypeORM)
│   │   │   ├── dto/
│   │   │   ├── *.spec.ts    # Unit tests
│   │   │   ├── products.controller.ts
│   │   │   └── products.service.ts
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── .env.example
│   └── jest.config.js
├── frontend/
│   ├── app/
│   ├── components/
│   └── lib/api.ts
└── README.md
```

## Environment

**Backend** (see `.env.example`):

| Variable | Description |
|----------|-------------|
| MYSQL_* | MySQL connection |
| PORT, FRONTEND_URL | Server and frontend origin (for OAuth redirect and CORS) |
| JWT_SECRET | Secret for signing JWTs |
| GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_CALLBACK_URL | Google OAuth (create at [Google Cloud Console](https://console.cloud.google.com/apis/credentials)) |
| STRIPE_SECRET_KEY, STRIPE_PRICE_ID, STRIPE_WEBHOOK_SECRET | Stripe: create a Product + recurring Price ($20/month), then a webhook endpoint pointing to `POST /subscription/webhook` |

**Frontend**: `NEXT_PUBLIC_API_URL` (default `http://localhost:4000`).

## Auth and subscription flow

1. User signs up (email+password or Google) → token stored in cookie.
2. User goes to **Subscribe** → Stripe Checkout for $20/month.
3. After payment, Stripe sends webhooks → backend sets `subscriptionStatus: active` and `currentPeriodEnd`.
4. Only users with an active subscription can access the product list and product detail pages; others are redirected to `/login` or `/subscribe`.

## Importing data

Insert product rows into the `products` table (columns match `backend/data/schema.sql` and the Product entity). The API reads only from MySQL.
