# InsureEase

InsureEase is an insurance management application with a React web interface and a Spring Boot REST API. It supports individual policy plans and enrollment, corporate group coverage, underwriting, renewals, claims, billing, and role-based operations.
![img.png](img.png)
## Features

- Browse, search, and filter insurance products across Life, Health, Vehicle, Home, Travel, and Business categories.
- Register and sign in using JWT-based authentication.
- Enroll customers in an individual policy plan, view enrollment status, and cancel a pending enrollment.
- Review and approve or reject individual policy enrollments.
- Manage corporate clients, contacts, employees, group policies, and employee enrollments.
- Submit and review group-policy underwriting applications.
- Request renewals for eligible individual or corporate policies; administrators and insurance managers can approve or reject requests.
- Submit and review claims, including claim document upload and verification.
- Support corporate invoices and payments, and policy payment history.
- View administration reports, users, plans, notifications, and operational workflows.

## Technology

| Area | Stack |
| --- | --- |
| Frontend | React 18, Vite, React Router, React Bootstrap, Tailwind CSS, Axios |
| Backend | Java 17+, Spring Boot 3.2, Spring MVC, Spring Security, Spring Data JPA |
| Database | MySQL for local/deployed use; H2 for automated tests |
| Authentication | JWT access and refresh tokens |
| API documentation | Springdoc OpenAPI / Swagger UI |

## Repository layout

```text
.
├── insure-ease-backend/
│   ├── src/main/java/com/insureease/
│   │   ├── config/          # Security, CORS, OpenAPI, and initial data
│   │   ├── controller/      # REST API endpoints
│   │   ├── dto/             # Request and response models
│   │   ├── entity/          # JPA entities
│   │   ├── repository/      # Spring Data repositories
│   │   ├── security/        # JWT and user authentication
│   │   └── service/         # Business logic
│   ├── src/test/            # Backend tests
│   ├── mysql-setup.sql
│   └── mysql-fix-role-name-column.sql
└── insure-ease-frontend/
    ├── src/api/             # API clients
    ├── src/components/      # Shared UI and route protection
    ├── src/context/         # Authentication state
    └── src/pages/           # Application pages and workflows
```

## Prerequisites

- Java 17 or newer
- Apache Maven 3.8+
- Node.js 18+ and npm
- MySQL 8+ for running the application locally

The backend tests use H2 and do not require a running MySQL server.

## Local setup

### 1. Configure MySQL

Create the application database using the provided script:

```sql
SOURCE insure-ease-backend/mysql-setup.sql;
```

The default JDBC URL targets `localhost:3306/insureease_db`. Set the database credentials in the environment before starting the backend:

PowerShell:

```powershell
$env:DB_URL = "jdbc:mysql://localhost:3306/insureease_db?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
$env:DB_USERNAME = "your_mysql_username"
$env:DB_PASSWORD = "your_mysql_password"
```

The application seeds the supported roles, a configured initial administrator if one does not already exist, and sample plans if no plans exist. Set the initial administrator credentials before the first startup:

```powershell
$env:APP_DEFAULT_ADMIN_EMAIL = "admin@example.com"
$env:APP_DEFAULT_ADMIN_PASSWORD = "use-a-strong-unique-password"
$env:APP_JWT_SECRET = "use-a-strong-random-signing-secret"
```

Do not commit credentials or production secrets.

For an existing database that fails during role seeding with a MySQL `Data truncated for column 'name'` error, run `insure-ease-backend/mysql-fix-role-name-column.sql` against `insureease_db`, then restart the backend. This widens the existing `roles.name` column to accommodate role names.

### 2. Start the backend

From the repository root:

```powershell
cd insure-ease-backend
mvn spring-boot:run
```

The API listens on `http://localhost:8080`. The default configuration uses Hibernate schema update for local development; use a versioned database migration strategy and review schema changes before production deployment.

### 3. Start the frontend

In a second terminal:

```powershell
cd insure-ease-frontend
npm install
npm run dev
```

Vite runs on `http://localhost:3000` and proxies `/api` requests to `http://localhost:8080`. To use another API base URL, define `VITE_API_BASE_URL` for the frontend build (for example, `https://api.example.com/api`).

## Build and test

Frontend production build:

```powershell
cd insure-ease-frontend
npm run build
```

Preview the production bundle locally:

```powershell
npm run preview
```

Backend tests:

```powershell
cd insure-ease-backend
mvn test
```

The test profile uses an in-memory H2 database and `create-drop` schema management.

## Application workflows

### Individual customers

1. Register or sign in with a customer account.
2. Browse plans and open a plan's details.
3. Select **Enroll Now** to submit an enrollment. New enrollments start as `PENDING`.
4. Open **My Policies** to track the decision or cancel while pending.
5. After approval, the policy becomes `ACTIVE`; eligible active or expired policies can be submitted for renewal.
6. Submit and track claims for eligible coverage.

An administrator or insurance manager reviews individual policy enrollments from **Policy Operations → Policy Enrollments** (or **Admin → Review Policy Enrollments**). Renewal requests are reviewed from **Policy Operations → Renewal Queue** or **Admin → Review Renewal Requests**.

### Corporate clients and employees

Corporate users manage employees and group coverage, submit underwriting applications, enroll employees in approved group policies, and view company invoices, payments, renewals, and claims. Employees can view their coverage and claims.

### Operations

Administrators manage users, plans, corporate clients, and reports. Insurance managers handle underwriting, policy enrollment review, and renewals. Claims officers handle claims and claim documents. Finance officers manage invoicing and corporate payment records.

## Roles

The backend defines these roles:

- `ROLE_CUSTOMER`
- `ROLE_CORPORATE_CLIENT`
- `ROLE_EMPLOYEE`
- `ROLE_AGENT`
- `ROLE_INSURANCE_MANAGER`
- `ROLE_CLAIMS_OFFICER`
- `ROLE_FINANCE_OFFICER`
- `ROLE_ADMIN`
- `ROLE_SUPER_ADMIN`

Access is enforced by Spring Security and service/controller authorization. Some navigation items are shown according to the signed-in user's roles.

## API reference

With the backend running, API documentation is available at:

- Swagger UI: `http://localhost:8080/swagger-ui.html`
- OpenAPI JSON: `http://localhost:8080/api-docs`

The API uses an `ApiResponse` envelope containing `success`, `message`, and `data` fields. Most endpoints are under `/api`.

| Area | Base path |
| --- | --- |
| Authentication | `/api/auth` |
| Plans | `/api/plans` |
| Policies and enrollment | `/api/policies` |
| Renewals | `/api/renewals` and `/api/policies/{policyId}/renewals` |
| Corporate clients | `/api/corporate-clients` |
| Underwriting | `/api/underwriting` |
| Claims and documents | `/api/claims` |
| Invoices and corporate billing | `/api/invoices` |
| Policy payments | `/api/payments` |
| Users | `/api/users` |
| Notifications | `/api/notifications` |
| Administration | `/api/admin` |

Authenticated API calls use `Authorization: Bearer <access-token>`. The frontend Axios client attaches the token and handles access-token refresh.

## Configuration

Backend configuration is in `insure-ease-backend/src/main/resources/application.properties`. Important settings include:

| Setting | Purpose |
| --- | --- |
| `DB_URL` | MySQL JDBC URL |
| `DB_USERNAME` / `DB_PASSWORD` | MySQL credentials |
| `app.jwt.secret` | JWT signing key; configure a strong secret outside source control for deployment |
| `app.jwt.access-token-expiry-ms` | Access-token lifetime |
| `app.jwt.refresh-token-expiry-ms` | Refresh-token lifetime |
| `app.cors.allowed-origins` | Comma-separated allowed browser origins |
| `app.default-admin.email` / `app.default-admin.password` | Initial administrator account |
| `MAIL_USERNAME` / `MAIL_PASSWORD` | Optional SMTP credentials |

Spring Boot also accepts environment overrides using relaxed property names. For example, `APP_JWT_SECRET` overrides `app.jwt.secret`, `APP_DEFAULT_ADMIN_PASSWORD` overrides `app.default-admin.password`, and `APP_CORS_ALLOWED_ORIGINS` overrides `app.cors.allowed-origins`.

Do not use development secrets, default administrator credentials, permissive CORS settings, or schema auto-update settings in a production deployment. Keep secrets in environment-specific secret storage and configure allowed origins to match the deployed frontend.

## Troubleshooting

- **MySQL connection failure:** Check that MySQL is running, the database exists, and `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD` match your local setup.
- **Role seeding reports data truncation:** Run `mysql-fix-role-name-column.sql` against the same database used by `DB_URL`.
- **Frontend cannot reach the API:** Run the backend on port `8080`, use the Vite development server on port `3000`, or set `VITE_API_BASE_URL` and configure backend CORS for that origin.
- **A protected page redirects to sign-in:** Sign in again to obtain a valid token, and confirm the account has the role required by that workflow.
- **Initial administrator login fails:** Verify the administrator credentials configured before first startup; the seed initializer does not replace an existing user's password.

## Security and production notes

- Never commit database passwords, JWT signing keys, SMTP credentials, or real user data.
- Use HTTPS for frontend and API traffic.
- Use a unique, high-entropy JWT secret and securely managed administrator credentials.
- Restrict CORS to trusted frontend origins.
- Replace Hibernate `ddl-auto=update` with reviewed, versioned migrations for production.
- Configure production logging so request data, tokens, and personal information are not exposed.
