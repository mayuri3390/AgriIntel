from flask import Blueprint, request, jsonify

from tensorflow.keras.preprocessing import image

import numpy as np

from potato_model_loader import potato_model

from potato_labels import POTATO_CLASSES


potato_bp = Blueprint('potato_bp', __name__)


@potato_bp.route('/predict-potato', methods=['POST'])

def predict_potato():

    file = request.files['image']

    filepath = "temp.jpg"

    file.save(filepath)

    img = image.load_img(filepath, target_size=(224,224))

    img_array = image.img_to_array(img)

    img_array = np.expand_dims(img_array, axis=0)

    img_array = img_array / 255.0

    prediction = potato_model.predict(img_array)

    class_index = np.argmax(prediction)

    confidence = float(np.max(prediction))

    result = POTATO_CLASSES[class_index]

    return jsonify({
        "disease": result,
        "confidence": confidence
    })