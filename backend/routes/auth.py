from flask import Blueprint, request, jsonify
from models.db import get_connection
import sqlite3

auth_bp = Blueprint('auth', __name__)

# ---------------- REGISTER ----------------
@auth_bp.route('/register', methods=['POST'])
def register():
    conn = None
    try:
        data = request.get_json() or {}

        name = data.get('name')
        email = data.get('email')
        password = data.get('password')
        role = data.get('role')
        specialization = data.get('specialization', '')

        if not name or not email or not password or not role:
            return jsonify({"error": "All fields are required"}), 400

        conn = get_connection()
        cursor = conn.cursor()

        cursor.execute("""
            INSERT INTO users (name, email, password, role, specialization)
            VALUES (?, ?, ?, ?, ?)
        """, (name, email, password, role, specialization))

        conn.commit()

        return jsonify({"message": "User registered successfully"}), 201

    except sqlite3.IntegrityError:
        return jsonify({"error": "Email already exists"}), 400

    except Exception as e:
        print("REGISTER ERROR:", e)
        return jsonify({"error": str(e)}), 500

    finally:
        if conn:
            conn.close()


# ---------------- LOGIN ----------------
@auth_bp.route('/login', methods=['POST'])
def login():
    conn = None
    try:
        data = request.get_json() or {}

        email = data.get("email")
        password = data.get("password")

        if not email or not password:
            return jsonify({"error": "Email and password are required"}), 400

        conn = get_connection()
        cursor = conn.cursor()

        cursor.execute("SELECT * FROM users WHERE email = ?", (email,))
        user = cursor.fetchone()

        if user and user["password"] == password:
            user_data = dict(user)
            user_data.pop("password", None)
            return jsonify({
                "message": "Login successful",
                "user": user_data
            }), 200
        else:
            return jsonify({"error": "Invalid email or password"}), 401

    except Exception as e:
        print("LOGIN ERROR:", e)
        return jsonify({"error": str(e)}), 500

    finally:
        if conn:
            conn.close()

# ---------------- Get all experts ----------------
@auth_bp.route('/experts', methods=['GET'])
def get_experts():
    conn = None
    try:
        conn = get_connection()
        cursor = conn.cursor()

        cursor.execute("""
            SELECT id, name, email, COALESCE(specialization, '') AS specialization
            FROM users
            WHERE role = 'expert'
        """)

        experts = [dict(row) for row in cursor.fetchall()]
        return jsonify(experts), 200

    except Exception as e:
        print("GET EXPERTS ERROR:", e)
        return jsonify({"error": str(e)}), 500

    finally:
        if conn:
            conn.close()