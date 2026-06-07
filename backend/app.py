from flask import Flask, request, jsonify
from flask_cors import CORS
from routes.predict import predict_bp
# Database
from models.db import init_db, get_connection   
from routes.assistant import assistant_bp
from routes.potato_predict import potato_bp
from routes.auth import auth_bp
from routes.diagnosis import diagnosis_bp
from routes.expert import expert_bp
from routes.appointment import appointment_bp
from routes.chatbot import chatbot
from routes.weather import weather_bp
from routes.history import history_bp
# Weather Utils
from utils.weather import get_weather, get_weather_by_location
from routes.dashboard import dashboard_bp

# --------------------------------------------------
# App Config
# --------------------------------------------------
app = Flask(__name__)
CORS(app)

# --------------------------------------------------
# Initialize Database
# --------------------------------------------------
init_db()

# --------------------------------------------------
# Register Blueprints
# --------------------------------------------------
app.register_blueprint(auth_bp)
app.register_blueprint(diagnosis_bp)
app.register_blueprint(expert_bp)
app.register_blueprint(appointment_bp)
app.register_blueprint(chatbot)
app.register_blueprint(weather_bp)
app.register_blueprint(predict_bp)
app.register_blueprint(assistant_bp)
app.register_blueprint(history_bp)
app.register_blueprint(dashboard_bp)
app.register_blueprint(potato_bp)
# --------------------------------------------------
# Home Route
# --------------------------------------------------
@app.route("/")
def home():
    return "🌱 AgroIntel Backend Running Successfully"


# --------------------------------------------------
# ✅ DASHBOARD STATS (REAL DATA)
# --------------------------------------------------
@app.route("/dashboard-stats")
def dashboard_stats():
    try:
        conn = get_connection()
        cursor = conn.cursor()

        user_id = request.args.get("user_id")

        # ✅ AI Diagnoses count
        cursor.execute(
            "SELECT COUNT(*) FROM ai_chat_history WHERE user_id=?",
            (user_id,)
        )
        diagnoses = cursor.fetchone()[0]

        # ✅ Experts contacted
        cursor.execute(
            "SELECT COUNT(DISTINCT expert_id) FROM appointments WHERE user_id=?",
            (user_id,)
        )
        experts = cursor.fetchone()[0]

        # ✅ Crop memory count
        cursor.execute(
            "SELECT COUNT(*) FROM crop_memory WHERE user_id=?",
            (user_id,)
        )
        crop_records = cursor.fetchone()[0]

        # Simple scoring logic
        crop_score = min(100, crop_records * 10)

        conn.close()

        return jsonify({
            "diagnoses": diagnoses,
            "experts": experts,
            "crop_score": crop_score
        })

    except Exception as e:
        print("Dashboard Stats Error:", e)
        return jsonify({
            "diagnoses": 0,
            "experts": 0,
            "crop_score": 0
        })


# --------------------------------------------------
# Weather Advice by City
# --------------------------------------------------
@app.route("/weather-advice", methods=["POST"])
def weather_advice():
    try:
        data = request.get_json()
        city = data.get("city")

        if not city:
            return jsonify({"error": "City is required"}), 400

        result = get_weather(city)

        if not result:
            return jsonify({"error": "Unable to fetch weather"}), 500

        weather_text = (
            f"{result['condition']}, "
            f"{result['temperature']}°C | "
            f"Humidity: {result['humidity']}%"
        )

        return jsonify({
            "city": city,
            "weather": weather_text,
            "message": "Weather fetched successfully"
        })

    except Exception as e:
        print("Weather Advice Error:", e)
        return jsonify({"error": "Weather fetch failed"}), 500


# --------------------------------------------------
# Live Weather by Latitude / Longitude
# --------------------------------------------------
@app.route("/weather-live", methods=["POST"])
def weather_live():
    try:
        data = request.get_json()

        lat = data.get("lat")
        lon = data.get("lon")

        if lat is None or lon is None:
            return jsonify({
                "error": "Latitude and Longitude required"
            }), 400

        result = get_weather_by_location(lat, lon)

        if not result:
            return jsonify({
                "error": "Unable to fetch live weather"
            }), 500

        return jsonify({
            "city": result["city"],
            "temperature": result["temperature"],
            "humidity": result["humidity"],
            "condition": result["condition"],
            "advice": "Weather looks good for farming 🌱"
        })

    except Exception as e:
        print("Live Weather Error:", e)
        return jsonify({
            "error": "Live weather fetch failed"
        }), 500


# --------------------------------------------------
# Run App
# --------------------------------------------------
if __name__ == "__main__":
    # app.run(debug=False)
    app.run(debug=False, use_reloader=False)