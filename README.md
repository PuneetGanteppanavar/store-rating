# FullStack Intern Coding Challenge - Store Ratings Platform

This project implements a role-based store rating system with:

- Backend: NestJS + Prisma + MySQL
- Frontend: React + TypeScript + TailwindCSS
- Auth: Single login system for `ADMIN`, `USER`, `STORE_OWNER`

## Features Implemented

### System Administrator

- Add users (`ADMIN`, `USER`, `STORE_OWNER`)
- Add stores (optionally assign store owner)
- Dashboard with:
  - Total users
  - Total stores
  - Total submitted ratings
- Users listing with filters and sorting:
  - Name, Email, Address, Role
- Stores listing with filters and sorting:
  - Name, Email, Address
- View user details (including owner rating for store owners)

### Normal User

- Signup and login
- View stores list
- Search stores by name and address
- Submit and modify ratings (1-5)
- View overall rating and own submitted rating
- Update password

### Store Owner

- Login
- View own store average rating
- View users who submitted ratings for their store
- Sort rating table by user name, email, or rating
- Update password

## Form Validations (Enforced)

- Name: 20-60 characters
- Address: max 400 characters
- Password: 8-16 characters with at least one uppercase and one special character
- Email: standard email validation

## Project Structure

- `backend/` - NestJS API, Prisma schema, seed
- `frontend/` - React application
- `docker-compose.yml` - MySQL container

## 1) Start Database

From repository root:

```bash
docker compose up -d
```

This starts MySQL on `localhost:3306`.

## 2) Configure Environment Files

Backend env:

```bash
copy backend/.env.example backend/.env
```

Frontend env:

```bash
copy frontend/.env.example frontend/.env
```

## 3) Install Dependencies

```bash
cd backend
npm install
cd ../frontend
npm install
```

## 4) Prepare Database Schema + Seed

```bash
cd backend
npm run prisma:generate
npm run prisma:migrate -- --name init
npm run prisma:seed
```

Alternative (manual SQL files committed in git):

```bash
# in MySQL client/workbench
SOURCE E:/rolex/database/schema.mysql.sql;
SOURCE E:/rolex/database/seed.mysql.sql;
```

## 5) Run Applications

Backend:

```bash
cd backend
npm run start:dev
```

Frontend:

```bash
cd frontend
npm run dev
```

- API: `http://localhost:3000`
- Frontend: `http://localhost:5173`

## Seeded Accounts

- Admin: `admin@example.com` / `Admin@123`
- Store Owner: `owner@example.com` / `Owner@123`
- Normal User: `user@example.com` / `User@1234`

## API Overview

- Auth:
  - `POST /auth/register`
  - `POST /auth/login`
  - `PATCH /auth/password`
- Admin:
  - `GET /admin/dashboard`
  - `POST /admin/users`
  - `POST /admin/stores`
  - `GET /admin/users`
  - `GET /admin/users/:id`
  - `GET /admin/stores`
  - `GET /admin/store-owners`
- Stores:
  - `GET /stores`
  - `GET /stores/owner/dashboard`
- Ratings:
  - `POST /ratings`

## Notes

- Rating updates are handled via upsert in `POST /ratings`.
- Role-based access is enforced with JWT + guards.
- All key listings support filtering/sorting/pagination parameters.
