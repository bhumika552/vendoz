@echo off
cd /d "%~dp0"
if not exist .venv (
    py -3 -m venv .venv
)
.venv\Scripts\activate
pip install -r requirements.txt
if not exist db.sqlite3 (
    python manage.py migrate
    python manage.py seed_products
)
start cmd /k ".venv\Scripts\activate && python manage.py runserver 8000"
start cmd /k ".venv\Scripts\activate && python flask_service\app.py"
echo Django API running at http://localhost:8000
 echo Flask service running at http://localhost:5000
pause
