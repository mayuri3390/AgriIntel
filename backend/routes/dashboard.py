from flask import Blueprint, jsonify, request
from models.db import get_connection

dashboard_bp = Blueprint("dashboard_bp", __name__)

@dashboard_bp.route("/dashboard-stats", methods=["GET"])
def dashboard_stats():

    user_id = request.args.get("user_id")

    conn = get_connection()
    cursor = conn.cursor()

    # Total Diagnoses
    cursor.execute("""
        SELECT COUNT(*) as total
        FROM ai_chat_history
        WHERE user_id = ?
    """, (user_id,))

    diagnoses = cursor.fetchone()["total"]

    # Experts Contacted
    cursor.execute("""
        SELECT COUNT(*) as total
        FROM expert_bookings
        WHERE user_id = ?
    """, (user_id,))

    experts = cursor.fetchone()["total"]

    # Crop Score Logic
    crop_score = 92

    conn.close()

    return jsonify({
        "diagnoses": diagnoses,
        "experts": experts,
        "crop_score": crop_score
    })