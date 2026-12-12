# 🩸 LifeLink — Blood Bank Management System

<p align="center">
  <strong>Connecting Blood Donors, Recipients & Blood Banks Through Technology.</strong>
</p>

<p align="center">
  A modern, role-based blood bank management platform designed to make blood donation coordination, inventory tracking, and blood request management more accessible and efficient.
</p>

---

## 📌 About the Project

**LifeLink** is a full-stack Blood Bank Management System built to simplify the process of managing blood donors, blood inventory, and recipient requests through a centralized digital platform.

The project follows a modern client-server architecture, with a React frontend communicating with a Django REST API and a PostgreSQL database.

LifeLink is being developed with a focus on secure authentication, role-based access control, reliable data management, and a responsive user experience.

## 🎯 Project Objectives

- Digitize blood bank operations and reduce manual record management.
- Provide a centralized platform for donor and recipient management.
- Improve visibility into blood stock availability.
- Support efficient blood request coordination.
- Protect sensitive user information through role-based permissions.
- Build a scalable, maintainable, and deployment-ready application.

## ✨ Key Features

### 🔐 Authentication & Authorization
- Email-based user authentication.
- JWT access and refresh token authentication.
- Role-based user management.
- Secure registration for donors and recipients.
- Protected API endpoints.
- User profile management.

### 🩸 Donor Management
- Donor profile management.
- Blood group and personal details.
- Donation eligibility tracking.
- Donor availability management.

### 🏥 Blood Inventory Management
- Blood group-wise stock tracking.
- Blood unit management.
- Expiry monitoring.
- Blood component categorization.
- Stock availability tracking.

### 📋 Blood Request Management
- Blood request submission.
- Request status tracking.
- Urgency-based request handling.
- Request approval and fulfilment workflow.

*Note: Features are being implemented progressively. Refer to the project roadmap for development status.*

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Styling | Tailwind CSS, shadcn/ui |
| State & Data | TanStack Query |
| Routing | React Router |
| HTTP Client | Axios |
| Charts | Recharts |
| Backend | Python 3.12, Django 5.x |
| API | Django REST Framework |
| Authentication | SimpleJWT |
| API Documentation | drf-spectacular / Swagger |
| Database | PostgreSQL |
| Static Files | WhiteNoise |
| Application Server | Gunicorn |
| Deployment | Vercel, Render |
| Database Hosting | Neon PostgreSQL |
| Testing | pytest, pytest-django |

## 🏗️ System Architecture

```mermaid
flowchart TD
    A["React + Vite Frontend"]
    B["Django REST API"]
    C["JWT Authentication"]
    D["PostgreSQL Database"]

    A -->|"HTTPS / REST API"| B
    B --> C
    B --> D
```

### Application Architecture

- **Frontend:** Provides the user interface for donors, recipients, staff, and administrators.
- **Backend:** Handles business logic, authentication, validation, and API requests.
- **Database:** Stores user profiles, donor information, blood inventory, and request records.
- **Authentication:** Uses JWT tokens to secure API communication.

## 👥 User Roles

| Role | Responsibility |
|---|---|
| Admin | Manage and oversee the application |
| Staff | Manage blood inventory and blood requests |
| Donor | Maintain donor profile and availability |
| Recipient | Manage personal details and blood requests |

## 🔑 API Documentation

The backend API is versioned under:

```text
/api/v1/
```

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/auth/register/` | Register a new user |
| POST | `/api/v1/auth/login/` | Authenticate using email and password |
| POST | `/api/v1/auth/refresh/` | Refresh JWT access token |
| GET | `/api/v1/auth/me/` | Retrieve authenticated user |
| PATCH | `/api/v1/auth/me/` | Update user information |

### API Documentation & Health Check

| Resource | Local URL |
|---|---|
| Swagger UI | `http://localhost:8000/api/docs/` |
| API Health | `http://localhost:8000/api/v1/health/` |

## 💻 Getting Started

Follow these instructions to run the backend locally.

### Prerequisites

- Python 3.12+
- Git
- Node.js and npm (for the frontend)
- PostgreSQL (optional for local development; SQLite fallback is configured)

### 1. Clone the Repository

```bash
git clone https://github.com/rkvm9908/life_link.git
cd life_link
```

### 2. Set Up the Backend

```bash
cd backend
```

Create a virtual environment:

**Windows:**
```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
```

**macOS / Linux:**
```bash
python3 -m venv .venv
source .venv/bin/activate
```

### 3. Install Dependencies

```bash
pip install -r requirements/dev.txt
```

### 4. Configure Environment Variables

Copy the example environment file:

**Windows:**
```powershell
Copy-Item .env.example .env
```

**macOS / Linux:**
```bash
cp .env.example .env
```

Update `.env` with your local configuration:

```env
SECRET_KEY=your-secure-secret-key
ALLOWED_HOSTS=localhost,127.0.0.1
CORS_ALLOWED_ORIGINS=http://localhost:5173
CSRF_TRUSTED_ORIGINS=
```

For PostgreSQL, configure `DATABASE_URL` using your database connection string.

**Important:** Never commit `.env` files, database passwords, or production secrets to GitHub.

### 5. Apply Database Migrations

```bash
python manage.py migrate
```

### 6. Create an Admin Account

```bash
python manage.py createsuperuser
```

Use your own email and password. No default administrator credentials are provided.

### 7. Start the Development Server

```bash
python manage.py runserver
```

Backend API will be available at:

```text
http://localhost:8000/
```

### 8. Run Tests

```bash
pytest
```

## ☁️ Deployment Architecture

LifeLink is designed to use free-tier hosting services.

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend API | Render |
| PostgreSQL Database | Neon |

```text
User
  |
  v
Vercel — React Frontend
  |
  | HTTPS + JWT
  v
Render — Django REST API
  |
  v
Neon — PostgreSQL Database
```

*Deployment configuration and production verification are maintained separately from local development.*

## 🔒 Security Considerations

- JWT-based authentication.
- Role-based API permissions.
- Server-side input validation.
- Sensitive configuration stored in environment variables.
- User roles and ownership are controlled by the backend.
- Donor contact information is restricted to authorized staff and administrators.
- No default production passwords or credentials.

## 🧪 Testing

Automated backend tests are written using:

- pytest
- pytest-django
- Django REST Framework test utilities

Run the test suite:

```bash
pytest
```

## 🤝 Contributing

Contributions, suggestions, and improvements are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Make your changes.
4. Run the relevant tests.
5. Submit a pull request with a clear description.

## 👨‍💻 Author

**LifeLink — Blood Bank Management System**

Developed as a full-stack software engineering project using modern web technologies.

**GitHub Repository:**  
https://github.com/rkvm9908/life_link

---

<p align="center">
  <strong>Every Drop Counts. Every Connection Matters. ❤️</strong>
</p>

<p align="center">
  Built with dedication to make blood donation coordination smarter and more accessible.
</p>