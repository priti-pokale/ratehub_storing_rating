# RateHub – Store Rating Platform

A full-stack web application that allows users to discover stores, submit ratings, and share feedback. RateHub provides role-based access for Administrators, Normal Users, and Store Owners.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Key Features](#2-key-features)
3. [Technology Stack](#3-technology-stack)
4. [Application Screenshots](#4-application-screenshots)
5. [Database Design](#5-database-design)
6. [Application Architecture](#6-application-architecture)
7. [Backend API Endpoints](#7-backend-api-endpoints)
8. [Project Structure](#8-project-structure)
9. [Installation and Setup](#9-installation-and-setup)
10. [Security and Validation](#10-security-and-validation)
11. [Version Control](#11-version-control)
12. [Future Enhancements](#12-future-enhancements)
13. [Conclusion](#13-conclusion)

---

## 1. Project Overview

RateHub is a store rating and feedback management platform developed to simplify the process of discovering stores and sharing customer experiences.

The application supports three types of users:

- **Administrator:** Manages users, stores, and platform information.
- **Normal User:** Explores stores and submits or updates ratings.
- **Store Owner:** Monitors store performance and customer feedback.

The platform uses a React.js frontend, Express.js backend, and PostgreSQL database.

## 2. Key Features

### Administrator

- Secure administrator login.
- Dashboard displaying total users, stores, and ratings.
- Create and manage users with different roles.
- Create and manage stores.
- Assign store owners to stores.
- Search, filter, sort, and view user information.
- View store details and average ratings.

### Normal User

- User registration and login.
- Browse and search registered stores.
- View store ratings.
- Submit ratings between 1 and 5.
- Update previously submitted ratings.
- View personal rating history.
- Change password.

### Store Owner

- Secure owner login.
- View assigned stores.
- Monitor total customer ratings.
- View average store ratings.
- View customer feedback and rating details.
- Search and sort customer ratings.

## 3. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| UI | CSS, Lucide React |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| ORM | Prisma |
| Authentication | JSON Web Token (JWT) |
| Password Security | bcryptjs |
| Validation | Zod |
| API Integration | Axios |
| Version Control | Git, GitHub |

## 4. Application Screenshots

The following screenshots demonstrate the application interfaces for all three roles.

### Administrator Module

**Admin Dashboard**

![Admin Dashboard](frontend/public/screenshots/admin-dashboard.png)

**User Management**

![User Management](frontend/public/screenshots/admin-users.png)

**Store Management**

![Store Management](frontend/public/screenshots/admin-stores.png)

### Store Owner Module

**Store Owner Dashboard**

![Store Owner Dashboard](frontend/public/screenshots/owner-dashboard.png)

**Customer Ratings**

![Customer Ratings](frontend/public/screenshots/owner-ratings.png)

### Normal User Module

**User Dashboard**

![User Dashboard](frontend/public/screenshots/user-dashboard.png)

**Explore Stores**

![Explore Stores](frontend/public/screenshots/user-stores.png)

**My Ratings**

![My Ratings](frontend/public/screenshots/user-ratings.png)

## 5. Database Design

The application uses PostgreSQL with Prisma ORM and three main database entities.

### User

Stores user information:

- id
- name
- email
- password
- address
- role
- createdAt
- updatedAt

Supported roles:

- ADMIN
- USER
- OWNER

### Store

Stores information about registered stores:

- id
- name
- email
- address
- ownerId
- createdAt
- updatedAt

### Rating

Stores customer ratings associated with users and stores:

- id
- rating
- userId
- storeId
- createdAt
- updatedAt

Each rating must be an integer between 1 and 5. A user can submit one rating per store and update it later.

### Database Relationships

- One user can submit multiple ratings.
- One store can receive multiple ratings.
- A store can be assigned to a store owner.
- Each rating belongs to one user and one store.

## 6. Application Architecture

RateHub follows a client-server architecture.

- **React frontend:** Handles user interfaces, navigation, and API requests.
- **Express.js backend:** Provides REST API endpoints.
- **Prisma ORM:** Handles database queries and relationships.
- **PostgreSQL:** Stores application data.
- **JWT authentication:** Secures authenticated requests.
- **Role-based authorization:** Restricts access according to user roles.

## 7. Backend API Endpoints

### Authentication APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Authenticate a user |
| GET | `/api/auth/me` | Retrieve logged-in user details |
| PUT | `/api/auth/change-password` | Change password |

### Administrator APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/admin/dashboard` | Retrieve dashboard statistics |
| POST | `/api/admin/users` | Create a user |
| GET | `/api/admin/users` | List and filter users |
| GET | `/api/admin/users/:id` | Retrieve user details |
| POST | `/api/admin/stores` | Create a store |
| GET | `/api/admin/stores` | List and filter stores |

### Normal User APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/user/stores` | Browse and search stores |
| POST | `/api/user/stores/:storeId/ratings` | Submit a rating |
| PUT | `/api/user/stores/:storeId/ratings` | Update a rating |

### Store Owner APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/owner/dashboard` | Retrieve store performance |
| GET | `/api/owner/ratings` | View customer ratings |

All protected endpoints require valid authentication and appropriate role authorization.

## 8. Project Structure

```text
ratehub_storing_rating/
│
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   └── schema.prisma
│   │
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── scripts/
│   │   ├── validators/
│   │   └── server.js
│   │
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── public/
│   │   └── screenshots/
│   │
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   ├── auth/
│   │   │   ├── owner/
│   │   │   └── user/
│   │   └── services/
│   │
│   └── package.json
│
└── README.md
```

## 9. Installation and Setup

### Prerequisites

Install the following before running the application:

- Node.js and npm
- PostgreSQL
- Git

### Step 1: Clone the Repository

```bash
git clone https://github.com/priti-pokale/ratehub_storing_rating.git
cd ratehub_storing_rating
```

### Step 2: Configure the Backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder.

Configure the following environment variables:

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/DATABASE_NAME?schema=public"
PORT=5000
JWT_SECRET="replace_with_a_secure_secret"
```

Replace the database credentials and database name with your local PostgreSQL configuration.

Generate the Prisma Client:

```bash
npx prisma generate
```

Apply the existing migrations to a fresh database:

```bash
npx prisma migrate deploy
```

Start the backend:

```bash
npm run dev
```

The backend runs on:

`http://localhost:5000`

### Step 3: Configure the Frontend

Open another terminal from the project root:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend folder:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## 10. Security and Validation

- Passwords are hashed using bcryptjs.
- JWT authentication protects restricted APIs.
- Role-based authorization separates administrator, user, and owner permissions.
- Zod validates incoming request data.
- Environment variables protect database credentials and authentication secrets.
- Passwords are excluded from user API responses.
- A unique user-store rating constraint prevents duplicate ratings.

## 11. Version Control

Git and GitHub are used to maintain source code and development history.

**GitHub Repository:**

https://github.com/priti-pokale/ratehub_storing_rating

## 12. Future Enhancements

- Email notifications.
- Advanced analytics and reporting.
- Store location and map integration.
- Enhanced dashboard visualizations.
- Cloud deployment.
- Automated testing.

## 13. Conclusion

RateHub provides a centralized platform for store discovery, customer feedback, and rating management.

The project demonstrates practical implementation of full-stack development, REST API design, PostgreSQL database management, authentication, authorization, validation, and role-based application development.

