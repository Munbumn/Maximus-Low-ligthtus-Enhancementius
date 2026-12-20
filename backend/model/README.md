# MAXIM-S2 Inference Module

This package provides a clean, independent pipeline for running low-light image enhancement with both the pretrained and fine-tuned MAXIM-S2 models.

## Project Directory Structure
```
backend/model/
├── best_model/
│   ├── config.json
│   └── original_model_files/   <-- Pretrained TensorFlow SavedModel
├── finetuned_model/            <-- Fine-tuned TensorFlow SavedModel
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

# Enhance using the pretrained MAXIM-S2 model (default)
pretrained_img = enhance_image(img, model_version="pretrained")
pretrained_img.save("enhanced_pretrained.png")

# Enhance using the fine-tuned MAXIM-S2 model
finetuned_img = enhance_image(img, model_version="finetuned")
finetuned_img.save("enhanced_finetuned.png")
```

Run this example with `backend` as the working directory.
