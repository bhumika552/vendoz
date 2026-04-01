# Python Backend for Vendoz

This folder contains a Django REST API and a small Flask microservice. The UI in `frontend/` is unchanged and can continue to run with the same look.

## Setup

1. Open a terminal in `python-backend`
2. Create and activate the virtual environment:
   ```powershell
   py -3 -m venv .venv
   .\.venv\Scripts\activate
   ```
3. Install dependencies:
   ```powershell
   pip install -r requirements.txt
   ```
4. Migrate the Django database and seed sample products:
   ```powershell
   python manage.py migrate
   python manage.py seed_products
   ```

## Run

- Django API: `python manage.py runserver 8000`
- Flask service: `python flask_service\app.py`

## API Endpoints

- `http://localhost:8000/api/products/`
- `http://localhost:8000/api/health/`
- `http://localhost:5000/health`
- `http://localhost:5000/search?q=term`
