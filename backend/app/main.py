from io import BytesIO

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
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

ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]
SUPPORTED_IMAGE_FORMATS = {"JPEG", "PNG", "WEBP"}

app = FastAPI(title="MAXIM-S2 Image Enhancement API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
    expose_headers=["X-Model-Version"],
)


@app.get("/")
def root() -> dict[str, str]:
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
