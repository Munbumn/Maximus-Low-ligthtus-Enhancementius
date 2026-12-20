import os
from threading import Lock
import tensorflow as tf
from PIL import Image
from .preprocessing import preprocess_image
from .postprocessing import postprocess_image

# Resolve local model directories relative to this file
MODEL_ROOT = os.path.dirname(os.path.abspath(__file__))

DEFAULT_MODEL_VERSION = "pretrained"

MODEL_REGISTRY = {
    "pretrained": {
        "id": "pretrained",
        "label": "Pretrained",
        "name": "MAXIM-S2 Pretrained",
        "dir": os.path.join(MODEL_ROOT, "best_model", "original_model_files"),
    },
    "finetuned": {
        "id": "finetuned",
        "label": "Fine-tuned",
        "name": "MAXIM-S2 Fine-tuned",
        "dir": os.path.join(MODEL_ROOT, "finetuned_model"),
    },
}

_loaded_models = {}
_infer_fns = {}
_load_lock = Lock()


def get_available_models() -> list[dict[str, str | bool]]:
    """Return metadata and readiness status for each MAXIM-S2 model version."""
    models = []
    for model_id, info in MODEL_REGISTRY.items():
        models.append(
            {
                "id": info["id"],
                "label": info["label"],
                "name": info["name"],
                "available": os.path.isdir(info["dir"]),
                "loaded": model_id in _infer_fns,
            }
        )
    return models


def load_model(model_version: str = DEFAULT_MODEL_VERSION):
    """Load and cache the requested MAXIM-S2 SavedModel version."""
    if model_version not in MODEL_REGISTRY:
        valid_versions = ", ".join(MODEL_REGISTRY.keys())
        raise ValueError(
            f"Unsupported model version '{model_version}'. "
            f"Available versions: {valid_versions}."
        )

    if model_version in _infer_fns:
        return _infer_fns[model_version]

    with _load_lock:
        if model_version in _infer_fns:
            return _infer_fns[model_version]

        info = MODEL_REGISTRY[model_version]
        model_dir = info["dir"]
        if not os.path.isdir(model_dir):
            raise FileNotFoundError(
                f"Model directory for '{model_version}' was not found: {model_dir}"
            )

        print(f"Loading {info['name']} model...")
        loaded_model = tf.saved_model.load(model_dir)
        infer_fn = loaded_model.signatures["serving_default"]
        _loaded_models[model_version] = loaded_model
        _infer_fns[model_version] = infer_fn
        print(f"{info['name']} model loaded successfully.")
        return infer_fn


# Global loading of the default model to avoid latency on first request.
# The fine-tuned model is loaded on demand and cached on first use (or preloaded
# at startup when PRELOAD_ALL_MODELS=1).
load_model(DEFAULT_MODEL_VERSION)
if os.environ.get("PRELOAD_ALL_MODELS", "").lower() in {"1", "true", "yes"}:
    for _version in MODEL_REGISTRY:
        load_model(_version)


def enhance_image(
    pil_image: Image.Image,
    model_version: str = DEFAULT_MODEL_VERSION,
) -> Image.Image:
    """
    Enhance a low-light PIL image with the selected MAXIM-S2 model version.
    Accepts a PIL Image and optional model_version ('pretrained' or 'finetuned'),
    returns the enhanced PIL Image.
    """
    infer_fn = load_model(model_version)
    input_tensor, metadata = preprocess_image(pil_image)

    _, kwarg_signature = infer_fn.structured_input_signature
    if kwarg_signature and "input_1" in kwarg_signature:
        outputs = infer_fn(input_1=input_tensor)
    elif kwarg_signature and len(kwarg_signature) == 1:
        input_key = next(iter(kwarg_signature.keys()))
        outputs = infer_fn(**{input_key: input_tensor})
    else:
        outputs = infer_fn(input_tensor)

    enhanced_image = postprocess_image(outputs, metadata)
    return enhanced_image
