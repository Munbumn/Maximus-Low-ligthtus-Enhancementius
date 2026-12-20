# MAXIM-S2 Pretrained Inference Module

This package provides a clean, independent pipeline for running pretrained low-light image enhancement with MAXIM-S2.

## Project Directory Structure
```
backend/model/
├── best_model/
│   ├── config.json
│   └── original_model_files/   <-- TensorFlow SavedModel assets
├── preprocessing.py
├── postprocessing.py
├── inference.py
├── requirements.txt
├── model_info.json
└── README.md
```

## Requirements
- Python 3.8+
- TensorFlow >= 2.15.0
- Pillow
- NumPy

Install using:
```bash
pip install -r requirements.txt
```

## Example Usage
```python
from PIL import Image
from model import enhance_image

# Load low-light image
img = Image.open("low_light.png")

# Enhance using the packaged MAXIM-S2 pipeline
enhanced_img = enhance_image(img)

# Save the enhanced output
enhanced_img.save("enhanced_result.png")
```

Run this example with `backend` as the working directory.
