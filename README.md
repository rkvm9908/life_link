# 🩸 LifeLink
### Smart Blood Bank Management System

<p align="center">
  <strong>Connecting Lives Through Technology.</strong>
  <br />
  A modern digital platform for blood donation, blood inventory management, and emergency blood request coordination.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Project-Full%20Stack-2563EB?style=for-the-badge" alt="Full Stack Project" />
  <img src="https://img.shields.io/badge/Frontend-React-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/Backend-Django-092E20?style=for-the-badge&logo=django" alt="Django" />
  <img src="https://img.shields.io/badge/Database-PostgreSQL-4169E1?style=for-the-badge&logo=postgresql" alt="PostgreSQL" />
</p>

<p align="center">
  <a href="https://life-link-delta-nine.vercel.app/">Live Application</a> •
  <a href="https://life-link-tt9j.onrender.com/api/docs/">API Documentation</a> •
  <a href="https://github.com/rkvm9908/life_link">Source Code</a>
</p>

---

## 📖 Overview

**LifeLink** is a full-stack Blood Bank Management System designed to modernize the way blood banks manage donors, blood inventory, hospitals, and recipient requests.

Traditional blood bank operations can involve fragmented records, delayed communication, and difficulty tracking blood availability. LifeLink brings these essential operations together in one centralized web application.

The platform provides dedicated experiences for administrators, staff members, donors, and recipients, supported by a secure REST API and a PostgreSQL database.

Built with React, TypeScript, Django REST Framework, and PostgreSQL, LifeLink focuses on usability, security, maintainability, and real-world deployment.

## 🌟 Why LifeLink?

- **Centralized Management:** Manage blood donors, hospitals, inventory, and requests in one place.
- **Real-time Stock Visibility:** Make blood group availability easier to monitor.
- **Secure Access:** Control application features through role-based permissions.
- **Efficient Coordination:** Organize blood requests through a structured workflow.
- **Expiry Awareness:** Track blood units and identify units approaching expiry.
- **Responsive Experience:** Access the application across desktop and mobile devices.

## ✨ Features

### 🔐 Authentication & User Management
- Email-based registration and login.
- JWT access and refresh token authentication.
- Secure password validation.
- Role-based access control.
- Protected routes and API endpoints.
- User profile management.
- Token refresh support.

### 🩸 Donor Management
- Donor registration and profile management.
- Blood group information.
- Date of birth and donor eligibility information.
- Weight and location details.
- Donor availability management.
- Donation history.

### 🧪 Blood Inventory Management
- Blood unit creation and management.
- Blood group-wise stock tracking.
- Blood component categorization.
- Expiry date monitoring.
- Expiring-unit alerts.
- Public blood stock availability.
- Inventory access restrictions.

### 📋 Blood Request Management
- Blood request submission.
- Blood group and quantity selection.
- Request urgency management.
- Request status tracking.
- Approval and rejection workflow.
- Request cancellation.
- Request fulfilment workflow.

### 🏥 Hospital Management
- Hospital directory.
- Hospital information management.
- Hospital listing and details.
- Hospital-based blood bank coordination.

### 🔔 Notifications & Alerts
- Notification and alert management.
- Blood stock and operational alert support.
- Configurable low-stock threshold.

### 📊 Dashboard & Analytics
- Overview of blood bank operations.
- Blood stock summaries.
- Operational statistics.
- Visual data representation.

*Feature availability may depend on the configured user role and deployed application version.*

## 👥 User Roles

| Role | Access & Responsibilities |
|---|---|
| **Admin** | Manage users, oversee operations, and access administrative features. |
| **Staff** | Manage blood inventory, hospitals, and blood requests. |
| **Donor** | Manage donor profile, availability, and donation information. |
| **Recipient** | Manage recipient profile and submit or track blood requests. |

Each role is protected by backend permission rules to prevent unauthorized access.

## 🛠️ Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| React | Component-based user interface |
| TypeScript | Type-safe development |
| Vite | Development server and build tool |
| Tailwind CSS | Utility-first styling |
| shadcn/ui | UI components |
| TanStack Query | Server-state management |
| React Router | Application routing |
| Axios | API communication |
| Recharts | Data visualization |
| Lucide React | Icons |

### Backend

| Technology | Purpose |
|---|---|
| Python 3.12 | Backend programming language |
| Django 5.x | Web framework |
| Django REST Framework | REST API development |
| SimpleJWT | Token-based authentication |
| PostgreSQL | Relational database |
| django-cors-headers | Cross-origin resource sharing |
| drf-spectacular | API schema and Swagger documentation |
| WhiteNoise | Static file serving |
| Gunicorn | Production application server |
| pytest | Automated testing |

### Deployment & Infrastructure

| Platform | Responsibility |
|---|---|
| Vercel | Frontend hosting |
| Render | Backend API hosting |
| Neon | Managed PostgreSQL database |
| GitHub | Source code and version control |

## 🏗️ System Architecture

LifeLink follows a three-tier client-server architecture.

```mermaid
flowchart TB
    U["Users: Admin / Staff / Donor / Recipient"]
    F["React + TypeScript Frontend"]
    A["Django REST Framework API"]
    J["JWT Authentication & Permissions"]
    D[("Neon PostgreSQL Database")]

    U --> F
    F -->|"HTTPS / Axios"| A
    A --> J
    J --> D
```

### Production Deployment Architecture

```mermaid
flowchart LR
    U["Browser"]
    V["Vercel<br/>React Frontend"]
    R["Render<br/>Django API"]
    N[("Neon<br/>PostgreSQL")]

    U --> V
    V -->|"HTTPS + JWT"| R
    R --> N
```

## 📂 Project Structure

```text
life_link/
│
├── backend/
│   ├── apps/
│   │   ├── accounts/
│   │   ├── core/
│   │   ├── donors/
│   │   ├── inventory/
│   │   ├── hospitals/
│   │   ├── blood_requests/
│   │   ├── recipients/
│   │   └── notifications/
│   │
│   ├── config/
│   │   ├── settings/
│   │   │   ├── base.py
│   │   │   ├── dev.py
│   │   │   ├── prod.py
│   │   │   └── test.py
│   │   ├── urls.py
│   │   └── wsgi.py
│   │
│   ├── requirements/
│   ├── Dockerfile
│   ├── docker-compose.yml
│   ├── pytest.ini
│   └── manage.py
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── features/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   └── utils/
│   │
│   ├── public/
│   ├── package.json
│   ├── vite.config.ts
│   └── tsconfig.json
│
└── README.md
```

## 🔑 API Documentation

All backend APIs are organized under the `/api/v1/` namespace.

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/auth/register/` | Register a user |
| POST | `/api/v1/auth/login/` | Login and obtain JWT tokens |
| POST | `/api/v1/auth/refresh/` | Refresh access token |
| GET | `/api/v1/auth/me/` | Get current user |
| PATCH | `/api/v1/auth/me/` | Update current user |

### Donors

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/donors/` | List donors |
| GET | `/api/v1/donors/me/` | Get own donor profile |
| PUT | `/api/v1/donors/me/` | Create or update own profile |
| GET | `/api/v1/donors/{id}/` | Get donor details |

### Inventory & Donations

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/inventory/units/` | List blood units |
| POST | `/api/v1/inventory/units/` | Create a blood unit |
| GET | `/api/v1/inventory/stock/` | Get inventory stock |
| GET | `/api/v1/inventory/stock/public/` | Get public stock summary |
| GET | `/api/v1/inventory/expiring/` | Get expiring units |
| POST | `/api/v1/inventory/donations/` | Record a donation |
| GET | `/api/v1/inventory/donations/mine/` | Get own donation history |
| GET | `/api/v1/inventory/compatibility/` | Check blood compatibility |

### Blood Requests

| Method | Endpoint | Description |
|---|---|---|
| GET / POST | `/api/v1/blood-requests/` | List or create requests |
| GET | `/api/v1/blood-requests/{id}/` | Request details |
| POST | `/api/v1/blood-requests/{id}/approve/` | Approve a request |
| POST | `/api/v1/blood-requests/{id}/reject/` | Reject a request |
| POST | `/api/v1/blood-requests/{id}/cancel/` | Cancel a request |
| POST | `/api/v1/blood-requests/{id}/fulfil/` | Fulfil a request |

### Other Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/recipients/me/` | Recipient profile |
| GET | `/api/v1/hospitals/directory/` | Hospital directory |
| GET | `/api/v1/notifications/alerts/` | Notifications and alerts |
| GET | `/api/v1/health/` | API health check |

### Interactive API Documentation

Explore and test API endpoints using Swagger UI:

**[Open LifeLink Swagger Documentation](https://life-link-tt9j.onrender.com/api/docs/)**

## 🚀 Getting Started

Follow these steps to run LifeLink locally.

### Prerequisites

- Python 3.12+
- Node.js and npm
- Git
- PostgreSQL (optional for local development because SQLite fallback is configured)

### 1. Clone the Repository

```bash
git clone https://github.com/rkvm9908/life_link.git
cd life_link
```

### 2. Backend Setup

```bash
cd backend
```

Create a Python virtual environment:

**Windows PowerShell**

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
```

**macOS / Linux**

```bash
python3 -m venv .venv
source .venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements/dev.txt
```

### 3. Configure Backend Environment

Create a `.env` file inside the `backend/` directory using `.env.example`.

```env
SECRET_KEY=your-secret-key
ALLOWED_HOSTS=localhost,127.0.0.1
CORS_ALLOWED_ORIGINS=http://localhost:5173
CSRF_TRUSTED_ORIGINS=
DATABASE_URL=
LOW_STOCK_THRESHOLD_UNITS=5
```

For local SQLite development, `DATABASE_URL` may be left empty.

For PostgreSQL, provide a valid connection URL.

**Never commit secrets or production database credentials to GitHub.**

### 4. Apply Database Migrations

```bash
python manage.py migrate
```

### 5. Create an Administrator

```bash
python manage.py createsuperuser
```

### 6. Start the Backend

```bash
python manage.py runserver
```

Backend:

`http://127.0.0.1:8000/`

Swagger:

`http://127.0.0.1:8000/api/docs/`

Health check:

`http://127.0.0.1:8000/api/v1/health/`

### 7. Frontend Setup

Open a new terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create `.env` from `.env.example`:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api/v1
```

Start the frontend:

```bash
npm run dev
```

Frontend:

`http://localhost:5173/`

### 8. Build & Quality Checks

Frontend production build:

```bash
npm run build
```

Frontend lint:

```bash
npm run lint
```

Backend tests:

```bash
cd backend
pytest
```

## ☁️ Production Deployment

LifeLink uses a cloud deployment architecture designed around free-tier services.

### Frontend — Vercel

- Connect the GitHub repository.
- Set the frontend root directory to `frontend`.
- Configure the build command as `npm run build`.
- Configure the output directory as `dist`.
- Set `VITE_API_BASE_URL` to the deployed backend API URL.

### Backend — Render

- Connect the GitHub repository.
- Set the root directory to `backend`.
- Select Docker deployment.
- Use the existing `Dockerfile`.
- Configure production environment variables.
- Set the health check path to `/api/v1/health/`.

### Database — Neon

- Create a PostgreSQL database.
- Configure `DATABASE_URL` in Render.
- Use the SSL-enabled database connection string.
- Apply migrations during deployment.

### Production Environment Variables

| Variable | Purpose |
|---|---|
| `SECRET_KEY` | Django secret key |
| `ALLOWED_HOSTS` | Allowed backend hostnames |
| `DATABASE_URL` | Neon PostgreSQL connection |
| `CORS_ALLOWED_ORIGINS` | Authorized frontend origins |
| `CSRF_TRUSTED_ORIGINS` | Trusted HTTPS frontend origins |
| `LOW_STOCK_THRESHOLD_UNITS` | Low-stock alert threshold |
| `FRONTEND_URL` | Frontend base URL |

## 🔐 Security

Security is an important part of LifeLink's architecture.

- JWT authentication for protected API access.
- Role-based permissions for sensitive operations.
- Backend-controlled user roles and ownership.
- Environment-based secret management.
- Django password validation.
- CORS and CSRF origin configuration.
- API request throttling.
- Restricted access to donor information.
- Server-side validation of incoming data.

## 🧪 Testing & Quality

The backend uses pytest and pytest-django for automated testing.

Run the backend test suite:

```bash
pytest
```

Run frontend checks:

```bash
npm run lint
npm run build
```

## 🗺️ Project Development Status

| Development Phase | Status |
|---|---|
| Project setup & authentication | ✅ Completed |
| Donor & inventory management | ✅ Completed |
| Blood requests & hospital management | ✅ Completed |
| Frontend integration | ✅ Completed |
| Donor, inventory & request interfaces | ✅ Completed |
| Notifications & analytics | ✅ Completed |
| Testing & deployment | ✅ Completed |

## 🔮 Future Enhancements

Potential improvements for future versions:

- Real-time donor availability notifications.
- Location-based donor discovery.
- Advanced blood demand analytics.
- Mobile application support.
- Enhanced reporting and export features.
- Automated emergency request notifications.

## 🤝 Contributing

Contributions and suggestions are welcome.

1. Fork this repository.
2. Create a new feature branch.
3. Implement your changes.
4. Run the relevant tests and checks.
5. Submit a pull request with a clear description.

## 👨‍💻 Author

**LifeLink — Blood Bank Management System**

Developed as a full-stack web application using React, TypeScript, Django REST Framework, and PostgreSQL.

**Repository:**  
https://github.com/rkvm9908/life_link

---

<p align="center">
  <h3>❤️ Every Drop Counts. Every Life Matters.</h3>
  <strong>LifeLink — Connecting Donors. Supporting Recipients. Saving Lives.</strong>
</p>