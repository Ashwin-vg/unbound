# BLACKBOX — Digital Investigation Simulator

A full-stack digital forensic investigation simulator built with **Next.js (App Router)**, **FastAPI**, and **MongoDB**.

## Architecture
- `frontend/`: Next.js App Router, Tailwind CSS, Lucide React, React Flow (`@xyflow/react`)
- `backend/`: FastAPI, PyMongo, PyJWT, Argon2 (`pwdlib`)
- `legacy_backup/`: Preserved original Vite + React source files

## Startup Commands

### 1. Start MongoDB
Ensure your local MongoDB instance is running on `mongodb://localhost:27017`.

### 2. Start the Backend (FastAPI)
```bash
cd backend
./venv/bin/uvicorn main:app --reload --host 127.0.0.1 --port 8000
```
- API Health Check: `http://127.0.0.1:8000/api/health`
- Interactive Docs: `http://127.0.0.1:8000/docs`

### 3. Start the Frontend (Next.js)
```bash
cd frontend
npm run dev
```
- Application URL: `http://localhost:3000`

### 4. Production Build (Frontend)
```bash
cd frontend
npx next build --webpack
```
