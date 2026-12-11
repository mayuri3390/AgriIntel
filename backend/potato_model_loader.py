import os
from utils.model_loader import build_efficientnet_classifier

BACKEND_DIR = os.path.dirname(os.path.abspath(__file__))
POTATO_WEIGHTS_PATH = os.path.join(BACKEND_DIR, "models", "potato.weights.h5")

print("Loading Potato AI Model...")
potato_model = build_efficientnet_classifier(3, POTATO_WEIGHTS_PATH)
print("Potato Model Loaded Successfully")
