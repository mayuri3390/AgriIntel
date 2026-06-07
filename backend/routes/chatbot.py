from flask import Blueprint, request, jsonify
from utils.ai_model import ask_ai
# from google import genai
# import google.generativeai as genai
import requests
import os
from deep_translator import GoogleTranslator
from utils.rag_engine import load_db, similarity_search
from models.db import get_connection
from deep_translator import GoogleTranslator

from dotenv import load_dotenv
import os

load_dotenv()

WEATHER_API_KEY = os.getenv("WEATHER_API_KEY")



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
        data = requests.get(url).json()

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


def format_ai_response(text):
    try:
        problem = ""
        solution = []
        advice = ""

        lines = text.split("\n")
        current_section = ""

        for line in lines:
            line = line.strip()

            if not line:
                continue

            # Detect sections
            if "problem" in line.lower():
                current_section = "problem"
                continue

            elif "solution" in line.lower():
                current_section = "solution"
                continue

            elif "advice" in line.lower():
                current_section = "advice"
                continue

            # Fill data based on section
            if current_section == "problem" and not problem:
                problem = line

            elif current_section == "solution":
                if line.startswith("✔") or line.startswith("-") or line.startswith("•"):
                    solution.append(line.replace("✔", "").replace("-", "").replace("•", "").strip())

            elif current_section == "advice":
                advice += " " + line

        # 🔥 fallback if AI didn't give problem
        if not problem:
            problem = "Plant stress due to weather or nutrient issue"

        # 🔥 fallback if no advice
        if not advice:
            advice = "Monitor plants regularly and adjust watering & care based on weather."

        return {
            "problem": problem,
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
    


from models.db import get_connection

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
        ORDER BY created_at DESC
        LIMIT 1
    """, (user_id,))

    row = cursor.fetchone()
    conn.close()

    if row and is_related(row["question"], current_question):
        return f"""
Previous Question: {row['question']}
Previous Answer: {row['answer']}
"""
    return ""   # ❌ ignore if not related


def is_related(prev_q, current_q):
    keywords = ["leaf", "crop", "yellow", "spot", "disease", "rice", "tomato"]

    prev_q = prev_q.lower()
    current_q = current_q.lower()

    match_count = sum(1 for k in keywords if k in prev_q and k in current_q)

    return match_count >= 2

def get_last_memory(user_id):
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        SELECT crop, issue, recommendation
        FROM crop_memory
        WHERE user_id = ?
        ORDER BY last_updated DESC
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
        data = request.get_json()
        user_id = data.get("user_id")
        last_memory = get_last_memory(user_id)

        context_memory = ""

        if last_memory:
            context_memory = f"""
        Previous Farmer Data:
        Crop: {last_memory['crop']}
         Issue: {last_memory['issue']}
        Previous Advice: {last_memory['recommendation']}
        """

        print("Incoming:", data)  # DEBUG

        original_question = data.get("message")
        lat = data.get("lat") or 18.52   # fallback Pune
        lon = data.get("lon") or 73.85

        user_lang = data.get("language", "en")

        user_id = data.get("user_id", 1)
        question = translate_to_english(original_question) if user_lang != "en" else original_question
        chat_context = get_last_context(user_id, question)
        context_memory = context_memory + chat_context


        # 🌦 Weather
        weather = get_weather(lat, lon)

        # 🔍 RAG
        docs = similarity_search(question, k=3)
        context = "\n".join(docs)

        # 🌐 Language mapping
        lang_map = {
            "en": "English",
            "hi": "Hindi",
            "mr": "Marathi"
        }

        response_lang = lang_map.get(user_lang, "English")

        # 🤖 Prompt
        prompt = f"""
You are AgroIntel Smart Agriculture AI Assistant.

Farmer Question:
{question}

{context_memory}

Location: {weather['city']}

Weather:
Temperature: {weather['temp']}°C
Humidity: {weather['humidity']}%
Condition: {weather['condition']}

Instructions:
- If question is related to previous problem → continue solution
- If new question → answer fresh
- Answer in VERY SIMPLE language
- Use SHORT sentences
- Use bullet points (✔ or ➤)
- Max 5–6 points only
- Focus on practical solution
- Avoid technical words
- Always connect with weather
- Be farmer friendly

Format like this:

🌱 Problem:
(one line)

💡 Solution:
✔ Step 1
✔ Step 2
✔ Step 3

⚠ Advice:
(one or two lines ONLY)

Keep response clean and easy for farmers.
"""

        response_en = ask_ai(prompt)
        # 🤖 Gemini API CALL
        # response = client.models.generate_content(
        #     model="gemini-2.5-flash",
        #     contents=prompt
        # )

        # if hasattr(response, "text") and response.text:
        #     response_en = response.text
        # else:
        #     response_en = "No response generated from AI." 

        # 🌐 Translate back
        final_response = (
            translate_from_english(response_en, user_lang)
            if user_lang != "en"
            else response_en
        )
        formatted_response = format_ai_response(final_response)

        save_chat(user_id, question, final_response)

        save_farmer_memory(
            user_id,
            crop=question,
            issue=question,
            recommendation=str(final_response)[:200]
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
            "reply": "AI service unavailable. Please try again."
        }), 500