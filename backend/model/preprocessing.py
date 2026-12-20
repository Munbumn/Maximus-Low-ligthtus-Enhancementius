import numpy as np
import tensorflow as tf
from PIL import Image

def preprocess_image(pil_image, target_size=(256, 256)):
    """
    Preprocess PIL image to model input format (None, 256, 256, 3) normalized to [0, 1].
    Preserves aspect ratio by padding with zeros to target_size.
    """
    original_w, original_h = pil_image.size
    pil_image = pil_image.convert("RGB")
    
    # Calculate padding to keep aspect ratio
    ratio = min(target_size[0] / original_w, target_size[1] / original_h)
    new_w = int(original_w * ratio)
    new_h = int(original_h * ratio)
    
    resized_img = pil_image.resize((new_w, new_h), Image.Resampling.LANCZOS)
    
    # Create background canvas
    padded_img = Image.new("RGB", target_size, (0, 0, 0))
    # Paste image in the center
    pad_x = (target_size[0] - new_w) // 2
    pad_y = (target_size[1] - new_h) // 2
    padded_img.paste(resized_img, (pad_x, pad_y))
    
    # Convert to float32 tensor normalized to [0, 1]
    img_array = np.array(padded_img, dtype=np.float32) / 255.0
    input_tensor = tf.convert_to_tensor(img_array, dtype=tf.float32)
    input_tensor = tf.expand_dims(input_tensor, axis=0)
    
    metadata = {
        "original_size": (original_w, original_h),
        "pad_x": pad_x,
        "pad_y": pad_y,
        "new_w": new_w,
        "new_h": new_h
    }
    return input_tensor, metadata
