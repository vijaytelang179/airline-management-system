# ✈️ Airline Management System

A full-stack airline booking platform built with **Spring Boot**, **React**, and **MySQL** — supporting flight search, multi-passenger seat booking, PDF ticket generation, and a complete admin dashboard.

## 🔗 Live Links

| | |
|---|---|
| **Live App** | [airline-management-system-tau.vercel.app](https://airline-management-system-tau.vercel.app) |
| **Backend API** | [airline-backend-eguu.onrender.com](https://airline-backend-eguu.onrender.com) |
| **Source Code** | [github.com/vijaytelang179/airline-management-system](https://github.com/vijaytelang179/airline-management-system) |

> **Note:** The backend is hosted on Render's free tier, which spins down after periods of inactivity. The first request after idle time may take 30–60 seconds while the server wakes up — subsequent requests are fast.

## 📸 Screenshots

<!-- Add screenshots here, e.g.: -->
<!-- ![Home Page](screenshots/home.png) -->
<!-- ![Seat Selection](screenshots/seats.png) -->
<!-- ![Admin Dashboard](screenshots/admin.png) -->

## ✨ Features

### User
- Register / Login with JWT-based authentication
- Search flights by source, destination, date, and passenger count
- Autocomplete airport/city search
- Visual seat map with real-time seat class (Business/Economy) and availability
- Multi-passenger booking in a single transaction (name + age per passenger)
- Downloadable PDF ticket generated on successful booking
- Booking history with cancellation (auto-releases the seat)

### Admin
- Add new flights (auto-generates seat inventory)
- View all flights with live seat availability
- View all bookings with passenger name and amount paid
- Role-based access control — admin routes are protected separately from user routes

### System
- Scheduled job automatically recycles expired flights (pushes departure dates forward) while preserving flights with active bookings for accurate history
- Global exception handling with clean, consistent error responses
- Stateless JWT authentication — no server-side session storage

## 🛠️ Tech Stack

**Backend**
- Java 21, Spring Boot 4.1
- Spring Security + JWT (jjwt)
- Spring Data JPA / Hibernate
- MySQL (Aiven, cloud-hosted)
- Maven

**Frontend**
- React 18 (Vite)
- React Router
- Axios
- jsPDF (client-side ticket generation)
- lucide-react (icons)

**Deployment**
- Backend: [Render](https://render.com) (Docker)
- Frontend: [Vercel](https://vercel.com)
- Database: [Aiven](https://aiven.io) (MySQL, free tier)

## 🏗️ Architecture

```
┌─────────────────┐        HTTPS/REST        ┌──────────────────┐        JDBC/SSL        ┌─────────────┐
│  React Frontend │ ───────────────────────▶ │  Spring Boot API │ ──────────────────────▶ │ MySQL (Aiven)│
│    (Vercel)     │ ◀─────────────────────── │    (Render)      │ ◀────────────────────── │             │
└─────────────────┘      JWT Bearer Token     └──────────────────┘                        └─────────────┘
```

**Database schema:** `users` → `bookings` → `passengers` → `seats` ← `flights`

Each booking can have multiple passengers, each assigned to a distinct seat — supporting group bookings in a single atomic transaction (if any seat in the group is already taken, the entire booking rolls back).

## 📁 Project Structure

```
airline-management-system/
├── airlinebackend/          # Spring Boot backend
│   ├── src/main/java/com/airline/airlinebackend/
│   │   ├── config/          # Security & CORS configuration
│   │   ├── controller/      # REST endpoints
│   │   ├── service/         # Business logic
│   │   ├── repository/      # Spring Data JPA interfaces
│   │   ├── entity/          # JPA entities
│   │   ├── dto/             # Request/response objects
│   │   ├── security/        # JWT filter & utilities
│   │   └── exception/       # Global exception handling
│   └── Dockerfile
└── airline-frontend/         # React frontend
    └── src/
        ├── pages/            # Route-level components
        ├── components/       # Reusable UI components
        ├── context/          # Auth context (React Context API)
        ├── services/         # Axios API client
        └── routes/           # Protected route wrapper
```

## 🚀 Running Locally

### Prerequisites
- Java 21 (JDK)
- Node.js 18+ and npm
- MySQL 8+ (local) or a cloud MySQL instance

### Backend Setup

```bash
cd airlinebackend
```

Create `src/main/resources/application-local.properties`:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/airline_management_system?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
spring.datasource.username=root
spring.datasource.password=YOUR_MYSQL_PASSWORD
```

Run:
```bash
./mvnw spring-boot:run
```
The API starts on `http://localhost:8080`. Hibernate auto-creates all tables on first run.

### Frontend Setup

```bash
cd airline-frontend
npm install
npm run dev
```
The app starts on `http://localhost:5173`.

> Update `src/services/api.js` to point `baseURL` back to `http://localhost:8080/api` when running locally.

## 🔑 API Overview

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/flights/search` | Public |
| GET | `/api/seats/flight/{id}` | Public |
| POST | `/api/bookings` | Authenticated |
| GET | `/api/bookings/my-bookings` | Authenticated |
| PUT | `/api/bookings/{id}/cancel` | Authenticated |
| POST | `/api/flights/admin/add` | Admin only |
| GET | `/api/admin/bookings` | Admin only |
| GET | `/api/admin/users` | Admin only |

## 📄 License

This project was built as a learning/portfolio project and is free to use as a reference.

---

Built by Vijay Telang
