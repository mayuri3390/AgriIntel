import React, { useState, useEffect, useRef } from "react";
import { useAuth } from "./AuthContext";
import { useNavigate, Link } from "react-router-dom";

const AIAssistant = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([
    {
      sender: "ai",
      text: "🌱 Hello! I am AgroIntel AI. Ask about crops, disease, irrigation, fertilizer."
    }
  ]);
  const [recentChats, setRecentChats] = useState([]);
  const [loading, setLoading] = useState(false);
  // const [weather, setWeather] = useState(null);
  const [weather, setWeather] = useState({
  city: "",
  temperature: "",
  humidity: "",
  condition: "",
  wind: "",
  feels_like: "",
  rain_chance: ""
});
  const [selectedImage, setSelectedImage] = useState(null);

const [predictionResult, setPredictionResult] = useState("");

const [predictLoading, setPredictLoading] = useState(false);

  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });

      const fetchWeather = async () => {

    try {

      const res = await fetch(
  "http://127.0.0.1:5000/weather-live",
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      lat: 18.52,
      lon: 73.85,
    }),
  }
);

      const data = await res.json();

      // setWeather({
      //   location: data.location,
      //   temp: data.temperature,
      //   condition: data.condition,
      //   humidity: data.humidity
      // });
      setWeather({
  city: data.city,
  temperature: data.temperature,
  humidity: data.humidity,
  condition: data.condition,
  wind: data.wind,
  feels_like: data.feels_like,
  rain_chance: data.rain_chance
});
      // FETCH RECENT CHATS
      const historyRes = await fetch(
      "http://127.0.0.1:5000/history"
      );

      const historyData = await historyRes.json();

setRecentChats(historyData);

    } catch (error) {

      console.log(error);
    }
  };

  fetchWeather();
  }, [messages]);

  // 🚀 SEND MESSAGE

  const handleSend = async () => {

  // Prevent empty send
  if (!question.trim() && !selectedImage) {
    return;
  }

  setLoading(true);

  // User message
  setMessages(prev => [
  ...prev,
  {
    sender: "user",
    text:
      question.trim() !== ""
        ? question
        : "📷 Uploaded crop image"
  }
]);

  try {

    // FormData for image + text
    const formData = new FormData();

    formData.append(
  "message",
  question ? question : ""
);

    // Add image if selected
    if (selectedImage) {
      formData.append("file", selectedImage);
    }

    // Send request
    const res = await fetch(
      "http://127.0.0.1:5000/assistant",
      {
        method: "POST",
        body: formData
      }
    );

    const data = await res.json();

    // AI reply
    setMessages(prev => [
      ...prev,
      {
        sender: "ai",
        text: data.reply
      }
    ]);

    // Clear image
    setSelectedImage(null);

  } catch (error) {

    console.log(error);

    setMessages(prev => [
      ...prev,
      {
        sender: "ai",
        text: "⚠️ AI Assistant Error"
      }
    ]);
  }

  // Clear input
  setQuestion("");

  setLoading(false);
};


  return (
    <div className="flex min-h-screen bg-gradient-to-br from-green-50 to-emerald-100">

      {/* SIDEBAR */}
      <div className="w-64 bg-white shadow-xl p-5 flex flex-col justify-between">
        <div>
          <h1 className="text-xl font-bold text-green-700 mb-6">🌱 AgroIntel</h1>

          <div className="space-y-3">
            <Link to="/dashboard" className="block p-2 hover:bg-green-100 rounded">📊 Dashboard</Link>
            <Link to="/diagnosis" className="block p-2 hover:bg-green-100 rounded">🤖 AI Diagnosis</Link>
            <Link to="/ai-assistant" className="block p-2 bg-green-100 rounded">💬 AI Assistant</Link>
            <Link to="/expert" className="block p-2 hover:bg-green-100 rounded">👨‍🌾 Experts</Link>
            <Link to="/history" className="block p-2 hover:bg-green-100 rounded">🕘 History</Link>
          </div>
        </div>

        <div className="space-y-3">

          {recentChats.map((chat, index) => (

            <div
              key={index}
              className="bg-white rounded-xl p-3 shadow-sm border text-sm text-gray-700 hover:bg-green-50 transition"
            >

              🌱 {chat.question}

        </div>
      
      ))}

    </div>

        <div>
          <p>{user?.name}</p>
          <button
            onClick={() => {
              logout();
              navigate("/login");
            }}
            className="mt-3 w-full bg-red-500 text-white py-2 rounded"
          >
            Logout
          </button>
        </div>
      </div>

      {/* MAIN */}
      <div className="flex-1 flex flex-col p-6">

        {/* HEADER */}
        <div className="bg-white rounded-xl shadow p-4 mb-4 flex justify-between">
          <h2 className="font-bold text-lg">💬 AI Farming Assistant</h2>
          <span className="text-sm text-green-600">Live AI Support</span>
        </div>

        {/* 🌾 MODERN WEATHER BANNER */}
<div
  className="relative rounded-3xl overflow-hidden shadow-2xl mb-6 h-[260px] bg-cover bg-center"
  style={{
    backgroundImage:
      "url('https://images.unsplash.com/photo-1506744038136-46273834b3fb')"
  }}
>

  {/* DARK OVERLAY */}
  <div className="absolute inset-0 bg-black/30"></div>

  {/* CONTENT */}
  <div className="relative z-10 h-full flex flex-col justify-between p-6 text-white">

    {/* TOP */}
    <div className="flex justify-between items-start">

      <div>
        <p className="text-lg font-semibold">
          📍 {weather.city}
        </p>

        <p className="text-sm opacity-90">
          {new Date().toDateString()}
        </p>
      </div>

      <div className="bg-green-500/90 px-4 py-2 rounded-2xl shadow-lg">
        <p className="font-semibold">
          ✅ Good Conditions
        </p>

        <p className="text-sm">
          Ideal for farming
        </p>
      </div>

    </div>

    {/* CENTER */}
    <div className="flex items-center justify-between">

      {/* LEFT SIDE */}
      <div>

        <h1 className="text-6xl font-bold">
          {weather.temperature}°C
        </h1>

        <p className="text-2xl mt-2">
          🌤 {weather.condition}
        </p>

      </div>

      {/* RIGHT WEATHER INFO */}
      <div className="grid grid-cols-2 gap-4">

        <div className="bg-white/20 backdrop-blur-md px-5 py-4 rounded-2xl">
          <p className="text-sm">Humidity</p>
          <p className="text-2xl font-bold">
            {weather.humidity}%
          </p>
        </div>

        <div className="bg-white/20 backdrop-blur-md px-5 py-4 rounded-2xl">
          <p className="text-sm">Wind</p>
          <p className="text-2xl font-bold">
            {weather.wind || "12"} km/h
          </p>
        </div>

        <div className="bg-white/20 backdrop-blur-md px-5 py-4 rounded-2xl">
          <p className="text-sm">Feels Like</p>
          <p className="text-2xl font-bold">
            {weather.feels_like || weather.temperature}°C
          </p>
        </div>

        <div className="bg-white/20 backdrop-blur-md px-5 py-4 rounded-2xl">
          <p className="text-sm">Rain Chance</p>
          <p className="text-2xl font-bold">
            {weather.rain_chance || "20"}%
          </p>
        </div>

      </div>

    </div>

  </div>
</div>

        {/* CHAT AREA */}
        {/* CHAT AREA */}
<div className="h-[450px] bg-white rounded-2xl shadow-lg p-6 overflow-y-auto space-y-5">

  {messages.map((msg, i) => (

    <div
      key={i}
      className={`flex ${
        msg.sender === "user"
          ? "justify-end"
          : "justify-start"
      }`}
    >

      <div
        className={`max-w-[80%] px-5 py-4 rounded-2xl shadow-sm ${
          msg.sender === "user"
            ? "bg-green-600 text-white"
            : "bg-gray-100 text-gray-800"
        }`}
      >

        {msg.sender === "ai" ? (
          <div className="space-y-2 whitespace-pre-wrap leading-relaxed">
            <p className="font-semibold text-green-700">
              🌱 AgroIntel AI
            </p>

            <p>{msg.text}</p>
          </div>
        ) : (
          <p>{msg.text}</p>
        )}

      </div>

    </div>

  ))}

  {loading && (
    <div className="flex justify-start">

      <div className="bg-gray-100 px-4 py-3 rounded-2xl shadow-sm">

        <p className="animate-pulse">
          🤖 AgroIntel AI is analyzing...
        </p>

      </div>

    </div>
  )}

  <div ref={chatEndRef}></div>

  <div className="bg-white rounded-2xl shadow-lg p-3 flex items-center gap-3 border border-green-200 mt-6">

  {/* Upload Image */}
  <label className="cursor-pointer bg-green-100 hover:bg-green-200 px-4 py-2 rounded-xl text-sm font-medium text-green-700">

    📷 Upload

    <input
      type="file"
      accept="image/*"
      className="hidden"
      onChange={(e) => setSelectedImage(e.target.files[0])}
    />

  </label>

  {/* Message Input */}
  <input
    type="text"
    value={question}
    onChange={(e) => setQuestion(e.target.value)}
    placeholder="Ask about disease, fertilizer, irrigation..."
    className="flex-1 outline-none bg-transparent text-gray-700"
  />

  {/* Send Button */}
  <button
    onClick={handleSend}
    className="bg-green-500 hover:bg-green-600 text-white px-5 py-2 rounded-full"
  >
    ➤
  </button>

</div>

</div>

      </div>
    </div>
  );
};

export default AIAssistant;