# Task Manager CRUD App - Profile-Based Backend

This repository contains a Node.js/Express backend for a profile-based Task Manager CRUD application.

The app uses MySQL for task and user storage, implements JWT authentication, and enforces role-based access control for task operations.

## Features

- MySQL integration using raw SQL queries
- User registration and login with hashed passwords
- JWT authentication for protected routes
- Role-based access control (`admin`, `user`)
- CRUD operations on tasks with ownership enforcement
- Admin-only endpoint to list all tasks

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a MySQL database and run the schema:
   ```bash
   mysql -u root -p < db/schema.sql
   ```

3. Copy `.env.example` to `.env` and update the values.

4. Start the server:
   ```bash
   npm run dev
   ```

## Environment variables

Use `.env.example` as a template and set the following values:

- `DB_HOST`
- `DB_PORT`
- `DB_USER`
- `DB_PASSWORD`
- `DB_NAME`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `ADMIN_CODE`

## API Routes

### Auth

- `POST /api/auth/register` - Register a new user.
- `POST /api/auth/login` - Authenticate and receive a JWT.

### Tasks

- `GET /api/tasks` - Get tasks for the authenticated user.
- `GET /api/tasks/all` - Get all tasks (admin only).
- `POST /api/tasks` - Create a task for the authenticated user.
- `GET /api/tasks/:id` - Get a specific task if you own it or are admin.
- `PUT /api/tasks/:id` - Update a task if you own it or are admin.
- `DELETE /api/tasks/:id` - Delete a task if you own it or are admin.

## Notes

- Only authenticated users can access task routes.
- Users can only manage their own tasks unless they are an admin.
- Passwords are stored hashed with bcrypt.
