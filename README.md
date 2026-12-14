# RateHub – Store Rating Platform

## 1. Project Overview

RateHub is a full-stack web application that allows users to discover stores, submit ratings, and share feedback. The platform provides role-based access for administrators, normal users, and store owners.

The application is developed using React.js, Node.js, Express.js, PostgreSQL, and Prisma ORM.

## 2. Key Features

### Administrator
- Secure administrator login.
- Dashboard displaying total users, stores, and ratings.
- Create and manage users with different roles.
- Create and manage stores.
- Assign store owners to stores.
- Search, filter, sort, and view user and store information.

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
| Authentication | JWT |
| Password Security | bcryptjs |
| Validation | Zod |
| API Integration | Axios |
| Version Control | Git, GitHub |

## 4. Database Design

The application uses three main database entities:

### User
Stores user information, including name, email, password, address, and role.

Supported roles:
- ADMIN
- USER
- OWNER

### Store
Stores store information, including name, email, address, and assigned owner.

### Rating
Stores customer ratings associated with users and stores.

Each rating is an integer between 1 and 5. A user can submit one rating per store and update it later.

## 5. Application Architecture

The application follows a client-server architecture.

- React frontend handles the user interface and navigation.
- Express.js backend provides REST APIs.
- Prisma ORM communicates with PostgreSQL.
- JWT provides authenticated access to protected endpoints.
- Role-based middleware restricts access according to user roles.

## 6. Backend API Endpoints

### Authentication

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Authenticate a user |
| GET | `/api/auth/me` | Retrieve logged-in user |
| PUT | `/api/auth/change-password` | Change password |

### Administrator

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/admin/dashboard` | Dashboard statistics |
| POST | `/api/admin/users` | Create a user |
| GET | `/api/admin/users` | List and filter users |
| GET | `/api/admin/users/:id` | View user details |
| POST | `/api/admin/stores` | Create a store |
| GET | `/api/admin/stores` | List and filter stores |

### Normal User

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/user/stores` | Browse and search stores |
| POST | `/api/user/stores/:storeId/ratings` | Submit a rating |
| PUT | `/api/user/stores/:storeId/ratings` | Update a rating |

### Store Owner

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/owner/dashboard` | View store performance |
| GET | `/api/owner/ratings` | View customer ratings |

## 7. Project Structure

```text
ratehub_storing_rating/
│
├── backend/
│   ├── prisma/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── scripts/
│   │   └── validators/
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   └── services/
│   └── package.json
│
└── README.md
```

## 8. Installation and Setup

### Prerequisites

- Node.js and npm
- PostgreSQL
- Git

### Clone the repository

```bash
git clone https://github.com/priti-pokale/ratehub_storing_rating.git
cd ratehub_storing_rating
```

### Backend setup

```bash
cd backend
npm install
```

Configure the backend `.env` file with the PostgreSQL connection string, port, and JWT secret.

Example:

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/DATABASE_NAME?schema=public"
PORT=5000
JWT_SECRET="replace_with_a_secure_secret"
```

Generate the Prisma client:

```bash
npx prisma generate
```

Start the backend:

```bash
npm run dev
```

### Frontend setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a frontend `.env` file:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## 9. Security and Validation

- Passwords are hashed using bcryptjs.
- JWT authentication protects restricted APIs.
- Role-based authorization separates administrator, user, and owner permissions.
- Input validation is performed using Zod.
- Environment variables are used for database credentials and authentication secrets.
- Passwords are excluded from user API responses.

## 10. Version Control

Git and GitHub are used to maintain the project source code and development history.

Repository: https://github.com/priti-pokale/ratehub_storing_rating

## 11. Future Enhancements

- Email notifications.
- Advanced analytics and reporting.
- Store location and map integration.
- Enhanced dashboard visualizations.
- Deployment to a cloud hosting platform.

## 12. Conclusion

RateHub provides a centralized platform for store discovery and customer feedback. It demonstrates full-stack development, REST API design, database management, authentication, authorization, and role-based application development.
