# DevFlow Lite

AI-Powered DevSecOps Workflow Management Platform built using Java, Spring Boot, React.js, JWT Authentication, REST APIs, and MySQL.

## Preview

![Admin Dashboard](screenshots/admin-dashboard.png)

## 📋 Table of Contents

1. [Project Overview](#project-overview)
2. [Tech Stack](#tech-stack)
3. [Folder Structure](#folder-structure)
4. [Setup & Run Instructions](#setup--run-instructions)
5. [API Documentation](#api-documentation)
6. [Architecture Explained](#architecture-explained)
7. [JWT Authentication Flow](#jwt-authentication-flow)
8. [RBAC Implementation](#rbac-implementation)
9. [Database Relationships](#database-relationships)
10. [Deployment Workflow State Machine](#deployment-workflow-state-machine)
11. [Screenshots](#screenshots)

---

## Project Overview

DevFlow Lite centralizes deployment coordination for software teams. Instead of tracking deployments across Slack, Jira, and spreadsheets, teams use one platform to:

- Submit deployment requests (Developers)
- Approve/reject/track deployments (Admins)
- View audit history for every status change
- Receive in-app notifications on deployment updates
- Analyze team-wide deployment health via the dashboard

---

## Tech Stack

| Layer     | Technology                              |
|-----------|-----------------------------------------|
| Backend   | Java 21, Spring Boot 3.2, Spring Security, Spring Data JPA |
| Auth      | JWT (jjwt 0.12), BCrypt                 |
| Database  | MySQL 8                                 |
| Build     | Maven                                   |
| Frontend  | React 18, React Router v6, Axios        |
| Styling   | Tailwind CSS                            |

---

## Folder Structure

```
devflow-lite/
├── backend/
│   ├── pom.xml
│   └── src/main/java/com/devflow/
│       ├── DevflowLiteApplication.java
│       ├── config/
│       │   └── SecurityConfig.java          # Spring Security + CORS + JWT filter chain
│       ├── controller/
│       │   ├── AuthController.java          # POST /api/auth/register, /login
│       │   ├── DeploymentController.java    # CRUD + review endpoints
│       │   ├── DashboardController.java     # GET /api/dashboard
│       │   ├── NotificationController.java  # GET/PUT /api/notifications
│       │   └── AuditController.java         # GET /api/admin/audit-logs
│       ├── service/
│       │   ├── AuthService.java
│       │   ├── DeploymentService.java       # Core business logic + state machine
│       │   ├── AuditLogService.java
│       │   ├── NotificationService.java
│       │   └── DashboardService.java
│       ├── repository/
│       │   ├── UserRepository.java
│       │   ├── DeploymentRequestRepository.java
│       │   ├── AuditLogRepository.java
│       │   └── NotificationRepository.java
│       ├── entity/
│       │   ├── User.java
│       │   ├── DeploymentRequest.java
│       │   ├── AuditLog.java
│       │   ├── Notification.java
│       │   ├── Role.java                    # ADMIN, DEVELOPER
│       │   ├── DeploymentStatus.java        # PENDING, APPROVED, REJECTED, DEPLOYED, FAILED
│       │   ├── Environment.java             # DEV, QA, UAT, PROD
│       │   └── NotificationType.java
│       ├── dto/
│       │   ├── request/
│       │   │   ├── AuthRequest.java         # Register + Login DTOs
│       │   │   └── DeploymentRequestDTO.java# Create + Update + Review DTOs
│       │   └── response/
│       │       ├── AuthResponse.java
│       │       ├── DeploymentResponse.java
│       │       ├── AuditLogResponse.java
│       │       ├── NotificationResponse.java
│       │       └── DashboardResponse.java
│       ├── security/
│       │   ├── JwtUtils.java               # Token generation + validation
│       │   ├── JwtAuthFilter.java          # Per-request JWT interceptor
│       │   └── UserDetailsServiceImpl.java # Loads user from DB for Spring Security
│       └── exception/
│           ├── GlobalExceptionHandler.java  # @RestControllerAdvice
│           ├── ResourceNotFoundException.java
│           ├── UnauthorizedActionException.java
│           └── BadRequestException.java
│
├── frontend/
│   ├── package.json
│   ├── tailwind.config.js
│   └── src/
│       ├── App.jsx                          # Route definitions
│       ├── index.js / index.css
│       ├── context/
│       │   └── AuthContext.jsx              # Global auth state (JWT + user)
│       ├── services/
│       │   └── api.js                       # Axios instance + all API calls
│       ├── components/shared/
│       │   ├── Layout.jsx                   # Sidebar + Outlet wrapper
│       │   ├── Sidebar.jsx                  # Navigation with role-based items
│       │   ├── ProtectedRoute.jsx           # Route guard
│       │   └── StatusBadge.jsx              # Color-coded status chip
│       └── pages/
│           ├── LoginPage.jsx
│           ├── RegisterPage.jsx
│           ├── DashboardPage.jsx
│           ├── DeploymentListPage.jsx
│           ├── DeploymentFormPage.jsx       # Create + Edit
│           ├── DeploymentDetailPage.jsx
│           ├── AdminApprovalPanel.jsx
│           ├── AuditLogsPage.jsx
│           └── NotificationsPage.jsx
│
└── docs/
    ├── schema.sql                           # MySQL DDL
    ├── seed-data.sql                        # Sample data
    ├── DevFlowLite.postman_collection.json  # Postman API tests
    └── README.md
```

---

## Setup & Run Instructions

### Prerequisites

- Java 21
- Maven 3.9+
- MySQL 8
- Node.js 18+ and npm
- Git

### 1. Database Setup

```sql
-- In MySQL:
CREATE DATABASE devflow_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Run the schema (Hibernate will also auto-create on first run):
-- source docs/schema.sql

-- Load seed data:
-- source docs/seed-data.sql
```

### 2. Backend Setup

```bash
cd backend

# Edit database credentials:
# src/main/resources/application.properties
# → spring.datasource.username=root
# → spring.datasource.password=your_password

# Build and run:
mvn spring-boot:run

# OR build JAR then run:
mvn clean package -DskipTests
java -jar target/devflow-lite-1.0.0.jar
```

Backend starts on **http://localhost:8080**

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies:
npm install

# Install Tailwind:
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p

# Start dev server:
npm start
```

Frontend starts on **http://localhost:3000**

### Demo Accounts (after loading seed data)

| Username     | Password    | Role      |
|--------------|-------------|-----------|
| admin_alice  | password123 | ADMIN     |
| admin_bob    | password123 | ADMIN     |
| dev_charlie  | password123 | DEVELOPER |
| dev_diana    | password123 | DEVELOPER |
| dev_evan     | password123 | DEVELOPER |

---

## API Documentation

### Base URL: `http://localhost:8080/api`

All protected routes require: `Authorization: Bearer <jwt_token>`

### Auth Endpoints (Public)

| Method | Endpoint         | Description           | Auth |
|--------|------------------|-----------------------|------|
| POST   | /auth/register   | Register new user     | None |
| POST   | /auth/login      | Login, returns JWT    | None |

**Register Request:**
```json
{
  "username": "john_dev",
  "fullName": "John Developer",
  "email": "john@example.com",
  "password": "password123",
  "role": "DEVELOPER"
}
```

**Login Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "type": "Bearer",
  "userId": 3,
  "username": "dev_charlie",
  "fullName": "Charlie Dev",
  "role": "DEVELOPER"
}
```

### Deployment Endpoints

| Method | Endpoint                      | Description                    | Role         |
|--------|-------------------------------|--------------------------------|--------------|
| GET    | /deployments                  | All deployments                | ADMIN        |
| GET    | /deployments/my               | Current user's deployments     | Any          |
| GET    | /deployments/:id              | Single deployment              | Any          |
| POST   | /deployments                  | Create deployment request      | DEV + ADMIN  |
| PUT    | /deployments/:id              | Update (PENDING only)          | Creator only |
| DELETE | /deployments/:id              | Delete (PENDING only)          | Creator only |
| POST   | /deployments/:id/review       | Approve/reject/update status   | ADMIN        |
| GET    | /deployments/:id/audit-logs   | Audit trail for deployment     | Any          |

**Create Deployment Request:**
```json
{
  "projectName": "Payment Service",
  "versionNumber": "v2.1.0",
  "deploymentNotes": "Added Stripe integration. Includes DB migration.",
  "targetEnvironment": "PROD"
}
```

**Review Deployment (Admin):**
```json
{
  "status": "APPROVED",
  "reviewNotes": "Approved after successful UAT. Deploy in maintenance window."
}
```

### Dashboard

| Method | Endpoint    | Description          | Role |
|--------|-------------|----------------------|------|
| GET    | /dashboard  | Deployment analytics | Any  |

**Response:**
```json
{
  "totalDeployments": 12,
  "pendingDeployments": 3,
  "approvedDeployments": 2,
  "rejectedDeployments": 1,
  "deployedDeployments": 5,
  "failedDeployments": 1,
  "unreadNotifications": 4
}
```

### Notifications

| Method | Endpoint                      | Description          | Role |
|--------|-------------------------------|----------------------|------|
| GET    | /notifications                | All notifications    | Any  |
| GET    | /notifications/unread-count   | Badge count          | Any  |
| PUT    | /notifications/mark-all-read  | Mark all read        | Any  |
| PUT    | /notifications/:id/read       | Mark one read        | Any  |

### Admin

| Method | Endpoint            | Description         | Role  |
|--------|---------------------|---------------------|-------|
| GET    | /admin/audit-logs   | All platform logs   | ADMIN |

---

## Architecture Explained

### Request Lifecycle

```
Browser (React)
    │  HTTP Request + JWT Header
    ▼
JwtAuthFilter (Spring Security Filter)
    │  Validates token, sets SecurityContext
    ▼
DispatcherServlet
    │  Routes to correct controller
    ▼
@RestController (Controller Layer)
    │  Validates request body (@Valid)
    │  Extracts current user (@AuthenticationPrincipal)
    ▼
@Service (Service Layer)
    │  Business logic + authorization checks
    │  Transaction management (@Transactional)
    ▼
@Repository (Repository Layer)
    │  JPA queries to MySQL
    ▼
MySQL Database
    │  Returns entity
    ▼
Service → maps to DTO
    │
Controller → ResponseEntity<DTO>
    │  JSON serialization
    ▼
Browser receives JSON response
```

---

## JWT Authentication Flow

```
1. User submits login form (username + password)

2. POST /api/auth/login → AuthController.login()
   └── AuthService.login()
       └── AuthenticationManager.authenticate()
           └── UserDetailsServiceImpl.loadUserByUsername()
               └── Loads User from DB
           └── BCryptPasswordEncoder.matches() → verifies password
       └── JwtUtils.generateToken() → creates signed JWT
   └── Returns LoginResponse { token, userId, role, ... }

3. Frontend stores token in localStorage
   localStorage.setItem('devflow_token', token)

4. Every subsequent request:
   axios.interceptors.request → adds "Authorization: Bearer <token>"

5. Backend – JwtAuthFilter (runs before every request):
   a. Extracts token from Authorization header
   b. JwtUtils.extractUsername(token)
   c. UserDetailsService.loadUserByUsername()
   d. JwtUtils.validateToken(token, userDetails)
   e. If valid → SecurityContextHolder.setAuthentication(...)
   f. Controller receives @AuthenticationPrincipal UserDetails

6. On 401 → axios response interceptor clears localStorage + redirects to /login
```

---

## RBAC Implementation

### Backend (Spring Security)

```java
// SecurityConfig.java – URL-level rules
.authorizeHttpRequests(auth -> auth
    .requestMatchers("/api/auth/**").permitAll()
    .requestMatchers("/api/admin/**").hasRole("ADMIN")
    .requestMatchers(HttpMethod.POST, "/api/deployments").hasAnyRole("DEVELOPER","ADMIN")
    .anyRequest().authenticated()
)

// Controller – method-level rules via @PreAuthorize
@PostMapping("/{id}/review")
@PreAuthorize("hasRole('ADMIN')")
public ResponseEntity<DeploymentResponse> reviewDeployment(...) { ... }
```

Spring Security checks `ROLE_ADMIN` / `ROLE_DEVELOPER` granted authorities,
set in `UserDetailsServiceImpl` from the `User.role` field.

### Frontend (React)

```jsx
// ProtectedRoute.jsx – role-gated routes
<Route element={<ProtectedRoute requiredRole="ADMIN" />}>
  <Route path="/admin/approvals" element={<AdminApprovalPanel />} />
</Route>

// Sidebar – role-based navigation items
const navItems = [
  { to: '/admin/approvals', roles: ['ADMIN'] },   // Only shown to admins
  { to: '/new-deployment',  roles: ['DEVELOPER', 'ADMIN'] },
];
```

---

## Database Relationships

```
users (1) ──────────────────── (N) deployment_requests
  │           created_by_user_id FK
  │
users (1) ──────────────────── (N) deployment_requests
              reviewed_by_user_id FK (nullable)

users (1) ──────────────────── (N) audit_logs
              performed_by_user_id FK

users (1) ──────────────────── (N) notifications
              user_id FK

deployment_requests (1) ─────── (N) audit_logs
              deployment_request_id FK

deployment_requests (1) ─────── (N) notifications
              deployment_request_id FK
```

---

## Deployment Workflow State Machine

```
                  ┌─────────┐
                  │ PENDING │  ← All new requests start here
                  └────┬────┘
           ┌───────────┼───────────┐
           ▼                       ▼
      ┌──────────┐           ┌──────────┐
      │ APPROVED │           │ REJECTED │  ← Terminal state
      └────┬─────┘           └──────────┘
           │
     ┌─────┴──────┐
     ▼            ▼
┌──────────┐  ┌──────────┐
│ DEPLOYED │  │ REJECTED │
└────┬─────┘  └──────────┘
     │
     ▼
┌────────┐
│ FAILED │  ← Terminal state
└────────┘
```

Each transition is validated in `DeploymentService.validateStatusTransition()`.
Every transition creates an `AuditLog` entry and a `Notification` for the developer.

---

## Running Postman Tests

1. Open Postman
2. Import `docs/DevFlowLite.postman_collection.json`
3. Run "Login (Admin) – Save Token" first → token auto-saved to collection variable
4. Run "Login (Developer) – Save Token" → dev token saved
5. All other requests use `{{adminToken}}` or `{{devToken}}` automatically


# Screenshots

## Login Page
![Login Page](screenshots/login-page.png)

## Registration Page
![Registration Page](screenshots/registration-page.png)

## Developer Dashboard
![Developer Dashboard](screenshots/developer-dashboard.png)

## Admin Dashboard
![Admin Dashboard](screenshots/admin-dashboard.png)

## Deployment Request
![Deployment Request](screenshots/deployment-request.png)

## Deployments List
![Deployments List](screenshots/deployments-list.png)

## Admin Approval Panel
![Admin Approval Panel](screenshots/admin-approval-panel.png)

## Audit Logs
![Audit Logs](screenshots/audit-logs.png)