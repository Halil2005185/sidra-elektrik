# Sidra Elektrik – Lighting Store

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![Strapi](https://img.shields.io/badge/Strapi-5-4945FF?logo=strapi&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Supabase-4169E1?logo=postgresql&logoColor=white)

A full-stack e-commerce web application built for a lighting store. Customers can browse chandeliers, lamps, LED spots, decorative lighting and accessories, and save favorites. Store staff manage the catalogue from a separate admin panel. The interface is in Turkish.

![Home page](docs/screenshots/home.webp)

| Category page | Admin panel | Mobile |
| --- | --- | --- |
| ![Category page](docs/screenshots/category.webp) | ![Admin panel](docs/screenshots/admin.webp) | ![Mobile view](docs/screenshots/mobile.webp) |

## Contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [How it was built](#how-it-was-built)
- [API endpoints](#api-endpoints)
- [Data model](#data-model)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Deployment](#deployment)

## Features

**Customers**

- Browse five product categories, with pagination
- Search products by name
- Save favorites without an account
- Register, log in and view a profile page
- Use the store on mobile, tablet or desktop

**Admin panel**

- Separate admin login, with protected routes
- Add, edit and delete products
- Upload product images (JPEG, PNG or WebP, up to 10 MB)
- Duplicate product code check
- Cost price displayed next to the sale price

## Tech stack

### Frontend

| Tool | Used for |
| --- | --- |
| React 19 | User interface, built from reusable function components and hooks |
| React Router 7 | Client-side routing and protected admin routes |
| Tailwind CSS 3 | Styling, with a custom theme for brand colors, shadows and fonts |
| Axios | Requests to the Strapi and Express APIs |
| Vite 8 | Development server and production build |
| React Icons | Icons |
| ESLint | Code linting |

### Backend

| Tool | Used for |
| --- | --- |
| Node.js and Express 5 | API server between the frontend and Strapi |
| JSON Web Token | Admin sessions |
| Multer | Receiving image uploads and checking file type and size |
| Cloudinary | Storing and serving product images |
| Helmet | Secure HTTP headers |
| express-rate-limit | Limiting each IP address to 100 requests per 15 minutes |
| CORS | Restricting browser access to known origins |

### CMS and database

| Tool | Used for |
| --- | --- |
| Strapi 5 | Headless CMS and REST API for products, categories and orders |
| Strapi Users & Permissions | Customer registration and login |
| PostgreSQL (Supabase) | Production database |
| SQLite | Default database for development |

## Architecture

```text
React frontend ──── product and category reads ───────► Strapi ──► PostgreSQL
      │                                                   ▲
      └── login, orders, product changes ──► Express ─────┘
                                                │
                                                └── images ──► Cloudinary
```

- **Reads** go straight from the browser to Strapi's REST API, which handles filtering, sorting and pagination. The admin panel reads products through Express, because the public API does not return the cost price.
- **Logins and writes** go through Express, which holds the Strapi API token and the Cloudinary keys. These secrets never reach the browser.

## How it was built

**Content model.** Products, categories and orders are Strapi content types. Each product belongs to a category, and category pages filter products by the category slug.

**Reusable product list.** One `CardList` component serves the home page, all five category pages and the admin product list. It handles fetching, loading placeholders, filters and pagination.

**Customer accounts.** Express passes registration and login to Strapi, which returns a JWT. The orders API uses that token to identify the customer, so an order is always linked to the logged-in account.

**Admin access.** Express checks the admin's credentials against Strapi and then issues its own JWT. Middleware verifies it before images are uploaded or products are added, edited or deleted. Orders can only be changed or deleted by the customer who made them.

**Image handling.** Uploads are held in memory, sent to Cloudinary, and saved on the product as a URL and public ID. When a product's image is replaced or the product is deleted, the old image is removed from Cloudinary.

**Favorites.** Favorites are kept in `localStorage`, so they survive a page refresh and need no account.

## API endpoints

Express routes, all under `/api/admin`:

| Method | Route | Description |
| --- | --- | --- |
| `POST` | `/auth/register` | Register a customer |
| `POST` | `/auth/login` | Log in a customer |
| `POST` | `/login` | Log in an admin |
| `POST` | `/upload` | Upload a product image |
| `GET` | `/products`, `/products/:documentId` | Read products with their cost price (admin) |
| `POST` | `/products` | Add a product |
| `PUT` | `/products/:documentId` | Edit a product |
| `DELETE` | `/products/:documentId` | Delete a product and its image |
| `GET` | `/orders` | List the customer's orders |
| `POST` | `/orders` | Place an order; the server takes the prices from the products |
| `PUT` | `/orders/:documentId` | Update an order's quantity; the server calculates the total |
| `DELETE` | `/orders/:documentId` | Cancel an order |

Strapi routes used by the frontend:

| Method | Route | Description |
| --- | --- | --- |
| `GET` | `/api/products` | List, filter, search and paginate products |
| `GET` | `/api/products/:documentId` | Get one product |
| `GET` | `/api/categories` | List categories |

## Data model

| Type | Main fields |
| --- | --- |
| Product | `name`, `productCode`, `price`, `cost`, `imageUrl`, `imagePublicId`, `isNew`, `category` |
| Category | `name`, `slug` |
| Order | `groupId`, `total`, `itemsList`, `users_permissions_user` |

## Project structure

```text
sidra-elektrik/
├── frontend/
│   └── src/
│       ├── components/   Shared UI: header, product cards, pagination, route guard
│       ├── pages/        Storefront, account and admin pages
│       └── mock/         Sample data for development
├── backend/
│   ├── middleware/       Admin token check
│   ├── router/           API routes
│   └── index.js          Server setup and security middleware
└── strapi/
    ├── config/           Database, server and plugin settings
    └── src/api/          Product, category and order content types
```

## Getting started

Requires Node.js 22.12 to 24.

```bash
git clone https://github.com/Halil2005185/sidra-elektrik.git
cd sidra-elektrik
```

1. **Strapi:** in `strapi/`, create a `.env` file with the standard Strapi secrets (`APP_KEYS`, `API_TOKEN_SALT`, `ADMIN_JWT_SECRET`, `TRANSFER_TOKEN_SALT`, `ENCRYPTION_KEY`, `JWT_SECRET`) and the `DATABASE_*` settings. SQLite is used if no database is configured. Then run `npm install` and `npm run develop`.
2. **Express:** in `backend/`, create a `.env` file, then run `npm install` and `node index.js`.

   ```env
   PORT=5000
   FRONTEND_URL=http://localhost:5173
   STRAPI_URL=http://localhost:1337
   STRAPI_API_TOKEN=
   JWT_SECRET=
   CLOUDINARY_CLOUD_NAME=
   CLOUDINARY_API_KEY=
   CLOUDINARY_API_SECRET=
   ```

3. **Frontend:** in `frontend/`, create a `.env` file, then run `npm install` and `npm run dev`.

   ```env
   VITE_API_URL=http://localhost:1337
   VITE_BACKEND_URL=http://localhost:5000
   ```

## Deployment

The project was deployed as separate services:

| Part | Platform |
| --- | --- |
| Frontend | Vercel |
| Express API | Render |
| Strapi | Railway |
| Database | Supabase |
| Images | Cloudinary |

## Author

**Halil Ismail** – [github.com/Halil2005185](https://github.com/Halil2005185)

Sample product photos are from [Unsplash](https://unsplash.com/license).
