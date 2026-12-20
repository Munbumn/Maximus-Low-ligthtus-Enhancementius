
import numpy as np
import tensorflow as tf
from PIL import Image


def postprocess_image(output_tensors, metadata):
    """
    Convert the selected MAXIM-S2 model output into a PIL image.

    The final full-resolution output is selected explicitly
    using the SavedModel output key: add_255.
    """

    # 1. Select the final model output
    if isinstance(output_tensors, dict):
        output_key = "tf.__operators__.add_255"

        if output_key not in output_tensors:
            raise KeyError(
                f"Expected output '{output_key}' was not found. "
                f"Available outputs: {list(output_tensors.keys())}"
            )

        img_tensor = output_tensors[output_key]

    elif isinstance(output_tensors, (list, tuple)):
        img_tensor = output_tensors[-1]

        if isinstance(img_tensor, (list, tuple)):
            img_tensor = img_tensor[-1]

    else:
        img_tensor = output_tensors

    # 2. Convert TensorFlow tensor to NumPy array
    img_array = tf.squeeze(img_tensor, axis=0).numpy()

    # 3. Clip values to valid RGB range
    img_array = np.clip(img_array, 0.0, 1.0)

    # 4. Convert float values to 8-bit RGB
    img_array = (img_array * 255.0).round().astype(np.uint8)

    # 5. Convert array to PIL image
    padded_img = Image.fromarray(img_array, mode="RGB")

    # 6. Remove padding added during preprocessing
    pad_x = metadata["pad_x"]
    pad_y = metadata["pad_y"]
    new_w = metadata["new_w"]
    new_h = metadata["new_h"]

    cropped_img = padded_img.crop(
        (
            pad_x,
            pad_y,
            pad_x + new_w,
            pad_y + new_h
        )
    )

    # 7. Restore original image dimensions
    original_w, original_h = metadata["original_size"]

    restored_img = cropped_img.resize(
        (original_w, original_h),
        Image.Resampling.LANCZOS
    )

    return restored_img
