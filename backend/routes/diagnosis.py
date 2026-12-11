import os
import pandas as pd
from flask import Blueprint, request, jsonify
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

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

PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SYMPTOMS_CSV = os.path.join(PROJECT_ROOT, "database", "symptoms_dataset.csv")
RECOMMENDATION_CSV = os.path.join(PROJECT_ROOT, "database", "recommendation_dataset.csv")

_symptoms_df = None
_recommendation_df = None


def _load_datasets():
    global _symptoms_df, _recommendation_df
    if _symptoms_df is None and os.path.exists(SYMPTOMS_CSV):
        _symptoms_df = pd.read_csv(SYMPTOMS_CSV).dropna(how="all")
    if _recommendation_df is None and os.path.exists(RECOMMENDATION_CSV):
        _recommendation_df = pd.read_csv(RECOMMENDATION_CSV).dropna(how="all")


@diagnosis_bp.route('/diagnose', methods=['POST'])
def diagnose_symptoms():
    """Diagnose crop issue from crop name and symptoms using the CSV knowledge datasets."""
    try:
        data = request.get_json() or {}
        crop = (data.get("crop") or "").strip()
        symptoms = (data.get("symptoms") or "").strip()
        user_id = data.get("user_id")

        if not crop or not symptoms:
            return jsonify({"error": "Crop and symptoms are required"}), 400

        _load_datasets()
        if _symptoms_df is None or _symptoms_df.empty:
            return jsonify({"error": "Symptoms dataset not available"}), 500

        crop_rows = _symptoms_df[_symptoms_df["crop_name"].str.lower() == crop.lower()]
        if crop_rows.empty:
            crop_rows = _symptoms_df

        corpus = crop_rows["symptoms"].astype(str).tolist()
        vectorizer = TfidfVectorizer()
        matrix = vectorizer.fit_transform(corpus + [symptoms])
        scores = cosine_similarity(matrix[-1], matrix[:-1]).flatten()

        best_pos = int(scores.argmax())
        best_score = float(scores[best_pos])
        best_row = crop_rows.iloc[best_pos]

        disease = str(best_row["disease"])
        severity = str(best_row["severity"])
        recommendation = str(best_row["recommendation"])

        rec_row = None
        if _recommendation_df is not None and not _recommendation_df.empty:
            matches = _recommendation_df[_recommendation_df["disease"].str.lower() == disease.lower()]
            if not matches.empty:
                rec_row = matches.iloc[0]

        cause = str(rec_row["why"]) if rec_row is not None else f"{disease} symptoms matched for {crop}."
        how = str(rec_row["how"]) if rec_row is not None else recommendation
        treatment = f"{rec_row['treatment']}. {how}" if rec_row is not None else recommendation
        yield_gain = str(rec_row["expected_yield_gain"]) if rec_row is not None else "Protects crop yield when treated early"
        confidence_pct = round(min(96.0, max(55.0, best_score * 100 + 45.0)), 1)

        if user_id:
            save_chat_history(
                user_id=user_id,
                crop=crop,
                symptom=symptoms,
                question=f"{crop}: {symptoms}",
                answer=f"{disease} - {treatment}"
            )
            save_crop_memory(
                user_id=user_id,
                crop=crop,
                issue=disease,
                recommendation=treatment
            )

        return jsonify({
            "disease": disease,
            "severity": severity,
            "cause": cause,
            "medicine": treatment,
            "prevention": str(rec_row["final_recommendation"]) if rec_row is not None else recommendation,
            "expected_yield_gain": yield_gain,
            "confidence": confidence_pct
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@diagnosis_bp.route('/agri-assistant', methods=['POST'])
def agri_assistant():
    data = request.get_json() or {}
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

    chat_history = get_recent_chat_history(user_id, limit=3) if user_id else None
    previous_crop_memory = get_crop_memory(user_id, crop) if (user_id and crop) else None

    response = generate_agri_response(
        question,
        chat_history=chat_history,
        crop_memory=previous_crop_memory
    )

    if response.get("title") == "AgroIntel AI Error":
        return jsonify(response), 502

    # ---------------- MEMORY ENHANCEMENT ----------------
    if user_id:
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
            crop=crop or "General",
            symptom=symptom or "",
            question=question,
            answer=response["answer"]
        )

        # Save important crop memory if crop exists
        if crop:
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

