# LifeLink Blood Bank

## Step 1: Backend setup (Django + DRF + JWT)

```bash
cd backend
python -m venv .venv && source .venv/bin/activate     # Windows: .venv\Scripts\activate
pip install -r requirements/dev.txt
cp .env.example .env                                  # then edit SECRET_KEY
python manage.py migrate
python manage.py createsuperuser                      # your own admin, no default password
python manage.py runserver
pytest
```

- API docs: http://localhost:8000/api/docs/
- Health:   http://localhost:8000/api/v1/health/

## Endpoints
| Method | URL | Notes |
|---|---|---|
| POST | /api/v1/auth/register/ | role: donor or recipient only |
| POST | /api/v1/auth/login/ | body: email, password -> access, refresh |
| POST | /api/v1/auth/refresh/ | |
| GET/PATCH | /api/v1/auth/me/ | role cannot be edited here |
