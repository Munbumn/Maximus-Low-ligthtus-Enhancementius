from io import BytesIO
import os
from pathlib import Path

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, Response
from fastapi.staticfiles import StaticFiles
from PIL import Image, UnidentifiedImageError

from app.services.maxim_service import (
    InvalidModelVersionError,
    ModelInferenceError,
    enhance,
    get_default_model,
    get_models,
    is_model_loaded,
    normalize_model_version,
)

DEFAULT_ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]
EXTRA_ALLOWED_ORIGINS = [
    origin.strip()
    for origin in os.environ.get("ALLOWED_ORIGINS", "").split(",")
    if origin.strip()
]
ALLOWED_ORIGINS = list(dict.fromkeys(DEFAULT_ALLOWED_ORIGINS + EXTRA_ALLOWED_ORIGINS))
SUPPORTED_IMAGE_FORMATS = {"JPEG", "PNG", "WEBP"}

PROJECT_ROOT = Path(__file__).resolve().parents[2]
FRONTEND_DIST_DIR = Path(
    os.environ.get("FRONTEND_DIST_DIR", str(PROJECT_ROOT / "frontend" / "dist"))
)
FRONTEND_INDEX_FILE = FRONTEND_DIST_DIR / "index.html"

app = FastAPI(title="MAXIM-S2 Image Enhancement API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
    expose_headers=["X-Model-Version"],
)


@app.get("/", response_model=None)
def root() -> Response | dict[str, str]:
    if FRONTEND_INDEX_FILE.is_file():
        return FileResponse(FRONTEND_INDEX_FILE)
    return {
        "message": "MAXIM-S2 Image Enhancement API",
        "status": "running",
    }


@app.get("/api/health")
def health() -> dict[str, object]:
    model_loaded = is_model_loaded()
    return {
        "status": "healthy" if model_loaded else "unhealthy",
        "model": "MAXIM-S2",
        "model_loaded": model_loaded,
        "default_model": get_default_model(),
        "models": get_models(),
    }


@app.post("/api/enhance")
def enhance_uploaded_image(
    file: UploadFile = File(...),
    model_version: str = Form(default=get_default_model()),
) -> Response:
    try:
        selected_version = normalize_model_version(model_version)
    except InvalidModelVersionError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    image_bytes = file.file.read()
    if not image_bytes:
        raise HTTPException(status_code=400, detail="The uploaded file is empty.")

    try:
        with Image.open(BytesIO(image_bytes)) as uploaded_image:
            image_format = (uploaded_image.format or "").upper()
            if image_format not in SUPPORTED_IMAGE_FORMATS:
                raise HTTPException(
                    status_code=415,
                    detail="Unsupported image format. Use JPEG, PNG, or WEBP.",
                )
            uploaded_image.load()
            rgb_image = uploaded_image.convert("RGB")
    except HTTPException:
        raise
    except (
        Image.DecompressionBombError,
        OSError,
        UnidentifiedImageError,
        ValueError,
    ) as exc:
        raise HTTPException(status_code=400, detail="Invalid image file.") from exc

    try:
        enhanced_image = enhance(rgb_image, model_version=selected_version)
    except ModelInferenceError as exc:
        raise HTTPException(
            status_code=500,
            detail="Image enhancement failed.",
        ) from exc

    output = BytesIO()
    enhanced_image.save(output, format="PNG")
    return Response(
        content=output.getvalue(),
        media_type="image/png",
        headers={"X-Model-Version": selected_version},
    )


if (FRONTEND_DIST_DIR / "assets").is_dir():
    app.mount(
        "/assets",
        StaticFiles(directory=FRONTEND_DIST_DIR / "assets"),
        name="frontend-assets",
    )


@app.get("/{full_path:path}", include_in_schema=False)
def serve_frontend(full_path: str) -> FileResponse:
    if full_path.startswith("api/") or full_path == "api":
        raise HTTPException(status_code=404, detail="Not found.")
    if not FRONTEND_INDEX_FILE.is_file():
        raise HTTPException(status_code=404, detail="Not found.")

    base_dir = FRONTEND_DIST_DIR.resolve()
    candidate = (base_dir / full_path).resolve()
    try:
        candidate.relative_to(base_dir)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail="Not found.") from exc

    if candidate.is_file():
        return FileResponse(candidate)
    return FileResponse(FRONTEND_INDEX_FILE)
