# Task Management API

Task Management API built with Node.js, Express, and MongoDB. It provides user authentication, task CRUD with categories, file attachments (Cloudinary), email notifications, and basic analytics.


## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [API Endpoints](#api-endpoints)
- [Authentication](#authentication)
- [Project Structure](#project-structure)
- [Scripts](#scripts)

## Features

- User authentication with JWT (register, login, get profile)
- Task management: CRUD, due dates, statuses, categories
- File attachments via Cloudinary (images, PDFs)
- Email notifications for status changes and due date reminders
- Analytics: completion over time, status and category distributions
- Pagination, filtering, and search helpers
- Centralized error handling and structured logging

## Tech Stack

- Runtime: Node.js (>=16)
- Framework: Express.js
- Database: MongoDB (Mongoose ODM)
- Auth: JSON Web Tokens (JWT)
- File Storage: Cloudinary
- Mailer: Nodemailer
## Getting Started

1) Install dependencies

```bash
npm install
```

2) Create a `.env` file in the project root (see [Environment Variables](#environment-variables))

3) Start the server

```bash
npm run dev
# or
npm start
```

Health check: `GET /api/health`

## API Endpoints

### Authentication

| Method | Endpoint           | Description            | Body                         |
|--------|--------------------|------------------------|------------------------------|
| POST   | `/api/auth/register` | Register new user      | `{ username, email, password }` |
| POST   | `/api/auth/login`    | Login user             | `{ email, password }`        |
| GET    | `/api/auth/me`       | Get current user info  | Requires JWT in header       |

### Tasks

| Method | Endpoint                  | Description             | Body / Query                |
|--------|---------------------------|-------------------------|-----------------------------|
| GET    | `/api/tasks`              | Get all tasks           | status, category, search, dueSoon |
| POST   | `/api/tasks`              | Create new task         | `{ title, description, dueDate, categories, status }` |
| GET    | `/api/tasks/:id`          | Get task by ID          | -                           |
| PUT    | `/api/tasks/:id`          | Update task             | Partial fields              |
| DELETE | `/api/tasks/:id`          | Delete task             | -                           |
| POST   | `/api/tasks/:id/attachments` | Upload file           | Form-data (file)            |
| DELETE | `/api/tasks/:id/attachments/:id` | Delete file        | -                           |

### Categories

| Method | Endpoint              | Description         | Body            |
|--------|-----------------------|---------------------|-----------------|
| GET    | `/api/categories`     | Get all categories  | -               |
| POST   | `/api/categories`     | Create category     | `{ name }`      |
| DELETE | `/api/categories/:id` | Delete category     | -               |

### Analytics

| Method | Endpoint                        | Description                  | Query Params            |
|--------|----------------------------------|------------------------------|-------------------------|
| GET    | `/api/analytics/completion`     | Task completion analytics    | `period=day/week/month` |
| GET    | `/api/analytics/status`         | Task status distribution     | -                       |
| GET    | `/api/analytics/categories`     | Task category distribution   | -                       |

## Authentication

All routes (except `/api/auth/register`, `/api/auth/login`, `/api/health`) require a JWT bearer token in the `Authorization` header.

## Environment Variables

Create a `.env` file in the project root:

```env
# Server
PORT=3000
NODE_ENV=development

# MongoDB
MONGODB_URI=mongodb://localhost:27017/task-manager

# JWT
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=30d

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Email (example SMTP config)
EMAIL_HOST=smtp.example.com
EMAIL_PORT=587
EMAIL_USER=your_smtp_user
EMAIL_PASS=your_smtp_pass
EMAIL_FROM=no-reply@taskmanager.com

# Logging
LOG_LEVEL=info

## Project Structure

```
config/           # Database and passport configuration
controllers/      # Route handlers
middlewares/      # Auth and upload middleware
models/           # Mongoose models
routes/           # Express route definitions
services/         # Email and task-related services
utils/            # Logger and helper utilities
app.js            # Express app bootstrap
server.js         # Server startup and process handlers
```

## Scripts

```bash
npm run dev       # Start in watch mode (nodemon)
npm start         # Start server
npm run test:ci   # Run minimal test suite (email mock)
npm run lint      # Lint codebase
npm run format    # Prettier format
```

## Demo

- Import `postman/Task-Management-API.postman_collection.json` into Postman.
- Set collection variable `baseUrl` to your deployment (e.g., `https://your-app.up.railway.app/api`) or keep default `http://localhost:3000/api`.
- Run in order: Health → Auth Register → Auth Login (captures token) → Auth Me → Tasks Create → Tasks List.

Quick curl

```bash
# Health
curl -s http://localhost:3000/api/health

# Register
curl -s -X POST http://localhost:3000/api/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"username":"demo_user","email":"demo@example.com","password":"password123"}'

# Login
TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"demo@example.com","password":"password123"}' | node -pe "JSON.parse(fs.readFileSync(0,'utf8')).token")

# Me
curl -s http://localhost:3000/api/auth/me -H "Authorization: Bearer $TOKEN"
```
