from flask import Flask
from flask_cors import CORS
from routes.predict import predict_bp
from models.db import init_db
from routes.assistant import assistant_bp
from routes.potato_predict import potato_bp
from routes.auth import auth_bp
from routes.diagnosis import diagnosis_bp
from routes.expert import expert_bp
from routes.appointment import appointment_bp
from routes.chatbot import chatbot
from routes.weather import weather_bp
from routes.history import history_bp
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
    return "AgroIntel Backend Running Successfully"


# --------------------------------------------------
# Run App
# --------------------------------------------------
if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False, use_reloader=False)