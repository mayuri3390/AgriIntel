import os
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

DATA_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "agriculture.txt")

docs = []
vectorizer = TfidfVectorizer()
vectors = None


def load_db():
    global docs, vectors

    with open(DATA_PATH, "r", encoding="utf-8") as f:
        docs = f.readlines()

    vectors = vectorizer.fit_transform(docs)


def similarity_search(query, k=2):
    if vectors is None or not docs:
        load_db()
    query_vec = vectorizer.transform([query])
    scores = cosine_similarity(query_vec, vectors).flatten()

    ranked = scores.argsort()[::-1][:k]

    results = []
    for i in ranked:
        results.append(docs[i].strip())

    return results