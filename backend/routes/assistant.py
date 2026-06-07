import os
import numpy as np

from flask import Blueprint, request, jsonify

from tensorflow.keras.preprocessing import image
from utils.model_loader import tomato_model
from potato_model_loader import potato_model
from models.db import get_last_chat
from potato_labels import POTATO_CLASSES
from tensorflow.keras.applications.efficientnet import preprocess_input
from utils.ai_model import ask_ai
from models.db import save_ai_chat

# assistant_bp = Blueprint("assistant", __name__)

# # Disease labels
# class_names = [
#     "Tomato Early Blight",
#     "Tomato Late Blight",
#     "Tomato Leaf Mold",
#     "Healthy Tomato"
# ]

assistant_bp = Blueprint("assistant", __name__)

# =====================================================
# OLD TOMATO MODEL CLASSES
# =====================================================

tomato_classes = [
    "Tomato Early Blight",
    "Tomato Late Blight",
    "Tomato Leaf Mold",
    "Healthy Tomato"
]


@assistant_bp.route("/assistant", methods=["POST"])
def assistant():

    user_query = request.form.get("message", "")
    previous_chats = get_last_chat(1)
    crop = request.form.get("crop")

    uploaded_file = request.files.get("file")

    disease = None
    confidence = None

    # ---------------- IMAGE PREDICTION ---------------- #

    if uploaded_file:

        temp_path = "temp.jpg"

        uploaded_file.save(temp_path)
        img = image.load_img(
            temp_path,
            target_size=(224, 224)
        )
        img_array = image.img_to_array(img)
        img_array = preprocess_input(img_array)
        img_array = np.expand_dims(img_array, axis=0)

        if crop == "tomato":

            prediction = tomato_model.predict(img_array)
            predicted_index = np.argmax(prediction)
            disease = tomato_classes[predicted_index]
            confidence = round(float(np.max(prediction)) * 100, 2)

        elif crop == "potato":
            prediction = potato_model.predict(img_array)
            predicted_index = np.argmax(prediction)
            disease = POTATO_CLASSES[predicted_index]
            confidence = round(float(np.max(prediction)) * 100, 2)
        # Delete temp image
        os.remove(temp_path)

    chat_memory = ""

    for chat in previous_chats:

         chat_memory += f"""
User: {chat['question']}
AI: {chat['answer']}
"""

    # ---------------- PROMPT CREATION ---------------- #

    prompt = ""

    # IMAGE + TEXT
    if disease and user_query:

        prompt = f"""
You are AgroIntel AI Smart Farming Assistant.

Recent Conversation Context:
{chat_memory}

Detected Disease:
{disease}

Confidence:
{confidence}%

Farmer Question:
{user_query}

Give response in SHORT and SIMPLE farmer-friendly format.

Rules:
- Maximum 8 points only
- Use easy English
- No long paragraphs
- Keep answer practical
- Use emoji headings
- Focus on direct solution
- Avoid unnecessary explanation

Format:

🌱 Problem:
(one short line)

🦠 Disease:
(one line)

⚠ Possible Reason:
- point 1
- point 2

💊 Recommended Medicine:
- medicine name
- spray advice

🌿 Fertilizer Advice:
- fertilizer suggestion

💧 Irrigation Advice:
- watering advice

🛡 Prevention:
- prevention tips

Keep response short and clean.
"""

    # ONLY IMAGE
    elif disease:

        prompt = f"""
You are AgroIntel AI Smart Farming Assistant.
Recent Conversation Context:
{chat_memory}

Detected Disease:
{disease}

Confidence:
{confidence}%

Give response in SHORT and SIMPLE farmer-friendly format.

Rules:
- Maximum 8 points only
- Use easy English
- No long paragraphs
- Keep answer practical
- Use emoji headings
- Focus on direct solution

Format:

🌱 Problem:
(one short line)

🦠 Disease:
(one line)

💊 Recommended Medicine:
- medicine name
- spray advice

🌿 Fertilizer Advice:
- fertilizer suggestion

💧 Irrigation Advice:
- watering advice

🛡 Prevention:
- prevention tips
"""

    # ONLY TEXT
    elif user_query:

        prompt = f"""
You are AgroIntel AI Smart Farming Assistant.
Recent Conversation Context:
{chat_memory}

Farmer Question:
{user_query}

Give response in SHORT and SIMPLE farmer-friendly format.

Rules:
- Maximum 8 points only
- Use easy English
- No long paragraphs
- Keep answer practical
- Use emoji headings
- Focus on direct solution
- Avoid unnecessary explanation

Format:

🌱 Problem:
(one short line)

⚠ Possible Reason:
- point 1
- point 2

💊 Recommended Medicine:
- medicine name
- spray advice

🌿 Fertilizer Advice:
- fertilizer suggestion

💧 Irrigation Advice:
- watering advice

🛡 Prevention:
- prevention tips

Keep response short and clean.
"""

    else:

        return jsonify({
            "reply": "Please upload image or ask question."
        })

    # ---------------- GEMINI RESPONSE ---------------- #

    ai_reply = ask_ai(prompt)

    save_ai_chat(
    user_id=1,
    crop="Tomato",
    symptom=disease if disease else "",
    question=user_query,
    answer=ai_reply
)
    print("CHAT SAVED SUCCESSFULLY")

    # ---------------- FINAL RESPONSE ---------------- #

    return jsonify({
        "reply": ai_reply,
        "disease": disease,
        "confidence": confidence
    })