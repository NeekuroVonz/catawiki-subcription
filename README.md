# Catawiki Auctions – Product Browser

A view-only website to browse Catawiki bidding products in an eBay-style layout. Built with **Next.js** (frontend) and **NestJS** (backend). Product data is stored in **MySQL**.

## Features

- **Listing page**: Grid of product cards with image, title, current bid, time left, bid count
- **Product detail page**: Full description, image gallery, seller info, bid history
- **Search** by title, subtitle, or seller name
- **Filter** to show only active auctions
- **Pagination** on the listing page

## Tech stack

- **Frontend**: Next.js 14 (App Router), React, Tailwind CSS
- **Backend**: NestJS, TypeORM, MySQL
- **Data**: MySQL database (schema matches Catawiki-style product fields)

## Quick start

### 1. MySQL

Create a database and (optionally) the table:

```sql
CREATE DATABASE catawiki;
-- Optionally run backend/data/schema.sql to create the products table manually.
-- Otherwise TypeORM will create it when synchronize is enabled (development).
```

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your MYSQL_* and PORT
npm install
npm run start:dev
```

API runs at **http://localhost:4000**. Endpoints:

- `GET /products` – list products (query: `page`, `pageSize`, `search`, `activeOnly`)
- `GET /products/:id` – product detail by id or product_id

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

| Variable         | Description              | Default   |
|-----------------|--------------------------|-----------|
| MYSQL_HOST       | MySQL host               | localhost |
| MYSQL_PORT       | MySQL port               | 3306      |
| MYSQL_USERNAME   | MySQL user               | root      |
| MYSQL_PASSWORD   | MySQL password           | (empty)   |
| MYSQL_DATABASE   | Database name            | catawiki  |
| PORT             | API port                 | 4000      |
| NODE_ENV         | Set to `production` in prod; disables TypeORM `synchronize` | development |

**Frontend**: `NEXT_PUBLIC_API_URL` (default `http://localhost:4000`).

## Importing data

Insert product rows into the `products` table (columns match `backend/data/schema.sql` and the Product entity). The API reads only from MySQL.
