import logging
from threading import Lock

from PIL import Image

from model import (
    DEFAULT_MODEL_VERSION,
    MODEL_REGISTRY,
    enhance_image,
    get_available_models,
)

logger = logging.getLogger(__name__)
_inference_lock = Lock()
_model_loaded = True


class ModelInferenceError(RuntimeError):
    """Raised when MAXIM-S2 inference fails."""


class InvalidModelVersionError(ValueError):
    """Raised when an unsupported MAXIM-S2 model version is requested."""


def is_model_loaded() -> bool:
    return _model_loaded


def get_default_model() -> str:
    return DEFAULT_MODEL_VERSION


def get_models() -> list[dict[str, str | bool]]:
    return get_available_models()


def normalize_model_version(model_version: str | None) -> str:
    normalized = (model_version or DEFAULT_MODEL_VERSION).strip().lower()
    if normalized not in MODEL_REGISTRY:
        valid_versions = ", ".join(MODEL_REGISTRY.keys())
        raise InvalidModelVersionError(
            f"Unsupported model version '{model_version}'. "
            f"Use one of: {valid_versions}."
        )
    return normalized


def enhance(
    pil_image: Image.Image,
    model_version: str = DEFAULT_MODEL_VERSION,
) -> Image.Image:
    normalized_version = normalize_model_version(model_version)
    try:
        with _inference_lock:
            enhanced_image = enhance_image(
                pil_image,
                model_version=normalized_version,
            )
        if not isinstance(enhanced_image, Image.Image):
            raise TypeError("MAXIM-S2 did not return a PIL image.")
        return enhanced_image
    except Exception as exc:
        logger.exception("MAXIM-S2 (%s) inference failed", normalized_version)
        raise ModelInferenceError("MAXIM-S2 inference failed.") from exc
