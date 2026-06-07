from flask import Blueprint, request, jsonify
from utils.weather import get_weather_by_location

weather_bp = Blueprint("weather_bp", __name__)

@weather_bp.route("/weather-live", methods=["POST"])
def weather_live():

    try:

        data = request.get_json()

        # Get latitude & longitude
        lat = data.get("lat")
        lon = data.get("lon")

        # Validation
        if lat is None or lon is None:
            return jsonify({
                "error": "Latitude and Longitude required"
            }), 400

        # Fetch weather
        result = get_weather_by_location(lat, lon)

        print(result)

        if not result:
            return jsonify({
                "error": "Weather not found"
            }), 500

        # Extract weather data
        city = result.get("city", "Unknown Location")

        temp = result.get("temperature", 0)

        humidity = result.get("humidity", 0)

        condition = result.get("condition", "Clear")

        wind = result.get("wind", 0)

        # Farming Advice Logic
        advice = "Good weather for farming today."

        condition_lower = condition.lower()

        if "rain" in condition_lower:
            advice = (
                "Rain expected. Avoid fertilizer and pesticide spraying today."
            )

        elif humidity > 75:
            advice = (
                "High humidity detected. Fungal disease risk is high."
            )

        elif temp > 35:
            advice = (
                "High temperature detected. Increase irrigation frequency."
            )

        elif wind > 20:
            advice = (
                "Strong wind detected. Avoid pesticide spraying."
            )

        elif temp < 15:
            advice = (
                "Low temperature may slow crop growth."
            )

        return jsonify({
    "city": result["city"],
    "temperature": temp,
    "humidity": humidity,
    "condition": condition,
    "wind": result.get("wind", 12),
    "feels_like": result.get("feels_like", temp),
    "rain_chance": result.get("rain_chance", 20),
    "advice": advice,

    "diagnoses": 15,
    "experts": 6,
    "cropScore": 92,
    "weatherStatus": "Live"
})

    except Exception as e:

        print("Weather API Error:", e)

        return jsonify({
            "error": str(e)
        }), 500

        