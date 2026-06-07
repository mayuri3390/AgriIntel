from flask import Blueprint, jsonify

from models.db import get_recent_chats
history_bp = Blueprint("history_bp", __name__)

@history_bp.route("/history", methods=["GET"])
def history():

    chats = get_recent_chats()

    return jsonify(chats)