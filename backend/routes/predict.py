
from flask import Blueprint, request, jsonify

from utils.model_loader import tomato_model, predict_disease_image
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
        file = request.files.get("file") or request.files.get("image")
        if not file or not file.filename:
            return jsonify({"error": "No image uploaded"}), 400

        disease, confidence = predict_disease_image(tomato_model, file, class_names)
        info = disease_data[disease]

        return jsonify({
            "disease": disease,
            "confidence": confidence,
            "cause": info["cause"],
            "symptoms": info["symptoms"],
            "fertilizer": info["fertilizer"],
            "medicine": info["medicine"],
            "prevention": info["prevention"],
            "severity": info["severity"],
            "irrigation": info["irrigation"]
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500