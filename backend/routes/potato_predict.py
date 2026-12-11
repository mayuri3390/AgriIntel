from flask import Blueprint, request, jsonify

from potato_model_loader import potato_model
from potato_labels import POTATO_CLASSES
from utils.model_loader import predict_disease_image
from utils.disease_info import disease_data

potato_bp = Blueprint('potato_bp', __name__)


@potato_bp.route('/predict-potato', methods=['POST'])
def predict_potato():
    try:
        file = request.files.get('image') or request.files.get('file')
        if not file or not file.filename:
            return jsonify({"error": "No image uploaded"}), 400

        disease, confidence = predict_disease_image(potato_model, file, POTATO_CLASSES)
        info = disease_data.get(disease, {})

        return jsonify({
            "disease": disease,
            "confidence": confidence,
            "cause": info.get("cause", ""),
            "symptoms": info.get("symptoms", ""),
            "fertilizer": info.get("fertilizer", ""),
            "medicine": info.get("medicine", ""),
            "prevention": info.get("prevention", ""),
            "severity": info.get("severity", ""),
            "irrigation": info.get("irrigation", "")
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500