from flask import Blueprint, request, jsonify
from utils.weather import get_weather
from utils.ai_model import (
    is_agri_related,
    generate_agri_response,
    extract_crop,
    extract_symptom,
    save_chat_history,
    get_recent_chat_history,
    get_crop_memory,
    save_crop_memory
)

diagnosis_bp = Blueprint('diagnosis', __name__)

@diagnosis_bp.route('/agri-assistant', methods=['POST'])
def agri_assistant():
    data = request.get_json()
    question = data.get("question", "")
    user_id = data.get("user_id")

    if not question.strip():
        return jsonify({"error": "Question is required"}), 400

    if not is_agri_related(question):
        return jsonify({
            "title": "Non-Agriculture Question",
            "answer": "I am AgroIntel AI Assistant and I can only help with agriculture-related questions.",
            "fertilizer": "",
            "pesticide": "",
            "advice": "Please ask crop, disease, fertilizer, pest, soil, irrigation, or farming-related questions.",
            "prevention": ""
        })

    crop = extract_crop(question)
    symptom = extract_symptom(question)

    response = generate_agri_response(question)

    # ---------------- MEMORY ENHANCEMENT ----------------
    memory_note = ""

    if user_id and crop:
        previous_crop_memory = get_crop_memory(user_id, crop)

        if previous_crop_memory:
            memory_note = (
                f" Previous farm memory: Earlier, your {crop} crop had issue: "
                f"{previous_crop_memory['issue']}. Recommended action was: "
                f"{previous_crop_memory['recommendation']}."
            )

        response["advice"] += memory_note

        # Save chat history
        save_chat_history(
            user_id=user_id,
            crop=crop,
            symptom=symptom,
            question=question,
            answer=response["answer"]
        )

        # Save important crop memory if crop exists
        save_crop_memory(
            user_id=user_id,
            crop=crop,
            issue=response["title"],
            recommendation=response["fertilizer"]
        )

    return jsonify(response)


@diagnosis_bp.route('/weather-advice', methods=['POST'])
def weather_advice():
    try:
        data = request.get_json()

        question = data.get("question")
        city = data.get("city")

        weather = get_weather(city)

        if not weather:
            return jsonify({"error": "Weather not found"}), 400

        temp = weather["temperature"]
        condition = weather["condition"]

        # Smart logic
        if condition == "Rain":
            advice = "Avoid fertilizer application. Rain may wash nutrients."
        elif temp > 35:
            advice = "High temperature. Use light irrigation and avoid strong fertilizers."
        elif temp < 20:
            advice = "Cool weather. Nitrogen fertilizers work well."
        else:
            advice = "Weather is stable. Use balanced NPK fertilizer."

        return jsonify({
            "weather": weather,
            "advice": advice
        })

    except Exception as e:
        print("WEATHER ERROR:", e)
        return jsonify({"error": str(e)}), 500

