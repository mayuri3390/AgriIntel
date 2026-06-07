
import os
import numpy as np

from flask import Blueprint, request, jsonify
from tensorflow.keras.preprocessing import image
from tensorflow.keras.applications.efficientnet import preprocess_input

from utils.model_loader import tomato_model
from utils.disease_info import disease_data
predict_bp = Blueprint("predict", __name__)

# Disease labels
class_names = [
    "Tomato Early Blight",
    "Tomato Late Blight",
    "Tomato Leaf Mold",
    "Healthy Tomato"
]


@predict_bp.route("/predict", methods=["POST"])
def predict():

    try:

        # Check image uploaded
        if "file" not in request.files:
            return jsonify({
                "error": "No image uploaded"
            }), 400

        file = request.files["file"]

        # Temp image path
        temp_path = "temp.jpg"

        # Save image
        file.save(temp_path)

        # Load image
        img = image.load_img(
            temp_path,
            target_size=(224, 224)
        )

        # Convert image to array
        img_array = image.img_to_array(img)

        # Expand dimensions
        img_array = np.expand_dims(img_array, axis=0)

        # EfficientNet preprocessing
        img_array = preprocess_input(img_array)

        # Predict
        prediction = tomato_model.predict(img_array)

        # Highest prediction index
        predicted_index = np.argmax(prediction)

        # Disease name
        disease = class_names[predicted_index]

        # Confidence
        confidence = float(np.max(prediction) * 100)

        # Delete temp image
        if os.path.exists(temp_path):
            os.remove(temp_path)

        info = disease_data[disease]


        print({
    "disease": disease,
    "confidence": round(confidence, 2),
    "cause": info["cause"],
    "symptoms": info["symptoms"],
    "fertilizer": info["fertilizer"],
    "medicine": info["medicine"],
    "prevention": info["prevention"],
    "severity": info["severity"],
    "irrigation": info["irrigation"]
})

        return jsonify({
    "disease": disease,
    "confidence": round(confidence, 2),
    "cause": info["cause"],
    "symptoms": info["symptoms"],
    "fertilizer": info["fertilizer"],
    "medicine": info["medicine"],
    "prevention": info["prevention"],
    "severity": info["severity"],
    "irrigation": info["irrigation"]
})

    except Exception as e:

        return jsonify({
            "error": str(e)
        }), 500