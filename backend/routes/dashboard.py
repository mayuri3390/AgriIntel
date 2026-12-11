from flask import Blueprint, jsonify, request
from models.db import get_connection

dashboard_bp = Blueprint("dashboard_bp", __name__)


@dashboard_bp.route("/dashboard-stats", methods=["GET"])
def dashboard_stats():
    conn = None
    try:
        user_id = request.args.get("user_id")
        if not user_id:
            return jsonify({"diagnoses": 0, "experts": 0, "crop_score": 0})

        conn = get_connection()
        cursor = conn.cursor()

        # Total Diagnoses / AI chats
        cursor.execute("""
            SELECT COUNT(*) as total
            FROM ai_chat_history
            WHERE user_id = ?
        """, (user_id,))
        diagnoses = cursor.fetchone()["total"]

        # Experts Contacted (via appointments or farmer queries)
        cursor.execute("""
            SELECT COUNT(DISTINCT expert_id) as total
            FROM appointments
            WHERE user_id = ? AND expert_id IS NOT NULL
        """, (user_id,))
        appt_experts = cursor.fetchone()["total"]

        cursor.execute("""
            SELECT COUNT(DISTINCT expert_id) as total
            FROM farmer_queries
            WHERE user_id = ? AND expert_id IS NOT NULL
        """, (user_id,))
        query_experts = cursor.fetchone()["total"]
        experts = max(appt_experts, query_experts)

        # Crop Score Logic from crop_memory
        cursor.execute("""
            SELECT COUNT(*) as total
            FROM crop_memory
            WHERE user_id = ?
        """, (user_id,))
        crop_records = cursor.fetchone()["total"]
        crop_score = min(100, crop_records * 10) if crop_records > 0 else min(100, diagnoses * 5)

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
        }), 500

    finally:
        if conn:
            conn.close()