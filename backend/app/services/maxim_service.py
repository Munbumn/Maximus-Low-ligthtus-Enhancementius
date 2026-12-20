import logging
from threading import Lock

from PIL import Image

from model import enhance_image

logger = logging.getLogger(__name__)
_inference_lock = Lock()
_model_loaded = True


class ModelInferenceError(RuntimeError):
    """Raised when MAXIM-S2 inference fails."""


def is_model_loaded() -> bool:
    return _model_loaded


def enhance(pil_image: Image.Image) -> Image.Image:
    try:
        with _inference_lock:
            enhanced_image = enhance_image(pil_image)
        if not isinstance(enhanced_image, Image.Image):
            raise TypeError("MAXIM-S2 did not return a PIL image.")
        return enhanced_image
    except Exception as exc:
        logger.exception("MAXIM-S2 inference failed")
        raise ModelInferenceError("MAXIM-S2 inference failed.") from exc
