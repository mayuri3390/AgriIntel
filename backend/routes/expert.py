from flask import Blueprint, request, jsonify
from models.db import get_connection
import uuid

expert_bp = Blueprint('expert', __name__)

# ---------------- Farmer submits query ----------------
@expert_bp.route('/submit-query', methods=['POST'])
def submit_query():
    conn = None
    try:
        data = request.get_json()

        user_id = data.get("user_id")
        farmer_name = data.get("farmer_name")
        crop = data.get("crop")
        query = data.get("query")
        expert_id = data.get("expert_id")

        if not user_id or not farmer_name or not crop or not query or not expert_id:
            return jsonify({"error": "All fields are required"}), 400

        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("""
            INSERT INTO farmer_queries (user_id, farmer_name, crop, query, expert_id)
             VALUES (?, ?, ?, ?, ?)
        """, (user_id, farmer_name, crop, query, expert_id))

        conn.commit()

        return jsonify({"message": "Query submitted successfully"}), 201

    except Exception as e:
        print("SUBMIT QUERY ERROR:", e)
        return jsonify({"error": str(e)}), 500

    finally:
        if conn:
            conn.close()

# ---------------- Farmer views own submitted queries ----------------
@expert_bp.route('/my-queries/<int:user_id>', methods=['GET'])
def get_my_queries(user_id):
    conn = None
    try:
        conn = get_connection()
        cursor = conn.cursor()

        cursor.execute("""
            SELECT * FROM farmer_queries
            WHERE user_id = ?
            ORDER BY created_at DESC
        """, (user_id,))

        queries = [dict(row) for row in cursor.fetchall()]
        return jsonify(queries), 200

    except Exception as e:
        print("GET MY QUERIES ERROR:", e)
        return jsonify({"error": str(e)}), 500

    finally:
        if conn:
            conn.close()


# ---------------- Expert views all farmer queries ----------------
@expert_bp.route('/farmer-queries', methods=['GET'])
def get_farmer_queries():
    conn = None
    try:
        expert_id = request.args.get("expert_id")   # ✅ GET EXPERT ID

        conn = get_connection()
        cursor = conn.cursor()

        cursor.execute("""
            SELECT * FROM farmer_queries
            WHERE expert_id = ?
            ORDER BY created_at DESC
        """, (expert_id,))

        queries = [dict(row) for row in cursor.fetchall()]
        return jsonify(queries), 200

    except Exception as e:
        print("GET QUERIES ERROR:", e)
        return jsonify({"error": str(e)}), 500

    finally:
        if conn:
            conn.close()


# ---------------- Expert replies to farmer query ----------------
@expert_bp.route('/reply-query/<int:query_id>', methods=['PUT'])
def reply_query(query_id):
    conn = None
    try:
        data = request.get_json()
        expert_reply = data.get("expert_reply")

        if not expert_reply:
            return jsonify({"error": "Reply is required"}), 400

        conn = get_connection()
        cursor = conn.cursor()

        cursor.execute("""
            UPDATE farmer_queries
            SET expert_reply = ?, status = 'Solved'
            WHERE id = ?
        """, (expert_reply, query_id))

        conn.commit()

        return jsonify({"message": "Reply sent successfully"}), 200

    except Exception as e:
        print("REPLY QUERY ERROR:", e)
        return jsonify({"error": str(e)}), 500

    finally:
        if conn:
            conn.close()


# ---------------- Farmer books appointment ----------------
@expert_bp.route('/book-appointment', methods=['POST'])
def book_appointment():

    conn = None

    try:

        data = request.get_json()

        user_id = data.get("user_id")

        farmer_name = data.get("farmer_name")

        issue = data.get("issue")

        date = data.get("date")

        time = data.get("time")

        expert_id = data.get("expert_id")

        if not farmer_name or not issue or not date or not time:

            return jsonify({
                "error": "All fields required"
            }), 400

        conn = get_connection()

        cursor = conn.cursor()

        meet_link = f"https://meet.google.com/{uuid.uuid4().hex[:10]}"

        cursor.execute("""
            INSERT INTO appointments
            (
                user_id,
                farmer_name,
                issue,
                date,
                time,
                expert_id
            )
            VALUES (?, ?, ?, ?, ?, ?)
        """, (
            user_id,
            farmer_name,
            issue,
            date,
            time,
            expert_id
        ))

        conn.commit()

        return jsonify({
            "message": "Appointment booked successfully"
        }), 201

    except Exception as e:

        print("BOOK APPOINTMENT ERROR:", e)

        return jsonify({
            "error": str(e)
        }), 500

    finally:

        if conn:

            conn.close()


# ---------------- Expert views appointments ----------------
@expert_bp.route('/appointments', methods=['GET'])
def get_appointments():

    conn = None

    try:

        expert_id = request.args.get("expert_id")

        conn = get_connection()

        cursor = conn.cursor()

        cursor.execute("""
            SELECT *
            FROM appointments
            WHERE expert_id = ?
            ORDER BY created_at DESC
        """, (expert_id,))

        appointments = [
            dict(row)
            for row in cursor.fetchall()
        ]

        return jsonify(appointments), 200

    except Exception as e:

        print("GET APPOINTMENTS ERROR:", e)

        return jsonify({
            "error": str(e)
        }), 500

    finally:

        if conn:

            conn.close()