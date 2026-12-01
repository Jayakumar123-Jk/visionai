# VISIONAI

VISIONAI is a full-stack real-time object detection application using Ultralytics YOLO, FastAPI and React.

## Prerequisites

- Python 3.12+
- Node.js 20+
- A modern browser with camera permissions

## Backend

```powershell
cd visionai/backend
python -m venv .venv
.\\.venv\\Scripts\\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

The backend automatically downloads `yolo11n.pt` with Ultralytics on its first startup.

## Frontend

```powershell
cd visionai/frontend
npm install
Copy-Item .env.example .env
npm run dev
```

Open the Vite URL shown in the terminal. Camera access requires `localhost` or HTTPS.

## API

- `GET /api/health`
- `GET /api/models/info`
- `POST /api/detect`
- `POST /api/detect/image`
- `POST /api/track`
- `POST /api/assistant/chat`
- `GET /api/analytics`

For LLM responses, set `LLM_API_KEY` in `backend/.env`. Without a key, the assistant provides clearly labelled local fallback information.

## Custom training

Place a YOLO dataset configuration in `backend/datasets/`, then run:

```powershell
python training/train.py --data datasets/data.yaml --model yolo11n.pt --epochs 100
```
