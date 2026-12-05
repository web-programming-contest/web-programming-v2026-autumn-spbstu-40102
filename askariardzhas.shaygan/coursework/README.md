# Gadget Hub

Интернет-магазин гаджетов. Курсовая работа по веб-программированию.

- **Frontend:** Vue 3 + Vite
- **Backend:** Django
- **БД:** PostgreSQL

## Структура

```text
frontend/   — Vue 3 (UI)
backend/    — Django (API, модели, admin)
```

## Требования

- Node.js 18+ и npm
- Python 3.11+
- PostgreSQL

## Backend

В корне Django-проекта (рядом с `manage.py`) нужен файл `.env` с полями:

```env
DJANGO_SECRET_KEY=
POSTGRES_DB=
POSTGRES_USER=
POSTGRES_PASSWORD=
DB_HOST=
```

```bash
cd backend
python -m venv .venv

# Windows
.venv\Scripts\activate

# macOS / Linux
source .venv/bin/activate

pip install -r requirements.txt

cd src

python manage.py migrate
python manage.py seed_products
python manage.py createsuperuser
python manage.py runserver 8000
```

Проверка: http://localhost:8000/health  
Админка: http://localhost:8000/admin/

## Frontend

```bash
cd frontend
npm install
npm run dev
```

Откройте URL из терминала (часто `http://localhost:5173` или `http://localhost:3000`).

Frontend обращается к API на `http://localhost:8000`.  
В настройках Django в `CORS_ALLOWED_ORIGINS` должен быть origin фронтенда.

## Запуск

1. Запустить PostgreSQL  
2. `python manage.py runserver 8000`  
3. `npm run dev` в `frontend`  
4. Открыть сайт в браузере  
