from flask import Blueprint, request, jsonify

from utils.model_loader import tomato_model, predict_disease_image
from utils.disease_info import disease_data
from potato_model_loader import potato_model
from models.db import get_last_chat, save_ai_chat
from potato_labels import POTATO_CLASSES
from utils.ai_model import call_gemini, extract_crop, get_crop_memory, save_crop_memory
from utils.rag_engine import similarity_search

assistant_bp = Blueprint("assistant", __name__)

tomato_classes = [
    "Tomato Early Blight",
    "Tomato Late Blight",
    "Tomato Leaf Mold",
    "Healthy Tomato"
]


def _format_disease_fallback(disease, confidence):
    info = disease_data.get(disease, {})
    return (
        f"Detected Disease: {disease} ({confidence}% confidence)\n\n"
        f"Cause: {info.get('cause', 'Fungal or environmental crop stress.')}\n"
        f"Symptoms: {info.get('symptoms', 'Visible leaf discoloration or spots.')}\n"
        f"Recommended Medicine: {info.get('medicine', 'Consult local agri officer.')}\n"
        f"Fertilizer Advice: {info.get('fertilizer', 'Use balanced NPK nutrition.')}\n"
        f"Irrigation Advice: {info.get('irrigation', 'Avoid overwatering.')}\n"
        f"Prevention: {info.get('prevention', 'Monitor crops regularly.')}"
    )


@assistant_bp.route("/assistant", methods=["POST"])
def assistant():
    try:
        user_query = (request.form.get("message") or "").strip()
        user_id = request.form.get("user_id", 1, type=int) or 1
        previous_chats = get_last_chat(user_id)
        crop = (request.form.get("crop") or "").strip().lower()

        uploaded_file = request.files.get("file") or request.files.get("image")

        disease = None
        confidence = None
        inferred_crop = crop or extract_crop(user_query) or ""
        saved_crop = inferred_crop.capitalize() if inferred_crop else "General"

        # ---------------- IMAGE PREDICTION ---------------- #
        if uploaded_file and uploaded_file.filename:
            use_potato = crop == "potato" or (not crop and "potato" in user_query.lower())
            if use_potato:
                disease, confidence = predict_disease_image(potato_model, uploaded_file, POTATO_CLASSES)
                saved_crop = "Potato"
                inferred_crop = "potato"
            else:
                disease, confidence = predict_disease_image(tomato_model, uploaded_file, tomato_classes)
                saved_crop = "Tomato"
                inferred_crop = "tomato"

        chat_memory = ""
        for chat in previous_chats:
            chat_memory += f"\nUser: {chat['question']}\nAI: {chat['answer']}\n"

        # ---------------- RAG & CROP MEMORY CONTEXT ---------------- #
        rag_query = " ".join(part for part in (user_query, disease) if part).strip()
        rag_context = ""
        if rag_query:
            try:
                docs = similarity_search(rag_query, k=3)
                rag_context = "\n".join(doc for doc in docs if doc)
            except Exception:
                rag_context = ""

        crop_memory_text = ""
        if inferred_crop:
            mem = get_crop_memory(user_id, inferred_crop)
            if mem:
                crop_memory_text = (
                    f"Previous Crop Memory ({mem['crop']}): "
                    f"Issue={mem['issue']}, Recommendation={mem['recommendation']}"
                )

        safety_rules = (
            "Keep language simple and farmer-friendly. "
            "Avoid unsupported chemical pesticide or fertilizer dosages; recommend following product labels, "
            "soil testing, and consulting a local agricultural officer or expert when necessary."
        )

        # ---------------- PROMPT CREATION ---------------- #
        if disease and user_query:
            prompt = f"""
You are AgroIntel AI Smart Farming Assistant.

Recent Conversation Context:
{chat_memory}

{crop_memory_text}

Agriculture Knowledge Base (RAG Context):
{rag_context}

Detected Disease:
{disease}

Confidence:
{confidence}%

Farmer Question:
{user_query}

Give response in SHORT and SIMPLE farmer-friendly format.
Rules: Maximum 8 points only, easy English, emoji headings, practical solution. {safety_rules}
"""
        elif disease:
            prompt = f"""
You are AgroIntel AI Smart Farming Assistant.
Recent Conversation Context:
{chat_memory}

{crop_memory_text}

Agriculture Knowledge Base (RAG Context):
{rag_context}

Detected Disease:
{disease}

Confidence:
{confidence}%

Give response in SHORT and SIMPLE farmer-friendly format with Medicine, Fertilizer, Irrigation, and Prevention tips.
{safety_rules}
"""
        elif user_query:
            prompt = f"""
You are AgroIntel AI Smart Farming Assistant.
Recent Conversation Context:
{chat_memory}

{crop_memory_text}

Agriculture Knowledge Base (RAG Context):
{rag_context}

Farmer Question:
{user_query}

Give response in SHORT and SIMPLE farmer-friendly format tailored to the exact question, with Problem, Possible Reason, Recommended Medicine/Control, Fertilizer Advice, Irrigation Advice, and Prevention.
{safety_rules}
"""
        else:
            return jsonify({"reply": "Please upload image or ask question."})

        # ---------------- GEMINI RESPONSE ---------------- #
        ok, ai_reply, error_msg = call_gemini(prompt)
        if not ok:
            if disease:
                ai_reply = _format_disease_fallback(disease, confidence)
            else:
                return jsonify({
                    "error": error_msg,
                    "reply": error_msg,
                    "disease": disease,
                    "confidence": confidence
                }), 502

        save_ai_chat(
            user_id=user_id,
            crop=saved_crop,
            symptom=disease if disease else "",
            question=user_query or f"Image scan ({saved_crop})",
            answer=ai_reply
        )

        if inferred_crop:
            save_crop_memory(
                user_id=user_id,
                crop=inferred_crop,
                issue=disease or user_query[:120],
                recommendation=ai_reply[:200]
            )

        return jsonify({
            "reply": ai_reply,
            "disease": disease,
            "confidence": confidence
        })

    except Exception as e:
        return jsonify({"error": str(e), "reply": "Assistant encountered an error."}), 500