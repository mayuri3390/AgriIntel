import uuid
from flask import Blueprint, request, jsonify
from models.db import get_connection

appointment_bp = Blueprint("appointment", __name__)

# ---------------- Book Appointment ----------------
@appointment_bp.route("/book-appointment", methods=["POST"])
def book_appointment():
    conn = None
    try:
        data = request.get_json() or {}

        user_id = data.get("user_id")
        farmer_name = data.get("farmer_name")
        issue = data.get("issue")
        date = data.get("date")
        time = data.get("time")
        expert_id = data.get("expert_id")

        if not all([user_id, farmer_name, issue, date, time]):
            return jsonify({"error": "All fields required"}), 400

        meet_link = f"https://meet.google.com/{uuid.uuid4().hex[:10]}"

        conn = get_connection()
        cursor = conn.cursor()

        cursor.execute("""
            INSERT INTO appointments (user_id, farmer_name, issue, date, time, expert_id, meet_link)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, (user_id, farmer_name, issue, date, time, expert_id, meet_link))

        conn.commit()

        return jsonify({
            "message": "Appointment booked successfully",
            "meet_link": meet_link
        }), 201

    except Exception as e:
        print("BOOK ERROR:", e)
        return jsonify({"error": str(e)}), 500

    finally:
        if conn:
            conn.close()


# ---------------- Expert View Appointments ----------------
@appointment_bp.route("/appointments", methods=["GET"])
def get_appointments():
    conn = None
    try:
        expert_id = request.args.get("expert_id")

        conn = get_connection()
        cursor = conn.cursor()

        if expert_id:
            cursor.execute("""
                SELECT * FROM appointments
                WHERE expert_id = ?
                ORDER BY date DESC, created_at DESC
            """, (expert_id,))
        else:
            cursor.execute("""
                SELECT * FROM appointments
                ORDER BY date DESC, created_at DESC
            """)

        data = [dict(row) for row in cursor.fetchall()]
        return jsonify(data), 200

    except Exception as e:
        print("GET APPOINTMENTS ERROR:", e)
        return jsonify({"error": str(e)}), 500

    finally:
        if conn:
            conn.close()


# ---------------- Farmer View Own Appointments ----------------
@appointment_bp.route("/my-appointments/<int:user_id>", methods=["GET"])
def my_appointments(user_id):
    conn = None
    try:
        conn = get_connection()
        cursor = conn.cursor()

        cursor.execute("""
            SELECT * FROM appointments
            WHERE user_id = ?
            ORDER BY date DESC
        """, (user_id,))

        data = [dict(row) for row in cursor.fetchall()]
        return jsonify(data), 200

    except Exception as e:
        print("MY APPOINTMENTS ERROR:", e)
        return jsonify({"error": str(e)}), 500

    finally:
        if conn:
            conn.close()

# ---------------- Mark Appointment Completed ----------------
@appointment_bp.route("/update-appointment/<int:id>", methods=["PUT"])
def update_appointment(id):
    conn = None
    try:
        conn = get_connection()
        cursor = conn.cursor()

        cursor.execute("""
            UPDATE appointments
            SET status = 'Completed'
            WHERE id = ?
        """, (id,))

        conn.commit()

        return jsonify({"message": "Appointment updated"}), 200

    except Exception as e:
        print("UPDATE ERROR:", e)
        return jsonify({"error": str(e)}), 500

    finally:
        if conn:
            conn.close()

    