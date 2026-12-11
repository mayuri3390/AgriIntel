from flask import Blueprint, request, jsonify
from utils.ai_model import call_gemini, extract_crop
from utils.weather import API_KEY as WEATHER_FALLBACK_KEY
import re
import requests
import os
from deep_translator import GoogleTranslator
from utils.rag_engine import load_db, similarity_search
from models.db import get_connection
from dotenv import load_dotenv

BACKEND_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
load_dotenv(dotenv_path=os.path.join(BACKEND_DIR, ".env"), override=False)

WEATHER_API_KEY = os.getenv("WEATHER_API_KEY") or WEATHER_FALLBACK_KEY

chatbot = Blueprint("chatbot", __name__)

load_db()


def save_farmer_memory(user_id, crop, issue, recommendation):
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        INSERT INTO crop_memory (user_id, crop, issue, recommendation)
        VALUES (?, ?, ?, ?)
    """, (user_id, crop, issue, recommendation))

    conn.commit()
    conn.close()



# -----------------------------
# 🌐 TRANSLATION FUNCTIONS
# -----------------------------


def translate_to_english(text):
    try:
        return GoogleTranslator(source='auto', target='en').translate(text)
    except Exception as e:
        print("Translation Error:", e)
        return text


def translate_from_english(text, target_lang):
    try:
        return GoogleTranslator(source='en', target=target_lang).translate(text)
    except Exception as e:
        print("Translation Error:", e)
        return text


# -----------------------------
# 🌦 WEATHER
# -----------------------------
def get_weather(lat, lon):
    try:
        url = f"https://api.openweathermap.org/data/2.5/weather?lat={lat}&lon={lon}&appid={WEATHER_API_KEY}&units=metric"
        data = requests.get(url, timeout=10).json()

        return {
            "city": data.get("name", "Unknown"),
            "temp": data.get("main", {}).get("temp", "N/A"),
            "humidity": data.get("main", {}).get("humidity", "N/A"),
            "condition": data.get("weather", [{}])[0].get("description", "Unavailable")
        }

    except Exception as e:
        print("Weather Error:", e)
        return {
            "city": "Unknown",
            "temp": "N/A",
            "humidity": "N/A",
            "condition": "Unavailable"
        }


def _strip_heading_prefix(line, heading):
    """Strip markdown/emoji heading prefix and return any inline text after ':'."""
    cleaned = re.sub(r"^[\s*#🌱💡⚠•\-]+", "", line).strip()
    pattern = rf"^{heading}\s*:?\s*"
    return re.sub(pattern, "", cleaned, flags=re.IGNORECASE).strip()


def format_ai_response(text):
    try:
        problem = ""
        solution = []
        advice = ""

        lines = text.split("\n")
        current_section = ""

        for raw_line in lines:
            line = raw_line.strip()
            if not line:
                continue

            lower_clean = re.sub(r"[*_#🌱💡⚠]", "", line).strip().lower()

            if lower_clean.startswith("problem"):
                current_section = "problem"
                inline = _strip_heading_prefix(line, "problem")
                if inline:
                    problem = inline
                continue

            if lower_clean.startswith("solution"):
                current_section = "solution"
                inline = _strip_heading_prefix(line, "solution")
                if inline:
                    solution.append(inline)
                continue

            if lower_clean.startswith("advice"):
                current_section = "advice"
                inline = _strip_heading_prefix(line, "advice")
                if inline:
                    advice += (" " if advice else "") + inline
                continue

            if current_section == "problem" and not problem:
                problem = line
            elif current_section == "solution":
                item = re.sub(r"^(?:[✔➤\-•*]|\d+[.)])\s*", "", line).strip()
                if item:
                    solution.append(item)
            elif current_section == "advice":
                advice += (" " if advice else "") + line

        # Preserve actual AI text instead of replacing with fixed hardcoded strings
        if not problem and not solution and not advice:
            non_empty = [l.strip() for l in lines if l.strip()]
            if non_empty:
                problem = non_empty[0]
                for extra in non_empty[1:]:
                    cleaned_item = re.sub(r"^(?:[✔➤\-•*]|\d+[.)])\s*", "", extra).strip()
                    if cleaned_item:
                        solution.append(cleaned_item)
                advice = non_empty[-1] if len(non_empty) > 1 else non_empty[0]

        if not problem and solution:
            problem = solution[0]
        if not advice and solution:
            advice = solution[-1]

        return {
            "problem": problem.strip(),
            "solution": solution,
            "advice": advice.strip()
        }

    except Exception as e:
        print("FORMAT ERROR:", e)
        return {
            "problem": "",
            "solution": [],
            "advice": text
        }


def save_chat(user_id, question, answer):
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        INSERT INTO ai_chat_history (user_id, question, answer)
        VALUES (?, ?, ?)
    """, (user_id, question, answer))

    conn.commit()
    conn.close()


def get_last_context(user_id, current_question):
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        SELECT question, answer 
        FROM ai_chat_history
        WHERE user_id = ?
        ORDER BY id DESC
        LIMIT 1
    """, (user_id,))

    row = cursor.fetchone()
    conn.close()

    if row and row["question"] and is_related(row["question"], current_question):
        return f"""
Previous Question: {row['question']}
Previous Answer: {row['answer']}
"""
    return ""


def is_related(prev_q, current_q):
    stopwords = {
        "what", "when", "where", "which", "how", "why", "can", "should", "the",
        "and", "for", "with", "this", "that", "from", "into", "about", "your",
        "are", "is", "in", "on", "to", "of", "my", "i", "a", "an", "do"
    }
    prev_words = {w for w in re.findall(r"[a-z]+", prev_q.lower()) if len(w) > 2 and w not in stopwords}
    curr_words = {w for w in re.findall(r"[a-z]+", current_q.lower()) if len(w) > 2 and w not in stopwords}

    if prev_words & curr_words:
        return True

    follow_up_phrases = ("it", "this", "that", "they", "them", "more", "next", "how much", "what else")
    curr_lower = current_q.lower()
    return len(curr_words) <= 3 and any(p in curr_lower for p in follow_up_phrases)


def get_last_memory(user_id):
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        SELECT crop, issue, recommendation
        FROM crop_memory
        WHERE user_id = ?
        ORDER BY id DESC
        LIMIT 1
    """, (user_id,))

    row = cursor.fetchone()
    conn.close()

    return row


# -----------------------------
# 🤖 CHATBOT ROUTE
# -----------------------------
@chatbot.route("/chatbot", methods=["POST"])
def chat():
    try:
        data = request.get_json(silent=True) or {}
        print("Incoming:", data)

        original_question = (data.get("message") or "").strip()
        if not original_question:
            return jsonify({
                "error": "Message is required.",
                "reply": {
                    "problem": "No question provided.",
                    "solution": [],
                    "advice": "Please enter an agriculture-related question."
                }
            }), 400

        user_id = data.get("user_id") or 1
        lat = data.get("lat") or 18.52   # fallback Pune
        lon = data.get("lon") or 73.85
        user_lang = data.get("language", "en")

        last_memory = get_last_memory(user_id)
        context_memory = ""
        if last_memory:
            context_memory = f"""
        Previous Farmer Data:
        Crop: {last_memory['crop']}
        Issue: {last_memory['issue']}
        Previous Advice: {last_memory['recommendation']}
        """

        question = translate_to_english(original_question) if user_lang != "en" else original_question
        chat_context = get_last_context(user_id, question)
        context_memory = context_memory + chat_context

        # 🌦 Weather
        weather = get_weather(lat, lon)

        # 🔍 RAG
        docs = similarity_search(question, k=3)
        rag_context = "\n".join(doc for doc in docs if doc)

        # 🤖 Prompt
        prompt = f"""
You are AgroIntel Smart Agriculture AI Assistant.

Farmer Question:
{question}

{context_memory}

Agriculture Knowledge Base (RAG Context):
{rag_context}

Location: {weather['city']}

Weather:
Temperature: {weather['temp']}°C
Humidity: {weather['humidity']}%
Condition: {weather['condition']}

Instructions:
- Answer dynamically based on the farmer's exact question.
- If question is related to previous problem -> continue solution.
- If new question -> answer fresh.
- Use simple, farmer-friendly English and short sentences.
- Use bullet points (✔) in Solution (max 5-6 points).
- Connect advice with the current weather and RAG knowledge when relevant.
- Avoid unsupported chemical pesticide or fertilizer dosages; recommend following product labels, soil testing, and consulting a local agricultural expert when needed.

Format strictly like this:

🌱 Problem:
(one clear line describing the issue or topic)

💡 Solution:
✔ Step 1
✔ Step 2
✔ Step 3

⚠ Advice:
(one or two lines with weather/soil-testing/expert guidance)
"""

        ok, response_en, error_msg = call_gemini(prompt)
        if not ok:
            return jsonify({
                "location": weather["city"],
                "temperature": weather["temp"],
                "condition": weather["condition"],
                "humidity": weather["humidity"],
                "error": error_msg,
                "reply": error_msg,
                "language": user_lang
            }), 502

        formatted_response = format_ai_response(response_en)

        # Translate structured fields after parsing so headings are never broken
        if user_lang != "en":
            formatted_response = {
                "problem": translate_from_english(formatted_response["problem"], user_lang)
                if formatted_response["problem"] else "",
                "solution": [
                    translate_from_english(item, user_lang)
                    for item in formatted_response["solution"]
                ],
                "advice": translate_from_english(formatted_response["advice"], user_lang)
                if formatted_response["advice"] else "",
            }

        saved_summary = (
            f"Problem: {formatted_response['problem']} | "
            f"Solution: {'; '.join(formatted_response['solution'])} | "
            f"Advice: {formatted_response['advice']}"
        )
        save_chat(user_id, question, saved_summary)

        detected_crop = extract_crop(question) or "General"
        save_farmer_memory(
            user_id,
            crop=detected_crop,
            issue=question,
            recommendation=saved_summary[:200]
        )

        return jsonify({
            "location": weather["city"],
            "temperature": weather["temp"],
            "condition": weather["condition"],
            "humidity": weather["humidity"],
            "reply": formatted_response,
            "language": user_lang
        })

    except Exception as e:
        print("🔥 CHATBOT ERROR:", str(e))
        return jsonify({
            "error": str(e),
            "reply": "AI service unavailable. Please try again."
        }), 500