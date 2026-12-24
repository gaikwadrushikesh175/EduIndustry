# EduIndustry

EduIndustry is a project collaboration platform that connects students with industry opportunities through project discovery, applications, and AI-based recommendations.

## Repository Structure

The project is maintained across two branches.

### Main Branch

- `backend/` – Node.js, Express, and MongoDB backend API.
- `frontend/` – Company portal built with React and Vite.
- `admin-dashboard/` – Admin dashboard.
- `ai-matching-engine/` – AI-based matching and recommendation engine.

### Student Frontend Branch

- Student portal built with React and Vite.
- Supports student registration, login, profile management, project exploration, applications, and AI recommendations.

## Technologies Used

- **Frontend:** React, Vite, JavaScript
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **Authentication:** JWT
- **AI:** AI matching and recommendation engine
- **Version Control:** Git and GitHub

## Prerequisites

Install the following before running the project:

- Node.js and npm
- MongoDB Atlas or local MongoDB
- Git

## Setup Instructions

### 1. Clone the Main Repository

```bash
git clone https://github.com/gaikwadrushikesh175/EduIndustry.git
cd EduIndustry
```

### 2. Configure the Backend

```bash
cd backend
npm install
```

Create your environment file:

```bash
copy .env.example .env
```

Update `backend/.env` with your MongoDB connection string and secure credentials.

### 3. Start the Backend

Run database seeding when setting up the project:

```bash
npm run seed
```

Start the development server:

```bash
npm run dev
```

The backend runs on port `5000` by default.

### 4. Start the Company Frontend

Open a new terminal from the repository root:

```bash
cd frontend
npm install
npm run dev
```

### 5. Set Up the Student Frontend

Clone the student branch separately:

```bash
git clone --branch student-frontend https://github.com/gaikwadrushikesh175/EduIndustry.git EduIndustry-student-frontend
```

Open a new terminal inside that folder:

```bash
cd EduIndustry-student-frontend
npm install
npm run dev
```

## Environment Variables

Configure the following variables in `backend/.env`:

- `PORT` – Backend server port.
- `MONGO_URI` – MongoDB connection string.
- `JWT_SECRET` – Secret key for JWT authentication.
- `JWT_EXPIRES_IN` – Token expiration duration.
- `CLIENT_ORIGIN` – Allowed frontend origins.
- `ADMIN_EMAIL` – Admin account email.
- `ADMIN_PASSWORD` – Admin account password.

Never commit `.env` files, passwords, database credentials, or other secrets to GitHub.

## Core Features

- Student registration and authentication.
- Student profile management.
- Company project creation and management.
- Project exploration and applications.
- Application status tracking.
- Company application management.
- AI-powered project recommendations.
- Admin dashboard.

## Important Notes

- The backend and AI matching engine should remain in their respective sibling folders in the