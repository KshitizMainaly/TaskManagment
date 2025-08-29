# 🗂️ Task Management API

A robust Task Management API built with **Node.js**, **Express.js**, and **MongoDB**, featuring JWT authentication, file uploads, email notifications, and analytics.

---

## 📚 Table of Contents

- [Features](#features)
- [API Endpoints](#api-endpoints)
- [Authentication](#authentication)
- [Environment Variables](#environment-variables)

## ✅ Features

- **User Authentication**: JWT-based secure login/register
- **Task Management**: Full CRUD for tasks
- **File Attachments**: Upload images/PDFs via Cloudinary
- **Categories**: Organize tasks with labels
- **Due Dates & Statuses**: Track task progress
- **Email Notifications**: Alerts on status changes or due dates
- **Analytics Dashboard**: Completion & distribution reports
- **Pagination & Filtering**: Efficient list navigation
- **Error Handling**: Consistent responses with codes
- **Logging**: Winston-based structured logging

---

## 📡 API Endpoints

### 🔐 Authentication

| Method | Endpoint           | Description            | Body                         |
|--------|--------------------|------------------------|------------------------------|
| POST   | `/api/auth/register` | Register new user      | `{ username, email, password }` |
| POST   | `/api/auth/login`    | Login user             | `{ email, password }`        |
| GET    | `/api/auth/me`       | Get current user info  | Requires JWT in header       |

---

### 📋 Tasks

| Method | Endpoint                  | Description             | Body / Query                |
|--------|---------------------------|-------------------------|-----------------------------|
| GET    | `/api/tasks`              | Get all tasks           | status, category, search, dueSoon |
| POST   | `/api/tasks`              | Create new task         | `{ title, description, dueDate, categories, status }` |
| GET    | `/api/tasks/:id`          | Get task by ID          | -                           |
| PUT    | `/api/tasks/:id`          | Update task             | Partial fields              |
| DELETE | `/api/tasks/:id`          | Delete task             | -                           |
| POST   | `/api/tasks/:id/attachments` | Upload file           | Form-data (file)            |
| DELETE | `/api/tasks/:id/attachments/:id` | Delete file        | -                           |

---

### 🏷️ Categories

| Method | Endpoint              | Description         | Body            |
|--------|-----------------------|---------------------|-----------------|
| GET    | `/api/categories`     | Get all categories  | -               |
| POST   | `/api/categories`     | Create category     | `{ name }`      |
| DELETE | `/api/categories/:id` | Delete category     | -               |

---

### 📊 Analytics

| Method | Endpoint                        | Description                  | Query Params            |
|--------|----------------------------------|------------------------------|-------------------------|
| GET    | `/api/analytics/completion`     | Task completion analytics    | `period=day/week/month` |
| GET    | `/api/analytics/status`         | Task status distribution     | -                       |
| GET    | `/api/analytics/categories`     | Task category distribution   | -                       |

---

## 🔐 Authentication

All routes (except `/auth/register`, `/auth/login`, `/health`) require a JWT token:

---

## ⚙️ Environment Variables

Create a `.env` file in the root:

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

# Email (Mailtrap for development)
EMAIL_HOST=sandbox.smtp.mailtrap.io
EMAIL_PORT=2525
EMAIL_USER=your_mailtrap_user
EMAIL_PASS=your_mailtrap_pass
EMAIL_FROM=no-reply@taskmanager.com

# Logging
LOG_LEVEL=info


## installation

git clone https://github.com/yourusername/task-manager-api.git
cd task-manager-api
npm install

## Run

```bash
npm run dev
# or
npm start
```


