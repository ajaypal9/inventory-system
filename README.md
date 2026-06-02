# Inventory & Order Management System

A full-stack, containerized Inventory & Order Management System built with **React**, **FastAPI**, **PostgreSQL**, and **Docker**.

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, React Router, Axios, react-hot-toast, Lucide Icons |
| Backend | Python 3.11, FastAPI, SQLAlchemy 2, Pydantic v2 |
| Database | PostgreSQL 15 |
| Containerization | Docker, Docker Compose |
| Frontend Deploy | Vercel / Netlify |
| Backend Deploy | Render / Railway |

---

## Features

- **Products** — CRUD with unique SKU enforcement, stock tracking, low-stock alerts
- **Customers** — Add/view/delete with unique email validation
- **Orders** — Create with multi-product support, automatic stock deduction, total auto-calculation, order cancellation (restores stock)
- **Dashboard** — Stats overview: total products/customers/orders, low-stock products list
- **Business Rules** — Unique SKUs, unique emails, non-negative quantities, insufficient stock rejection, auto stock reduction on order

---

## Project Structure

```
inventory-system/
├── backend/
│   ├── app/
│   │   ├── models/         # SQLAlchemy ORM models
│   │   ├── schemas/        # Pydantic request/response schemas
│   │   ├── routers/        # FastAPI route handlers
│   │   ├── database.py     # DB connection & session
│   │   └── main.py         # App entry point
│   ├── Dockerfile
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/            # Axios API service layer
│   │   ├── pages/          # Dashboard, Products, Customers, Orders
│   │   ├── App.js
│   │   └── index.css
│   ├── Dockerfile
│   ├── nginx.conf
│   └── .env.example
├── docker-compose.yml
└── .env.example
```

---

## Quick Start (Local with Docker)

### 1. Clone & configure

```bash
git clone <your-repo-url>
cd inventory-system
cp .env.example .env
# Edit .env with your preferred passwords
```

### 2. Run with Docker Compose

```bash
docker-compose up --build
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

### 3. Stop

```bash
docker-compose down
```

---

## Local Development (Without Docker)

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Set environment variable
export DATABASE_URL=postgresql://postgres:password@localhost:5432/inventory_db

uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
echo "REACT_APP_API_URL=http://localhost:8000" > .env
npm start
```

---

## API Endpoints

### Products
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /products | List all products |
| POST | /products | Create product |
| GET | /products/{id} | Get product |
| PUT | /products/{id} | Update product |
| DELETE | /products/{id} | Delete product |

### Customers
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /customers | List all customers |
| POST | /customers | Create customer |
| GET | /customers/{id} | Get customer |
| DELETE | /customers/{id} | Delete customer |

### Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /orders | List all orders |
| POST | /orders | Create order |
| GET | /orders/{id} | Get order details |
| DELETE | /orders/{id} | Cancel order |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /dashboard | Stats + low stock products |

Full interactive docs at `/docs` (Swagger UI).

---

## Deployment

### Backend on Render

1. Go to [render.com](https://render.com) → New Web Service
2. Connect your GitHub repo
3. Set:
   - **Root Directory**: `backend`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
4. Add Environment Variable:
   - `DATABASE_URL` → your PostgreSQL connection string (use Render's managed Postgres)
5. Deploy

### Frontend on Vercel

1. Go to [vercel.com](https://vercel.com) → New Project
2. Import your GitHub repo
3. Set:
   - **Framework Preset**: Create React App
   - **Root Directory**: `frontend`
4. Add Environment Variable:
   - `REACT_APP_API_URL` → your Render backend URL (e.g. `https://your-app.onrender.com`)
5. Deploy

### Docker Hub (Backend Image)

```bash
# Build & push backend image
docker build -t your-dockerhub-username/inventory-backend:latest ./backend
docker login
docker push your-dockerhub-username/inventory-backend:latest
```

---

## Environment Variables

### Root `.env` (for Docker Compose)

```env
POSTGRES_USER=postgres
POSTGRES_PASSWORD=your_secure_password
POSTGRES_DB=inventory_db
REACT_APP_API_URL=http://localhost:8000
```

### Backend `.env`

```env
DATABASE_URL=postgresql://user:password@host:5432/dbname
```

### Frontend `.env`

```env
REACT_APP_API_URL=https://your-backend-url.onrender.com
```

---

## Business Rules Implemented

- Product SKU must be unique (400 error on duplicate)
- Customer email must be unique (400 error on duplicate)
- Product quantity cannot be negative
- Orders rejected if stock is insufficient (400 error with clear message)
- Creating an order automatically reduces product stock
- Cancelling an order restores product stock
- Total order amount calculated automatically (quantity × unit price per item)

---

## Submission Checklist

- [ ] GitHub repository link
- [ ] Docker Hub image link: `docker.io/<username>/inventory-backend:latest`
- [ ] Live frontend URL (Vercel/Netlify)
- [ ] Live backend API URL (Render/Railway)
