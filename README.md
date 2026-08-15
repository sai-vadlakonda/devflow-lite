# DevFlow

AI-Powered DevSecOps Workflow Management Platform built using **Java, Spring Boot, Spring Security, React.js, JWT Authentication, REST APIs, JPA/Hibernate, and MySQL**.

DevFlow is a full-stack deployment workflow management platform designed to centralize software deployment requests, approval processes, audit tracking, notifications, and deployment analytics.

It provides a structured workflow for managing deployments across **DEV, QA, UAT, and PROD** environments while enforcing authentication, role-based authorization, workflow validation, and auditability.

---

## 📋 Table of Contents

1. [Project Overview](#project-overview)
2. [Problem Statement](#problem-statement)
3. [Solution](#solution)
4. [Key Features](#key-features)
5. [How DevFlow Works](#how-devflow-works)
6. [Deployment Workflow](#deployment-workflow)
7. [User Roles](#user-roles)
8. [Real-World Use Cases](#real-world-use-cases)
9. [Tech Stack](#tech-stack)
10. [Project Structure](#project-structure)
11. [System Architecture](#system-architecture)
12. [Authentication and Security](#authentication-and-security)
13. [JWT Authentication Flow](#jwt-authentication-flow)
14. [RBAC Implementation](#rbac-implementation)
15. [Database Design](#database-design)
16. [REST API Documentation](#rest-api-documentation)
17. [Setup and Installation](#setup-and-installation)
18. [Running the Application](#running-the-application)
19. [Demo Accounts](#demo-accounts)
20. [Postman API Testing](#postman-api-testing)
21. [Engineering Highlights](#engineering-highlights)
22. [Future Enhancements](#future-enhancements)
23. [License](#license)

---

# Project Overview

Modern software teams often coordinate deployments using multiple tools such as communication platforms, issue trackers, spreadsheets, and manual approval processes.

This can make it difficult to answer important questions:

- Who requested a deployment?
- Which environment is being targeted?
- Who approved or rejected the deployment?
- What is the current deployment status?
- Who performed a specific action?
- What happened during the deployment lifecycle?
- Which deployments are currently pending?
- How healthy is the deployment pipeline?

**DevFlow** addresses these challenges by providing a centralized platform for deployment lifecycle management.

The platform allows developers to submit deployment requests while administrators review, approve, reject, and monitor those requests through a controlled workflow.

Every important workflow transition is recorded through an audit trail, while notifications keep users informed about deployment updates.

---

# Problem Statement

Software deployment processes can become difficult to manage when different activities are distributed across multiple tools.

Common challenges include:

- Manual deployment approvals
- Lack of centralized deployment visibility
- Unclear ownership of deployment requests
- Difficulty tracking deployment history
- Limited authorization controls
- Invalid or uncontrolled status transitions
- Lack of auditability
- Manual communication of deployment updates
- Limited deployment analytics

DevFlow solves these problems by bringing deployment coordination, authorization, workflow management, auditing, notifications, and analytics into a single application.

---

# Solution

DevFlow introduces a centralized deployment lifecycle where:

1. Developers submit deployment requests.
2. Requests are associated with a target environment.
3. Administrators review deployment requests.
4. Administrators approve or reject requests.
5. Backend services validate deployment state transitions.
6. Important workflow actions are recorded in audit logs.
7. Relevant users receive notifications.
8. Dashboard analytics provide deployment visibility.

This creates a structured, secure, and traceable deployment process.

---

# Key Features

## Deployment Management

- Create deployment requests
- View deployment requests
- Update pending deployment requests
- Delete pending deployment requests
- View deployment details
- Track deployment status
- Target specific environments
- Monitor deployment history

Supported environments:

```text
DEV
QA
UAT
PROD

Approval Workflow

Administrators can:

Review deployment requests
Approve deployments
Reject deployments
Update deployment status
Add review notes
Monitor deployment activity

Developers can:

Create deployment requests
View their deployments
Update pending requests
Track deployment status
View deployment audit history
Receive deployment notifications
Audit Trail

DevFlow maintains an audit history for important deployment activities.

Audit records capture:

Deployment actions
Status changes
Approval actions
Rejection actions
User performing the action
Associated deployment request
Timestamp of the operation

This provides traceability throughout the deployment lifecycle.

Notifications

The notification system keeps users informed about important deployment events.

Users can:

View notifications
Check unread notification count
Mark individual notifications as read
Mark all notifications as read

Notifications are generated when relevant deployment workflow events occur.

Deployment Dashboard

The dashboard provides centralized visibility into deployment activity.

It tracks metrics such as:

Total deployments
Pending deployments
Approved deployments
Rejected deployments
Deployed requests
Failed deployments
Unread notifications

Example dashboard response:

{
  "totalDeployments": 12,
  "pendingDeployments": 3,
  "approvedDeployments": 2,
  "rejectedDeployments": 1,
  "deployedDeployments": 5,
  "failedDeployments": 1,
  "unreadNotifications": 4
}
Authentication

DevFlow uses secure authentication based on:

JWT
Spring Security
BCrypt password hashing
Authentication filters
Protected REST endpoints

Authentication is stateless and token-based.

Role-Based Access Control

The application supports two primary roles:

ADMIN

Administrators can:

Review deployment requests
Approve deployments
Reject deployments
Update deployment status
View platform-wide deployment information
Access administrative audit logs
Monitor deployment activity
DEVELOPER

Developers can:

Create deployment requests
View their deployments
Update pending deployments
Track deployment status
View deployment-specific audit history
Receive notifications

Authorization is enforced through both backend security rules and frontend route protection.

How DevFlow Works

The overall workflow can be summarized as:

Developer
    |
    | Create Deployment Request
    v
+----------------------+
|       PENDING        |
+----------+-----------+
           |
           | Admin Review
           v
     +-----+------+
     |            |
     v            v
+---------+   +----------+
| APPROVED|   | REJECTED |
+----+----+   +----------+
     |
     v
+----------+
| DEPLOYED |
+----+-----+
     |
     v
+----------+
|  FAILED  |
+----------+

Every state transition is validated by the backend before the status is updated.

Each important transition creates:

An audit log
A notification for the relevant developer
Deployment Workflow

Every new deployment request starts in:

PENDING

Administrators can review the request and move it through valid workflow states.

Supported transitions include:

PENDING → APPROVED
PENDING → REJECTED


APPROVED → DEPLOYED
APPROVED → REJECTED


DEPLOYED → FAILED

Terminal states include:

REJECTED
FAILED

The deployment workflow is implemented as a state machine inside:

DeploymentService.java

Each transition is validated before being persisted.

Every valid transition creates an:

AuditLog

and an associated:

Notification

for the relevant developer.

User Roles
Role	Capabilities
ADMIN	Review, approve, reject, monitor deployments, access audit logs
DEVELOPER	Create, update, and track deployments, view audit history, receive notifications
Real-World Use Cases
1. Software Release Management

Development teams can submit deployment requests for new application releases and track them through an approval lifecycle.

2. Production Deployment Approval

Before deploying an application to production, a developer can submit a deployment request for administrative review.

Administrators can approve or reject the request based on release readiness.

3. Multi-Environment Deployment Tracking

Teams can track deployments across multiple environments:

DEV → QA → UAT → PROD

This provides visibility into the environment targeted by each deployment request.

4. Deployment Auditability

Organizations can maintain a complete history of deployment activities and identify which users performed specific workflow actions.

This can support:

Internal auditing
Release tracking
Operational troubleshooting
Accountability
Deployment investigation
5. Team Deployment Monitoring

The dashboard provides deployment metrics that help teams monitor:

Pending deployments
Approved releases
Completed deployments
Failed deployments
Notification activity
Tech Stack
Backend
Technology	Purpose
Java 21	Backend programming language
Spring Boot 3.2	Application framework
Spring Security	Authentication and authorization
Spring Data JPA	Data persistence
Hibernate	ORM
JWT	Stateless authentication
BCrypt	Password hashing
Maven	Build and dependency management
Frontend
Technology	Purpose
React 18	User interface
React Router v6	Client-side routing
Axios	HTTP communication
Tailwind CSS	UI styling
Database
MySQL 8
Project Structure

The public project is branded as DevFlow, while the current internal source structure retains the existing devflow-lite directory and application class names.

devflow-lite/
│       │
│       ├── repository/
│       │   ├── UserRepository.java
│       │   ├── DeploymentRequestRepository.java
│       │   ├── AuditLogRepository.java
│       │   └── NotificationRepository.java
│       │
│       ├── entity/
│       │   ├── User.java
│       │   ├── DeploymentRequest.java
│       │   ├── AuditLog.java
│       │   ├── Notification.java
│       │   ├── Role.java
│       │   ├── DeploymentStatus.java
│       │   ├── Environment.java
│       │   └── NotificationType.java
│       │
│       ├── dto/
│       │   ├── request/
│       │   │   ├── AuthRequest.java
│       │   │   └── DeploymentRequestDTO.java
│       │   │
│       │   └── response/
│       │       ├── AuthResponse.java
│       │       ├── DeploymentResponse.java
│       │       ├── AuditLogResponse.java
│       │       ├── NotificationResponse.java
│       │       └── DashboardResponse.java
│       │
│       ├── security/
│       │   ├── JwtUtils.java
│       │   ├── JwtAuthFilter.java
│       │   └── UserDetailsServiceImpl.java
│       │
│       └── exception/
│           ├── GlobalExceptionHandler.java
│           ├── ResourceNotFoundException.java
│           ├── UnauthorizedActionException.java
│           └── BadRequestException.java
│
├── frontend/
│   ├── package.json
│   ├── tailwind.config.js
│   │
│   └── src/
│       ├── App.jsx
│       ├── index.js
│       ├── index.css
│       │
│       ├── context/
│       │   └── AuthContext.jsx
│       │
│       ├── services/
│       │   └── api.js
│       │
│       ├── components/
│       │   └── shared/
│       │       ├── Layout.jsx
│       │       ├── Sidebar.jsx
│       │       ├── ProtectedRoute.jsx
│       │       └── StatusBadge.jsx
│       │
│       └── pages/
│           ├── LoginPage.jsx
│           ├── RegisterPage.jsx
│           ├── DashboardPage.jsx
│           ├── DeploymentListPage.jsx
│           ├── DeploymentFormPage.jsx
│           ├── DeploymentDetailPage.jsx
│           ├── AdminApprovalPanel.jsx
│           ├── AuditLogsPage.jsx
│           └── NotificationsPage.jsx
│
└── docs/
    ├── schema.sql
    ├── seed-data.sql
    ├── DevFlowLite.postman_collection.json
    └── README.md
System Architecture

DevFlow follows a layered full-stack architecture.

                    +----------------------+
                    |       React.js       |
                    |      Frontend UI     |
                    +----------+-----------+
                               |
                               | HTTP / JSON
                               | JWT
                               v
                    +----------------------+
                    |    Spring Security   |
                    |    JWT Auth Filter   |
                    +----------+-----------+
                               |
                               v
                    +----------------------+
                    |   Controller Layer   |
                    |      REST APIs       |
                    +----------+-----------+
                               |
                               v
                    +----------------------+
                    |    Service Layer     |
                    |   Business Logic     |
                    | Authorization Rules  |
                    | Transaction Handling |
                    +----------+-----------+
                               |
                               v
                    +----------------------+
                    |  Repository Layer    |
                    |    Spring Data JPA   |
                    +----------+-----------+
                               |
                               v
                    +----------------------+
                    |       MySQL 8        |
                    |       Database       |
                    +----------------------+
Authentication and Security

DevFlow implements stateless authentication using JSON Web Tokens.

The security architecture includes:

Spring Security
JWT authentication
BCrypt password hashing
JWT request filtering
Protected REST endpoints
Role-based authorization
Frontend route protection
JWT Authentication Flow
1. User submits username and password
                |
                v
2. POST /api/auth/login
                |
                v
3. AuthController
                |
                v
4. AuthService
                |
                v
5. AuthenticationManager
                |
                v
6. UserDetailsServiceImpl
                |
                v
7. User loaded from MySQL
                |
                v
8. BCrypt password verification
                |
                v
9. JwtUtils generates signed JWT
                |
                v
10. Token returned to frontend

For subsequent requests:

React Frontend
      |
      | Authorization: Bearer <JWT>
      v
JwtAuthFilter
      |
      | Validate token
      v
SecurityContext
      |
      v
Controller
      |
      v
Service
      |
      v
Repository
      |
      v
MySQL

The frontend stores the authenticated session token and Axios automatically attaches the token to protected requests.

RBAC Implementation

DevFlow implements Role-Based Access Control using Spring Security.

Backend Authorization

URL-level authorization:

.authorizeHttpRequests(auth -> auth
    .requestMatchers("/api/auth/**").permitAll()
    .requestMatchers("/api/admin/**").hasRole("ADMIN")
    .requestMatchers(HttpMethod.POST, "/api/deployments")
        .hasAnyRole("DEVELOPER", "ADMIN")
    .anyRequest().authenticated()
)

Method-level authorization:

@PreAuthorize("hasRole('ADMIN')")

Administrators and developers receive different permissions based on their assigned role.

Frontend Authorization

The React application uses protected routes for role-specific pages.

Example:

<Route element={<ProtectedRoute requiredRole="ADMIN" />}>
    <Route
        path="/admin/approvals"
        element={<AdminApprovalPanel />}
    />
</Route>

The navigation menu also displays role-specific options.

Database Design

DevFlow uses a relational MySQL database.

Primary entities include:

User
DeploymentRequest
AuditLog
Notification
Database Relationships
users (1) ──────────────────── (N) deployment_requests
              created_by_user_id FK


users (1) ──────────────────── (N) deployment_requests
              reviewed_by_user_id FK


users (1) ──────────────────── (N) audit_logs
              performed_by_user_id FK


users (1) ──────────────────── (N) notifications
              user_id FK


deployment_requests (1) ─────── (N) audit_logs
              deployment_request_id FK


deployment_requests (1) ─────── (N) notifications
              deployment_request_id FK

This relational model maintains relationships between users, deployment requests, audit records, and notifications.

REST API Documentation

Base URL:

http://localhost:8080/api

Protected endpoints require:

Authorization: Bearer <jwt_token>
Authentication Endpoints
Method	Endpoint	Description	Access
POST	/auth/register	Register a new user	Public
POST	/auth/login	Authenticate and receive JWT	Public
Register Request
{
  "username": "john_dev",
  "fullName": "John Developer",
  "email": "john@example.com",
  "password": "password123",
  "role": "DEVELOPER"
}
Login Response
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "type": "Bearer",
  "userId": 3,
  "username": "dev_charlie",
  "fullName": "Charlie Dev",
  "role": "DEVELOPER"
}
Deployment Endpoints
Method	Endpoint	Description	Access
GET	/deployments	View all deployments	ADMIN
GET	/deployments/my	View current user's deployments	Authenticated
GET	/deployments/:id	View deployment details	Authenticated
POST	/deployments	Create deployment request	DEVELOPER / ADMIN
PUT	/deployments/:id	Update pending deployment	Creator
DELETE	/deployments/:id	Delete pending deployment	Creator
POST	/deployments/:id/review	Approve/reject/update status	ADMIN
GET	/deployments/:id/audit-logs	View deployment audit trail	Authenticated
Create Deployment Request
{
  "projectName": "Payment Service",
  "versionNumber": "v2.1.0",
  "deploymentNotes": "Added Stripe integration. Includes DB migration.",
  "targetEnvironment": "PROD"
}
Review Deployment
{
  "status": "APPROVED",
  "reviewNotes": "Approved after successful UAT. Deploy in maintenance window."
}
Dashboard API
Method	Endpoint	Description	Access
GET	/dashboard	Retrieve deployment analytics	Authenticated

Example response:

{
  "totalDeployments": 12,
  "pendingDeployments": 3,
  "approvedDeployments": 2,
  "rejectedDeployments": 1,
  "deployedDeployments": 5,
  "failedDeployments": 1,
  "unreadNotifications": 4
}
Notification APIs
Method	Endpoint	Description
GET	/notifications	Retrieve notifications
GET	/notifications/unread-count	Retrieve unread notification count
PUT	/notifications/mark-all-read	Mark all notifications as read
PUT	/notifications/:id/read	Mark a specific notification as read
Admin APIs
Method	Endpoint	Description	Access
GET	/admin/audit-logs	Retrieve platform-wide audit logs	ADMIN
API Request Lifecycle

A typical protected API request follows this path:

Browser
   |
   | HTTP Request + JWT
   v
JwtAuthFilter
   |
   | Token validation
   v
DispatcherServlet
   |
   v
Controller
   |
   | Request validation
   v
Service
   |
   | Business logic
   | Authorization
   | Transactions
   v
Repository
   |
   | JPA Query
   v
MySQL
   |
   v
Entity
   |
   v
DTO Mapping
   |
   v
JSON Response
   |
   v
Browser
Setup and Installation
Prerequisites

Install the following:

Java 21
Maven 3.9+
MySQL 8
Node.js 18+
npm
Git

Verify the installations:

java -version
mvn -version
mysql --version
node -v
npm -v
git --version
1. Clone the Repository
git clone https://github.com/sai-vadlakonda/devflow.git
cd devflow
2. Database Setup

Create the database:

CREATE DATABASE devflow_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

The project contains:

docs/schema.sql
docs/seed-data.sql

Run the schema and seed data using MySQL.

Example:

mysql -u root -p devflow_db < docs/schema.sql
mysql -u root -p devflow_db < docs/seed-data.sql
3. Backend Configuration

Navigate to the backend:

cd backend

Open:

src/main/resources/application.properties

Configure your MySQL credentials:

spring.datasource.url=jdbc:mysql://localhost:3306/devflow_db
spring.datasource.username=root
spring.datasource.password=your_password

Do not commit real passwords, API keys, JWT secrets, or production credentials to GitHub.

4. Run the Backend

Start the Spring Boot application:

mvn spring-boot:run

Or build the application:

mvn clean package -DskipTests

Then run the generated JAR:

java -jar target/devflow-lite-1.0.0.jar

Backend:

http://localhost:8080
5. Run the Frontend

Open another terminal:

cd frontend

Install dependencies:

npm install

Start the React development server:

npm start

Frontend:

http://localhost:3000
Demo Accounts

After loading the seed data, the following accounts are available for local testing:

Username	Password	Role
admin_alice	password123	ADMIN
admin_bob	password123	ADMIN
dev_charlie	password123	DEVELOPER
dev_diana	password123	DEVELOPER
dev_evan	password123	DEVELOPER

These credentials are intended only for local development and demonstration. Use secure credentials in production.

Postman API Testing

The repository includes a Postman collection:

docs/DevFlowLite.postman_collection.json
Testing Steps
Start the Spring Boot backend.
Open Postman.
Import the DevFlow Postman collection.
Run the Admin Login request.
Run the Developer Login request.
Save the generated JWT tokens.
Execute deployment API requests.
Test approval and rejection workflows.
Verify deployment audit logs.
Test notification endpoints.
Verify dashboard analytics.

The collection uses authentication tokens for protected API requests.

Engineering Highlights

DevFlow demonstrates practical software engineering concepts across the full stack.

Backend Engineering
Layered architecture
RESTful API design
Controller-Service-Repository pattern
DTO-based request/response handling
JPA/Hibernate persistence
Transaction management
Centralized exception handling
Business rule validation
Security Engineering
JWT authentication
Spring Security
BCrypt password hashing
Role-Based Access Control
Protected REST endpoints
Method-level authorization
Frontend route protection
Database Engineering
Relational data modeling
Entity relationships
JPA/Hibernate ORM
Repository abstractions
Foreign key relationships
Structured persistence
Workflow Engineering
Deployment state machine
Status-transition validation
Approval workflows
Audit trails
Notification system
Environment-based deployment tracking
Frontend Engineering
React component architecture
React Router
Protected routes
Authentication context
Axios API integration
Role-aware navigation
Tailwind CSS
Responsive dashboard interfaces
Why DevFlow?

DevFlow was designed to demonstrate real-world software engineering concepts rather than functioning as a simple CRUD application.

The platform combines:

Authentication
      +
Authorization
      +
REST APIs
      +
Database Management
      +
Business Logic
      +
Workflow State Management
      +
Auditability
      +
Notifications
      +
Dashboard Analytics

This makes DevFlow particularly relevant for demonstrating experience in:

Software Engineering
Java Development
Backend Development
Spring Boot
Full-Stack Development
REST API Engineering
Database Design
Application Security
DevSecOps
Software Architecture
Future Enhancements

Potential improvements include:

CI/CD pipeline integration
GitHub Actions integration
Jenkins integration
Docker containerization
Kubernetes deployment
Cloud deployment
Automated deployment execution
Real-time notifications
Email notifications
Advanced deployment analytics
Application monitoring
Centralized logging
Automated testing pipelines
Deployment health monitoring
Integration with GitHub repositories
Learning Outcomes

Through DevFlow, the project demonstrates practical experience with:

Designing layered backend applications
Building RESTful APIs using Spring Boot
Implementing JWT-based authentication
Implementing role-based authorization
Designing relational database models
Using JPA/Hibernate for persistence
Managing transactional business workflows
Implementing state-machine based validation
Building React frontend applications
Integrating frontend and backend systems
Designing secure role-aware applications
Implementing auditability and traceability
Structuring production-oriented full-stack systems
License

This project is developed for educational, portfolio, and demonstration purposes.
