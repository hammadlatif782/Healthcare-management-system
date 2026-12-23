# Healthcare System - Backend (FastAPI)

## Setup

1. Create a PostgreSQL database named `healthcare_db` (or update `DATABASE_URL`).
2. Copy `.env.example` to `.env` and adjust values.
3. Create and activate the virtual environment:
   ```
   python -m venv venv
   venv\Scripts\activate
   pip install -r requirements.txt
   ```
4. Run migrations:
   ```
   alembic revision --autogenerate -m "init"
   alembic upgrade head
   ```
5. Start the server:
   ```
   uvicorn app.main:app --reload
   ```
6. API docs available at http://localhost:8000/docs
