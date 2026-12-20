import os
import tensorflow as tf
from PIL import Image
from .preprocessing import preprocess_image
from .postprocessing import postprocess_image

# Resolve local model directory path relative to this file
MODEL_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "best_model", "original_model_files")

# Global model loading to avoid latency on request
print("Loading MAXIM-S2 pretrained model...")
model = tf.saved_model.load(MODEL_DIR)
infer_fn = model.signatures['serving_default']
print("MAXIM-S2 model loaded successfully.")

def enhance_image(pil_image: Image.Image) -> Image.Image:
    """
    Enhance a low-light PIL image with the MAXIM-S2 model.
    Accepts a PIL Image, returns the enhanced PIL Image.
    """
    input_tensor, metadata = preprocess_image(pil_image)
    outputs = infer_fn(input_tensor)
    enhanced_image = postprocess_image(outputs, metadata)
    return enhanced_image
