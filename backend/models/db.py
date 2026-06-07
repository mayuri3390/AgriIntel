import sqlite3

DB_NAME = "agrointel.db"


def get_connection():

    conn = sqlite3.connect(DB_NAME)

    conn.row_factory = sqlite3.Row

    return conn


# =====================================================
# DATABASE INITIALIZATION
# =====================================================

def init_db():

    conn = get_connection()

    cursor = conn.cursor()

    # ---------------- USERS ----------------
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT NOT NULL
    )
    """)

    # ---------------- AI CHAT HISTORY ----------------
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS ai_chat_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        crop TEXT,
        symptom TEXT,
        question TEXT,
        answer TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    # ---------------- CROP MEMORY ----------------
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS crop_memory (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        crop TEXT,
        issue TEXT,
        recommendation TEXT,
        outcome TEXT,
        last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    # ---------------- FARMER QUERIES ----------------
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS farmer_queries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        farmer_name TEXT,
        crop TEXT,
        query TEXT,
        expert_id INTEGER,
        status TEXT DEFAULT 'Pending',
        expert_reply TEXT DEFAULT '',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    # ---------------- APPOINTMENTS ----------------
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS appointments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        farmer_name TEXT,
        issue TEXT,
        date TEXT,
        time TEXT,
        expert_id INTEGER,
        meet_link TEXT,
        status TEXT DEFAULT 'Pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    conn.commit()

    conn.close()


# =====================================================
# SAVE AI CHAT
# =====================================================

def save_ai_chat(
    user_id,
    crop,
    symptom,
    question,
    answer
):

    conn = get_connection()

    cursor = conn.cursor()

    cursor.execute("""
        INSERT INTO ai_chat_history (
            user_id,
            crop,
            symptom,
            question,
            answer
        )
        VALUES (?, ?, ?, ?, ?)
    """, (
        user_id,
        crop,
        symptom,
        question,
        answer
    ))

    conn.commit()

    conn.close()


# =====================================================
# GET RECENT CHATS
# =====================================================

def get_recent_chats():

    conn = get_connection()

    cursor = conn.cursor()

    cursor.execute("""
        SELECT
            question,
            crop,
            created_at
        FROM ai_chat_history
        ORDER BY id DESC
        LIMIT 5
    """)

    rows = cursor.fetchall()

    conn.close()

    chats = []

    for row in rows:

        chats.append({
            "question": row["question"],
            "crop": row["crop"],
            "created_at": row["created_at"]
        })

    return chats

def get_last_chat(user_id):

    conn = get_connection()

    cursor = conn.cursor()

    cursor.execute("""
        SELECT question, answer
        FROM ai_chat_history
        WHERE user_id = ?
        ORDER BY id DESC
        LIMIT 1
    """, (user_id,))

    rows = cursor.fetchall()

    conn.close()

    return rows