import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { motion } from "framer-motion";

const Diagnosis = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [crop, setCrop] = useState("");
  const [symptoms, setSymptoms] = useState("");
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submittedSymptoms, setSubmittedSymptoms] = useState("");
  const [submittedCrop, setSubmittedCrop] = useState("");
  const [diagnosisResult, setDiagnosisResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];

    if (file) {
      setImage(file);
      setImagePreview(URL.createObjectURL(file));
      setErrorMsg("");
    }
  };

  const handleAnalyze = async () => {
    const supportsImageModel = crop === "Tomato" || crop === "Potato";
    if (!crop) {
      setErrorMsg("Please select a crop.");
      return;
    }
    if (!image && !symptoms.trim()) {
      setErrorMsg(
        supportsImageModel
          ? "Please upload a leaf image or describe symptoms."
          : "Please enter symptoms for diagnosis."
      );
      return;
    }

    setErrorMsg("");
    setDiagnosisResult(null);
    setLoading(true);
    setSubmittedCrop(crop);
    setSubmittedSymptoms(symptoms || (image ? "Leaf image uploaded for AI scan" : ""));

    try {
      let data;

      if (image && crop === "Tomato") {
        const formData = new FormData();
        formData.append("file", image);
        const res = await fetch("http://127.0.0.1:5000/predict", {
          method: "POST",
          body: formData,
        });
        data = await res.json();
        if (!res.ok) throw new Error(data.error || "Tomato prediction failed");

        setDiagnosisResult({
          problem: data.disease,
          cause: data.cause,
          treatment: `${data.medicine} ${data.fertilizer}`.trim(),
          yieldImpact: `Severity: ${data.severity || "Unknown"} | Irrigation: ${data.irrigation || "Monitor crop"}`,
          confidence: `${data.confidence}%`,
        });
      } else if (image && crop === "Potato") {
        const formData = new FormData();
        formData.append("image", image);
        const res = await fetch("http://127.0.0.1:5000/predict-potato", {
          method: "POST",
          body: formData,
        });
        data = await res.json();
        if (!res.ok) throw new Error(data.error || "Potato prediction failed");

        setDiagnosisResult({
          problem: data.disease,
          cause: data.cause || "Detected by Potato Leaf AI model.",
          treatment: `${data.medicine || ""} ${data.fertilizer || ""}`.trim() || data.prevention || "Follow recommended fungicide and field hygiene.",
          yieldImpact: `Severity: ${data.severity || "Check field"} | Irrigation: ${data.irrigation || "Monitor moisture"}`,
          confidence: `${data.confidence}%`,
        });
      } else {
        const res = await fetch("http://127.0.0.1:5000/diagnose", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            crop,
            symptoms: symptoms.trim() || `${crop} leaf issue`,
            user_id: user?.id,
          }),
        });
        data = await res.json();
        if (!res.ok) throw new Error(data.error || "Diagnosis failed");

        setDiagnosisResult({
          problem: data.disease,
          cause: data.cause,
          treatment: data.medicine,
          yieldImpact: `Severity: ${data.severity} | Expected yield protection: ${data.expected_yield_gain}`,
          confidence: `${data.confidence}%`,
        });
      }
    } catch (err) {
      console.error("Diagnosis error:", err);
      setErrorMsg(err.message || "Unable to connect to AgroIntel backend.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setCrop("");
    setSymptoms("");
    setImage(null);
    setImagePreview(null);
    setSubmittedCrop("");
    setSubmittedSymptoms("");
    setDiagnosisResult(null);
    setErrorMsg("");
  };

  const menuItems = [
    ["📊 Dashboard", "/dashboard"],
    ["🤖 AI Diagnosis", "/diagnosis"],
    ["💬 AI Assistant", "/ai-assistant"],
    ["👨‍🌾 Experts", "/expert"],
    ["🕘 History", "/history"],
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-100 flex">
      {/* Sidebar */}
      <motion.div
        animate={{ width: sidebarOpen ? 280 : 90 }}
        className="bg-white/80 backdrop-blur-xl border-r shadow-xl min-h-screen p-5 flex flex-col justify-between sticky top-0"
      >
        <div>
          {/* Logo */}
          <div className="flex items-center justify-between mb-10">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-r from-green-600 to-emerald-500 text-white px-3 py-2 rounded-xl shadow-md text-xl">
                🌱
              </div>

              {sidebarOpen && (
                <h1 className="text-2xl font-bold text-green-900">
                  AgroIntel
                </h1>
              )}
            </div>

            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="text-xl"
            >
              ☰
            </button>
          </div>

          {/* Menu */}
          <div className="space-y-3">
            {menuItems.map((item, index) => (
              <Link to={item[1]} key={index}>
                <motion.div
                  whileHover={{ scale: 1.04, x: 4 }}
                  className={`rounded-xl px-4 py-3 shadow-sm transition font-medium ${
                    item[1] === "/diagnosis"
                      ? "bg-green-600 text-white"
                      : "bg-white hover:bg-green-100 text-gray-700"
                  }`}
                >
                  {sidebarOpen ? item[0] : item[0].split(" ")[0]}
                </motion.div>
              </Link>
            ))}
          </div>
        </div>

        {/* User */}
        <div className="border-t pt-5">
          {sidebarOpen && (
            <>
              <p className="font-semibold text-gray-800">
                {user?.name || "Farmer"}
              </p>

              <p className="text-sm text-gray-500 mb-4">
                Farmer Panel
              </p>
            </>
          )}

          <button
            onClick={() => {
              logout();
              navigate("/login");
            }}
            className="w-full bg-red-500 hover:bg-red-600 text-white py-2 rounded-xl transition"
          >
            🚪
          </button>
        </div>
      </motion.div>

      {/* Main */}
      <div className="flex-1 p-6 md:p-8 overflow-y-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-md px-6 py-4 flex justify-between items-center mb-8"
        >
          <h2 className="text-2xl font-bold text-green-900">
            🤖 AI Crop Diagnosis
          </h2>

          <p className="text-sm text-gray-500">
            Home / Diagnosis
          </p>
        </motion.div>

        {/* Welcome */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-green-700 to-emerald-500 text-white rounded-3xl p-8 shadow-xl mb-8"
        >
          <h2 className="text-3xl font-bold mb-2">
            Hello {user?.name || "Farmer"} 👋
          </h2>

          <p className="text-green-100 text-lg">
            Upload image and symptoms to detect crop problems.
          </p>
        </motion.div>

        {/* Input Section */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl shadow-md p-6 mb-8"
        >
          <h3 className="text-xl font-bold text-gray-800 mb-5">
            🌱 Analyze Your Crop
          </h3>

          <div className="grid md:grid-cols-2 gap-5">
            {/* Crop */}
            <div>
              <label className="text-sm font-medium text-gray-600">
                Select Crop
              </label>

              <select
                value={crop}
                onChange={(e) => setCrop(e.target.value)}
                className="w-full mt-2 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-green-400 outline-none"
              >
                <option value="">Choose Crop</option>
                <option>Tomato</option>
                <option>Rice</option>
                <option>Wheat</option>
                <option>Cotton</option>
                <option>Potato</option>
                <option>Maize</option>
              </select>
            </div>

            {/* Upload */}
            <div>
              <label className="text-sm font-medium text-gray-600">
                Upload Image
              </label>

              <label className="mt-2 block border border-dashed border-gray-300 rounded-xl p-4 text-center cursor-pointer hover:bg-gray-50 transition">
                📎 Choose Crop Image
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Symptoms */}
          <div className="mt-5">
            <label className="text-sm font-medium text-gray-600">
              Symptoms
            </label>

            <textarea
              rows="4"
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              placeholder="Describe yellow leaves, spots, wilting, weak growth..."
              className="w-full mt-2 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-green-400 outline-none resize-none"
            />
          </div>

          {/* Preview */}
          {imagePreview && (
            <div className="mt-5">
              <img
                src={imagePreview}
                alt="Preview"
                className="w-full md:w-72 h-52 object-cover rounded-2xl shadow"
              />
            </div>
          )}

          {/* Button */}
          <div className="mt-6 flex gap-3">
            <motion.button
              whileHover={{ scale: 1.02 }}
              onClick={handleAnalyze}
              className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl shadow-md"
            >
              {loading ? "Analyzing..." : "Analyze Crop"}
            </motion.button>

            <button
              onClick={handleReset}
              className="bg-gray-100 hover:bg-gray-200 px-6 py-3 rounded-xl"
            >
              Reset
            </button>
          </div>

          {errorMsg && (
            <div className="mt-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
              {errorMsg}
            </div>
          )}
        </motion.div>

        {/* User Query Summary */}
        {submittedSymptoms && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-blue-50 rounded-3xl p-6 shadow-md mb-8"
          >
            <h3 className="font-bold text-blue-700 mb-2">
              📥 Submitted Details
            </h3>

            <p>
              <span className="font-semibold">Crop:</span>{" "}
              {submittedCrop}
            </p>

            <p>
              <span className="font-semibold">Symptoms:</span>{" "}
              {submittedSymptoms}
            </p>
          </motion.div>
        )}

        {/* Loading */}
        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white rounded-3xl shadow-md p-6 mb-8"
          >
            <p className="animate-pulse text-green-700 font-medium">
              🤖 AI is analyzing crop symptoms and image...
            </p>
          </motion.div>
        )}

        {/* Result */}
        {diagnosisResult && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl shadow-md p-6"
          >
            <h3 className="text-2xl font-bold text-gray-800 mb-6">
              🧠 Diagnosis Result
            </h3>

            <div className="grid gap-4">
              <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-xl">
                <p className="font-semibold text-red-700">
                  ⚠ Problem:
                </p>
                <p>{diagnosisResult.problem}</p>
              </div>

              <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-xl">
                <p className="font-semibold text-blue-700">
                  ℹ Cause:
                </p>
                <p>{diagnosisResult.cause}</p>
              </div>

              <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-xl">
                <p className="font-semibold text-green-700">
                  🩺 Treatment:
                </p>
                <p>{diagnosisResult.treatment}</p>
              </div>

              <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded-xl">
                <p className="font-semibold text-yellow-700">
                  📈 Yield Impact:
                </p>
                <p>{diagnosisResult.yieldImpact}</p>
              </div>
            </div>

            <p className="mt-5 font-semibold text-green-700">
              🌿 Confidence: {diagnosisResult.confidence}
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Diagnosis;