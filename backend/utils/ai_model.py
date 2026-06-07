from dotenv import load_dotenv
import os

load_dotenv()

API_KEY = os.getenv("API_KEY")



import requests
print(API_KEY)
# API_KEY = "AIzaSyArwETC3QE9LJySUJ5eGs0qgGOu-EDjMFw"

URL = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={API_KEY}"


def ask_ai(prompt): 

    headers = {
        "Content-Type": "application/json"
    }

    data = {
        "contents": [
            {
                "parts": [
                    {
                        "text": prompt
                    }
                ]
            }
        ]
    }

    try:

        response = requests.post(
            URL,
            headers=headers,
            json=data
        )

        result = response.json()

        print(result)

        if "candidates" in result:

            return result["candidates"][0]["content"]["parts"][0]["text"]

        elif "error" in result:

            print("GEMINI ERROR:", result["error"])

            return """
🌱 AgroIntel AI

⚠ AI servers are currently busy.

Please try again after few seconds.
"""

        else:

            return "No AI response generated."

    except Exception as e:

        return f"AI Service Error: {str(e)}"



# import requests

# API_KEY = "AIzaSyArwETC3QE9LJySUJ5eGs0qgGOu-EDjMFw"

# URL = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={API_KEY}"


# def ask_ai(prompt):

#     try:

#         payload = {
#             "contents": [
#                 {
#                     "parts": [
#                         {
#                             "text": prompt
#                         }
#                     ]
#                 }
#             ]
#         }

#         response = requests.post(
#             URL,
#             json=payload
#         )

#         data = response.json()

#         print(data)

#         if "candidates" in data:

#             return data["candidates"][0]["content"]["parts"][0]["text"]

#         return str(data)

#     except Exception as e:

#         print("GEMINI ERROR:", e)

#         return "AI service temporarily unavailable."
# import requests

# API_KEY = "AIzaSyAjlJUxTeULvAOb_ikwTyPhGT8sUl9A6_4"
# URL = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key={API_KEY}"


# def ask_ai(prompt):

#     try:

#         payload = {
#             "contents": [
#                 {
#                     "parts": [
#                         {
#                             "text": prompt
#                         }
#                     ]
#                 }
#             ]
#         }

#         response = requests.post(
#             URL,
#             json=payload
#         )

#         data = response.json()

#         print(data)

#         return data["candidates"][0]["content"]["parts"][0]["text"]

#     except Exception as e:

#         print("GEMINI ERROR:", e)

#         return "AI service temporarily unavailable."


import re
from utils.weather import get_weather
# ----------------------------
# Agriculture Knowledge Base
# ----------------------------
AGRI_KNOWLEDGE = {
    "wheat": {
        "yellow leaves": {
            "title": "Possible Nitrogen Deficiency in Wheat",
            "answer": "Yellowing in wheat leaves usually indicates nitrogen deficiency, especially in older leaves. This can reduce chlorophyll formation and overall crop growth.",
            "fertilizer": "Recommended fertilizer: Urea or Ammonium Sulphate in split doses.",
            "pesticide": "No pesticide required unless pest or fungal symptoms are also visible.",
            "advice": "Apply nitrogen in stages, irrigate properly, and avoid nutrient imbalance. Soil testing is strongly recommended.",
            "prevention": "Use balanced NPK nutrition and monitor leaf color regularly during vegetative stage."
        },
        "slow growth": {
            "title": "Slow Growth in Wheat",
            "answer": "Slow growth in wheat may be due to poor soil fertility, lack of nitrogen, poor irrigation, or early disease stress.",
            "fertilizer": "Use balanced NPK fertilizer with nitrogen support.",
            "pesticide": "Apply crop protection only if disease or insect symptoms are visible.",
            "advice": "Check soil fertility, irrigation frequency, and seed health.",
            "prevention": "Maintain timely fertilizer schedule and proper irrigation."
        }
    },

    "rice": {
        "yellow leaves": {
            "title": "Possible Nutrient Deficiency in Rice",
            "answer": "Yellow leaves in rice may indicate nitrogen deficiency or root stress due to poor field conditions.",
            "fertilizer": "Recommended fertilizer: Urea + DAP + Potash depending on field condition.",
            "pesticide": "No pesticide unless pests or fungal symptoms are observed.",
            "advice": "Apply urea in split doses and maintain proper standing water level.",
            "prevention": "Avoid nutrient deficiency by following stage-wise fertilizer application."
        },
        "slow growth": {
            "title": "Slow Growth in Rice",
            "answer": "Slow growth in rice may be caused by nutrient deficiency, poor water management, weak seedlings, or disease pressure.",
            "fertilizer": "Use balanced NPK fertilizer and organic matter if possible.",
            "pesticide": "Only apply pesticide if insect or disease symptoms are visible.",
            "advice": "Check transplanting quality, field water, and fertilizer timing.",
            "prevention": "Maintain healthy seedlings and proper nutrient management."
        }
    },

    "tomato": {
        "white spots": {
            "title": "Possible Fungal Infection in Tomato",
            "answer": "White spots on tomato leaves may indicate powdery mildew or another fungal infection.",
            "fertilizer": "Avoid excess nitrogen during fungal infection. Use balanced crop nutrition.",
            "pesticide": "Recommended fungicide: Sulfur-based fungicide or Carbendazim (as per label and crop suitability).",
            "advice": "Remove infected leaves, improve air circulation, and avoid overhead irrigation.",
            "prevention": "Keep foliage dry, maintain spacing, and inspect plants regularly."
        },
        "yellow leaves": {
            "title": "Possible Nutrient Stress in Tomato",
            "answer": "Yellow leaves in tomato may be due to nitrogen deficiency, overwatering, root stress, or early disease symptoms.",
            "fertilizer": "Recommended fertilizer: Balanced NPK + calcium support if needed.",
            "pesticide": "Use pesticide/fungicide only if pest or disease symptoms are visible.",
            "advice": "Check irrigation, drainage, and leaf pattern of yellowing.",
            "prevention": "Avoid overwatering and use balanced nutrition."
        }
    },

    "cotton": {
        "pest attack": {
            "title": "Possible Pest Attack in Cotton",
            "answer": "Cotton is commonly affected by sucking pests such as aphids, jassids, whiteflies, or bollworm depending on symptoms.",
            "fertilizer": "Avoid excess nitrogen during pest stress.",
            "pesticide": "Recommended: Neem oil spray for mild infestation or crop-specific insecticide based on pest type.",
            "advice": "Inspect leaf underside, stems, and buds. Use integrated pest management (IPM).",
            "prevention": "Regular field scouting and timely pest control are essential."
        }
    }
}

# ----------------------------
# General Agriculture Responses
# ----------------------------
GENERAL_RESPONSES = {
    "pest": {
        "title": "Possible Pest Attack",
        "answer": "Your crop may be affected by insects or pests depending on visible symptoms such as holes, curling, sticky leaves, or chewing damage.",
        "fertilizer": "Avoid excessive fertilizer during active pest stress.",
        "pesticide": "Recommended: Neem oil for mild attack or suitable insecticide based on pest identification.",
        "advice": "Inspect the underside of leaves and identify whether pests are sucking or chewing type.",
        "prevention": "Regular monitoring and integrated pest management help reduce severe pest outbreaks."
    },
    "fungus": {
        "title": "Possible Fungal Disease",
        "answer": "Fungal diseases often appear as white spots, powdery growth, black patches, or leaf rot.",
        "fertilizer": "Avoid excess nitrogen during fungal infection.",
        "pesticide": "Use crop-specific fungicide such as sulfur-based fungicide or Carbendazim after confirmation.",
        "advice": "Reduce leaf wetness, improve airflow, and remove infected plant parts.",
        "prevention": "Avoid overwatering and monitor crop canopy health regularly."
    },
    "irrigation": {
        "title": "Irrigation Guidance",
        "answer": "Proper irrigation is critical for crop growth. Both under-watering and overwatering can reduce yield.",
        "fertilizer": "Fertilizer works best when proper soil moisture is maintained.",
        "pesticide": "No pesticide recommendation based only on irrigation issue.",
        "advice": "Water according to crop stage, soil type, and weather conditions.",
        "prevention": "Ensure drainage and avoid standing water unless required by crop like paddy."
    },
    "yield": {
        "title": "Crop Yield Improvement Guidance",
        "answer": "Higher yield depends on balanced nutrition, proper irrigation, healthy seedlings, timely disease control, and good field management.",
        "fertilizer": "Use crop-specific NPK and micronutrient management based on soil condition.",
        "pesticide": "Use preventive pest and disease management based on field observation.",
        "advice": "Maintain spacing, irrigation, soil health, and timely crop protection.",
        "prevention": "Regular crop monitoring and balanced agronomy practices improve yield over time."
    },
    "fertilizer": {
        "title": "Fertilizer Recommendation",
        "answer": "The best fertilizer depends on crop type, soil fertility, deficiency symptoms, and growth stage.",
        "fertilizer": "Use balanced NPK fertilizer with organic compost or manure when possible.",
        "pesticide": "No pesticide needed unless disease or pest symptoms are present.",
        "advice": "Soil testing gives the best fertilizer recommendation.",
        "prevention": "Avoid overuse of fertilizer to prevent crop stress and soil imbalance."
    }
}

# ----------------------------
# Utility Functions
# ----------------------------
def is_agri_related(question):
    agri_keywords = [
        "crop", "plant", "soil", "fertilizer", "pesticide", "fungicide",
        "irrigation", "farming", "agriculture", "disease", "leaf", "leaves",
        "wheat", "rice", "cotton", "tomato", "maize", "soybean", "sugarcane",
        "yield", "farm", "seed", "harvest", "insect", "pest", "weed",
        "spray", "manure", "compost", "nutrient", "deficiency", "yellow",
        "spots", "fungus", "root", "stem", "blight", "rust", "powdery",
        "mildew", "wilting", "growth", "farmer", "crop health"
    ]
    q = question.lower()
    return any(word in q for word in agri_keywords)


def extract_crop(question):
    q = question.lower()
    for crop in AGRI_KNOWLEDGE.keys():
        if crop in q:
            return crop
    return None


def extract_symptom(question):
    q = question.lower()
    symptom_patterns = [
        "yellow leaves", "white spots", "slow growth", "pest attack",
        "fungus", "wilting", "dry leaves", "leaf curl", "insects"
    ]
    for symptom in symptom_patterns:
        if symptom in q:
            return symptom
    return None


def format_response(data, crop=None):
    crop_text = f" for {crop.capitalize()}" if crop else ""
    return {
        "title": data["title"],
        "answer": data["answer"],
        "fertilizer": data["fertilizer"],
        "pesticide": data["pesticide"],
        "advice": data["advice"],
        "prevention": data.get("prevention", f"Regular field monitoring and balanced crop management are recommended{crop_text}.")
    }


# ----------------------------
# Main Smart Response Generator
# ----------------------------
def generate_agri_response(question):

    prompt = f"""
    You are an agriculture expert AI.

    Farmer question:
    {question}

    Give:
    - disease explanation
    - fertilizer advice
    - pesticide recommendation
    - irrigation guidance
    - prevention tips

    Use simple farmer-friendly language.
    """

    ai_reply = ask_ai(prompt)

    return {
        "title": "AgroIntel AI Advice",
        "answer": ai_reply,
        "fertilizer": "As per crop requirement",
        "pesticide": "Use only when necessary",
        "advice": "Maintain proper irrigation schedule",
        "prevention": "Regular crop monitoring recommended"
    }

from models.db import get_connection

def save_chat_history(user_id, crop, symptom, question, answer):
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        INSERT INTO ai_chat_history (user_id, crop, symptom, question, answer)
        VALUES (?, ?, ?, ?, ?)
    """, (user_id, crop, symptom, question, answer))

    conn.commit()
    conn.close()


def get_recent_chat_history(user_id, limit=5):
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        SELECT * FROM ai_chat_history
        WHERE user_id = ?
        ORDER BY created_at DESC
        LIMIT ?
    """, (user_id, limit))

    rows = cursor.fetchall()
    conn.close()
    return rows


def get_crop_memory(user_id, crop):
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        SELECT * FROM crop_memory
        WHERE user_id = ? AND crop = ?
        ORDER BY last_updated DESC
        LIMIT 1
    """, (user_id, crop))

    row = cursor.fetchone()
    conn.close()
    return row


def save_crop_memory(user_id, crop, issue, recommendation, outcome=""):
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        INSERT INTO crop_memory (user_id, crop, issue, recommendation, outcome)
        VALUES (?, ?, ?, ?, ?)
    """, (user_id, crop, issue, recommendation, outcome))

    conn.commit()
    conn.close()




def generate_agri_advice(question, city):
    weather = get_weather(city)

    if not weather:
        return {"error": "Weather data not available"}

    temp = weather["temperature"]
    condition = weather["condition"]

    advice = ""

    if condition == "Rain":
        advice = "Avoid applying fertilizers before heavy rain. Nutrients may wash away."
    elif temp > 35:
        advice = "High temperature detected. Use light irrigation and avoid strong fertilizers."
    elif temp < 20:
        advice = "Cool weather. Nitrogen fertilizers can be applied effectively."
    else:
        advice = "Weather is stable. Use balanced NPK fertilizer."

    return {
        "weather": weather,
        "advice": advice
    }



