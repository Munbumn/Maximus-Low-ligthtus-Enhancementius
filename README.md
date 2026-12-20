---
title: Maximus Low-ligthtus Enhancementius
emoji: 🌙
colorFrom: gray
colorTo: yellow
sdk: docker
app_port: 7860
startup_duration_timeout: 30m
---

# Maximus Low-ligthtus Enhancementius

Low-light image enhancement studio powered by **MAXIM-S2** (TensorFlow SavedModel), supporting both:

- **Pretrained** (`google/maxim-s2-enhancement-lol`)
- **Fine-tuned** (Stage 1 & 2 fine-tuned on LoL-Dataset)

## Architecture

- **Frontend:** React + Vite + Tailwind CSS (`frontend/`)
- **Backend:** FastAPI + TensorFlow 2.21 (`backend/`)
- **Production / Hugging Face Spaces:** Single multi-stage `Dockerfile` serving the built React UI and FastAPI `/api/*` endpoints together on port `7860`.

## API Endpoints

- `GET /api/health` — Returns backend readiness and available model versions (`pretrained`, `finetuned`).
- `POST /api/enhance` — Accepts multipart `file` (PNG, JPEG, or WEBP) and optional `model_version` (`pretrained` or `finetuned`, default `pretrained`), returning an enhanced PNG image.

## Local Development

```bash
# Backend (port 8000)
pip install -r backend/requirements.txt
uvicorn --app-dir backend app.main:app --host 127.0.0.1 --port 8000

# Frontend (port 5173)
cd frontend
cp .env.example .env
npm install
npm run dev
```
