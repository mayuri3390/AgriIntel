import requests

API_KEY = "38e6c22bd0169646dc741d9e171c121c"


# -----------------------------------------
# Weather by City Name
# -----------------------------------------
def get_weather(city):
    try:
        url = (
            f"https://api.openweathermap.org/data/2.5/weather"
            f"?q={city}&appid={API_KEY}&units=metric"
        )

        response = requests.get(url, timeout=10)
        data = response.json()

        print("City Weather:", data)

        weather = {
    "city": data["name"],
    "temperature": data["main"]["temp"],
    "humidity": data["main"]["humidity"],
    "condition": data["weather"][0]["main"],

    # NEW VALUES
    "wind": data["wind"]["speed"],
    "feels_like": data["main"]["feels_like"],
    "rain_chance": data.get("clouds", {}).get("all", 20)
}

        return weather

    except Exception as e:
        print("City Weather Error:", e)
        return None


# -----------------------------------------
# Weather by Latitude + Longitude
# -----------------------------------------
def get_weather_by_location(lat, lon):
    try:
        url = (
            f"https://api.openweathermap.org/data/2.5/weather"
            f"?lat={lat}&lon={lon}&appid={API_KEY}&units=metric"
        )

        response = requests.get(url, timeout=10)
        data = response.json()

        print("Live Weather:", data)

        weather = {
    "city": data["name"],
    "temperature": data["main"]["temp"],
    "humidity": data["main"]["humidity"],
    "condition": data["weather"][0]["main"],

    # NEW VALUES
    "wind": data["wind"]["speed"],
    "feels_like": data["main"]["feels_like"],
    "rain_chance": data.get("clouds", {}).get("all", 0)

    
}

#         weather = {
#     "city": data["name"],
#     "temperature": data["main"]["temp"],
#     "humidity": data["main"]["humidity"],
#     "condition": data["weather"][0]["main"],

#     # NEW VALUES
#     "wind": data["wind"]["speed"],
#     "feels_like": data["main"]["feels_like"],
#     "rain_chance": data.get("clouds", {}).get("all", 20)
# }

        return weather

    except Exception as e:
        print("Live Weather Error:", e)
        return None