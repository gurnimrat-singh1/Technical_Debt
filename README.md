# Visualisation in Technical Debt

Gurnimrat Singh
2210990343

## Run Backend

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload
```

If `py` is unavailable, install Python 3.11+ first.

## Run Frontend

Use Node 20.19+ or Node 22.12+.

```powershell
cd frontend
npm install
npm run dev
```
