
import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { useTranslation } from "react-i18next";

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();

  const [weather, setWeather] = useState(null);
  const [city, setCity] = useState("Detecting...");
  const [advice, setAdvice] = useState("");
  const [stats, setStats] = useState({
  diagnoses: 0,
  experts: 0,
  cropScore: 0,
  weatherStatus: "Loading"
});

  // ---------------- WEATHER ----------------
   // ---------------- WEATHER ----------------
const fetchWeather = async (lat, lon) => {

  try {

    const res = await fetch("http://127.0.0.1:5000/weather-live", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lat, lon }),
    });

    const data = await res.json();

    setCity(data.city);

    setWeather({
      temperature: data.temperature,
      humidity: data.humidity,
      condition: data.condition,
      wind: data.wind,
      feels_like: data.feels_like,
      rain_chance: data.rain_chance,
    });

    localStorage.setItem(
  "weatherData",
  JSON.stringify(data)
);

    setAdvice(data.advice);

    setStats((prev) => ({
      ...prev,
      weatherStatus: data.weatherStatus || "Live"
    }));

  } catch {

    setStats((prev) => ({
      ...prev,
      weatherStatus: "Offline"
    }));

  }
};

  const getLocation = () => {
    if (!navigator.geolocation) {
      fetchWeather(18.5204, 73.8567);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => fetchWeather(pos.coords.latitude, pos.coords.longitude),
      () => fetchWeather(18.5204, 73.8567)
    );
  };

  // ---------------- STATS ----------------
  const fetchStats = async () => {
    try {
      const savedUser = JSON.parse(localStorage.getItem("user"));
      if (!savedUser?.id) return;

      const res = await fetch(
        `http://127.0.0.1:5000/dashboard-stats?user_id=${savedUser.id}`
      );

      const data = await res.json();

      setStats((prev) => ({
        ...prev,
        diagnoses: data.diagnoses ?? 0,
        experts: data.experts ?? 0,
        cropScore: data.crop_score ?? 0,
      }));
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const savedLang = localStorage.getItem("lang");
    if (savedLang && savedLang !== i18n.language) {
      i18n.changeLanguage(savedLang);
    }
    getLocation();
    fetchStats();
  }, []);


  return (
    <div className="flex min-h-screen bg-gradient-to-br from-green-50 to-emerald-100">

      {/* SIDEBAR */}
      <div className="w-64 bg-white shadow-xl p-5 flex flex-col justify-between">
        <div>
          <h1 className="text-2xl font-bold text-green-700 mb-8">🌱 AgroIntel</h1>

          <div className="space-y-3">
            <Link to="/dashboard" className="block p-3 rounded-lg bg-green-100 font-medium">
              📊 {t("dashboard")}
            </Link>

            <Link to="/diagnosis" className="block p-3 hover:bg-green-50 rounded-lg">
              🤖 {t("ai_diagnosis")}
            </Link>

            <Link to="/ai-assistant" className="block p-3 hover:bg-green-50 rounded-lg">
              💬 {t("ai_assistant")}
            </Link>

            <Link to="/expert" className="block p-3 hover:bg-green-50 rounded-lg">
              👨‍🌾 {t("experts")}
            </Link>

            <Link to="/history" className="block p-3 hover:bg-green-50 rounded-lg">
              🕘 {t("history")}
            </Link>
          </div>
        </div>

        <div>
          <p className="font-semibold">{user?.name}</p>
          <p className="text-sm text-gray-500">{t("farmer")}</p>

          <button
            onClick={() => {
              logout();
              navigate("/login");
            }}
            className="mt-3 w-full bg-red-500 text-white py-2 rounded-lg"
          >
            {t("logout")}
          </button>
        </div>
      </div>

      {/* MAIN */}
      <div className="flex-1 p-8">

        {/* HEADER */}
        <div className="flex justify-between mb-6">
          <h2 className="text-2xl font-bold text-green-900">
            🌾 {t("dashboard")}
          </h2>

          <select
            value={i18n.language}
            onChange={(e) => {
              i18n.changeLanguage(e.target.value);
              localStorage.setItem("lang", e.target.value);
            }}
            className="border px-3 py-1 rounded"
          >
            <option value="en">EN</option>
            <option value="hi">HI</option>
            <option value="mr">MR</option>
          </select>
        </div>

        {/* HERO */}
        <div className="bg-gradient-to-r from-green-600 to-emerald-500 text-white p-6 rounded-xl mb-6 shadow-lg">
          <h2 className="text-2xl font-bold">
            {t("welcome")}, {user?.name} 👋
          </h2>
          <p>{t("tagline")}</p>
        </div>


        {/* 🌤 MODERN WEATHER BANNER */}
<div
  className="relative overflow-hidden rounded-[30px] shadow-2xl p-8 mb-6 text-white"
  style={{
    backgroundImage:
      "url('https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=1600&auto=format&fit=crop')",
    backgroundSize: "cover",
    backgroundPosition: "center",
  }}
>

  {/* DARK OVERLAY */}
  <div className="absolute inset-0 bg-black/35"></div>

  {/* CONTENT */}
  <div className="relative z-10 flex flex-col lg:flex-row justify-between">

    {/* LEFT SIDE */}
    <div>

      <h2 className="text-3xl font-bold mb-2">
        📍 {city}
      </h2>

      <p className="text-lg opacity-90 mb-6">
        {new Date().toDateString()}
      </p>

      {weather && (
        <>
          <h1 className="text-6xl font-bold">
            {weather.temperature}°C
          </h1>

          <p className="text-3xl mt-4">
            🌥 {weather.condition}
          </p>
        </>
      )}

    </div>

    {/* RIGHT SIDE */}
    <div className="grid grid-cols-2 gap-4 mt-8 lg:mt-0">

      {/* HUMIDITY */}
      <div className="bg-white/20 backdrop-blur-md p-5 rounded-3xl min-w-[170px]">
        <p className="text-lg opacity-90">
          Humidity
        </p>

        <h2 className="text-4xl font-bold">
          {weather?.humidity || 0}%
        </h2>
      </div>

      {/* WIND */}
      <div className="bg-white/20 backdrop-blur-md p-5 rounded-3xl min-w-[170px]">
        <p className="text-lg opacity-90">
          Wind
        </p>

        <h2 className="text-4xl font-bold">
          {weather?.wind} km/h
        </h2>
      </div>

      {/* FEELS LIKE */}
      <div className="bg-white/20 backdrop-blur-md p-5 rounded-3xl min-w-[170px]">
        <p className="text-lg opacity-90">
          Feels Like
        </p>

        <h2 className="text-4xl font-bold">
          {weather?.feels_like || 0}°C
        </h2>
      </div>

      {/* ADVICE */}
      <div className="bg-green-500/80 backdrop-blur-md p-5 rounded-3xl min-w-[170px]">
        <p className="text-lg font-semibold">
          {t("smart_advice")}
        </p>

        <p className="text-sm mt-1">
          {advice || t("loading")}
        </p>
      </div>

    </div>
  </div>
</div>


{/* STATS */}
        <div className="grid grid-cols-4 gap-5 mb-6">

          <div className="bg-white p-5 rounded-xl shadow text-center">
            <h3 className="text-2xl text-green-600 font-bold">
              {stats.diagnoses}
            </h3>
            <p>{t("ai_diagnoses")}</p>
          </div>

          <div className="bg-white p-5 rounded-xl shadow text-center">
            <h3 className="text-2xl text-green-600 font-bold">
              {stats.experts}
            </h3>
            <p>{t("experts_contacted")}</p>
          </div>

          <div className="bg-white p-5 rounded-xl shadow text-center">
            <h3 className="text-2xl text-green-600 font-bold">
              {stats.cropScore}%
            </h3>
            <p>{t("crop_score")}</p>
          </div>

          <div className="bg-white p-5 rounded-xl shadow text-center">
            <h3 className="text-xl text-green-600 font-bold">
              {stats.weatherStatus}
            </h3>
            <p>{t("weather_sync")}</p>
          </div>

        </div>

      </div>
    </div>
  );
};

export default Dashboard;