# Stage 1: Build the React + Vite frontend
FROM node:22-slim AS frontend-builder

WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci

COPY frontend/ ./
# Use "/" so production requests always use same-origin /api/*
ENV VITE_API_BASE_URL=/
RUN npm run build

# Stage 2: Run FastAPI + TensorFlow serving both the API and the built frontend
FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    TF_CPP_MIN_LOG_LEVEL=2 \
    HOME=/home/user \
    KERAS_HOME=/home/user/.keras \
    FRONTEND_DIST_DIR=/app/frontend/dist

RUN apt-get update && apt-get install -y --no-install-recommends \
    libgomp1 \
    && rm -rf /var/lib/apt/lists/*

# Create non-root user (UID 1000 required by Hugging Face Spaces)
RUN useradd -m -u 1000 user

WORKDIR /app

COPY backend/requirements.txt ./backend/requirements.txt
RUN pip install --no-cache-dir --upgrade pip \
    && pip install --no-cache-dir -r ./backend/requirements.txt

COPY --chown=user:user backend/ ./backend/
COPY --from=frontend-builder --chown=user:user /app/frontend/dist ./frontend/dist

RUN mkdir -p /home/user/.keras && chown -R user:user /home/user /app

USER user

EXPOSE 7860

CMD ["uvicorn", "--app-dir", "backend", "app.main:app", "--host", "0.0.0.0", "--port", "7860"]
