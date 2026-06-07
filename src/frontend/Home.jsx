import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const Home = () => {
  const stats = [
    ["10K+", "Farmers Supported"],
    ["95%", "Prediction Accuracy"],
    ["24/7", "AI Assistance"],
    ["100+", "Experts Available"],
  ];

  const features = [
    [
      "🧠",
      "AI Crop Diagnosis",
      "Detect crop diseases using image and symptom analysis instantly.",
    ],
    [
      "🌦",
      "Weather Intelligence",
      "Live weather alerts with smart farming recommendations.",
    ],
    [
      "👨‍🌾",
      "Expert Consultation",
      "Connect with agriculture specialists anytime.",
    ],
    [
      "📈",
      "Yield Optimization",
      "Boost productivity using AI-driven recommendations.",
    ],
    [
      "💬",
      "AI Farming Assistant",
      "Ask crop, fertilizer, soil and pest questions instantly.",
    ],
    [
      "📊",
      "Farmer Dashboard",
      "Track activities, advice history and smart insights.",
    ],
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-100 overflow-hidden">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-white/70 backdrop-blur-xl border-b border-white/40">
        <div className="max-w-7xl mx-auto px-6 md:px-10 py-4 flex justify-between items-center">
          <motion.div
            initial={{ opacity: 0, x: -25 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3"
          >
            <div className="bg-gradient-to-r from-green-600 to-emerald-500 text-white px-3 py-2 rounded-xl shadow-md text-xl">
              🌱
            </div>

            <h1 className="text-2xl font-bold text-green-900">
              AgroIntel
            </h1>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 25 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex gap-3"
          >
            <Link to="/login">
              <button className="px-5 py-2 rounded-xl hover:bg-green-50 text-gray-700 font-medium transition">
                Sign In
              </button>
            </Link>

            <Link to="/register">
              <button className="bg-gradient-to-r from-green-600 to-emerald-500 text-white px-5 py-2 rounded-xl shadow-md hover:scale-105 transition">
                Get Started
              </button>
            </Link>
          </motion.div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative max-w-7xl mx-auto px-6 md:px-10 py-16 md:py-24">
        {/* Glow */}
        <div className="absolute top-10 left-10 w-72 h-72 bg-green-300/30 rounded-full blur-3xl"></div>
        <div className="absolute bottom-10 right-10 w-80 h-80 bg-emerald-400/30 rounded-full blur-3xl"></div>

        <div className="relative grid md:grid-cols-2 gap-12 items-center">
          {/* Left */}
          <motion.div
            initial={{ opacity: 0, y: 35 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <span className="bg-green-100 text-green-700 px-4 py-2 rounded-full text-sm font-semibold">
              🌾 Smart Agronomy Decision Platform
            </span>

            <h1 className="text-5xl md:text-6xl font-bold mt-6 text-gray-900 leading-tight">
              AI-Powered Crop
              <br />
              Intelligence for
              <span className="text-green-600"> Farmers</span>
            </h1>

            <p className="text-gray-600 mt-6 text-lg leading-relaxed max-w-xl">
              Diagnose crop problems, get weather-based alerts,
              connect with experts, and maximize yield with smart
              AI recommendations.
            </p>

            <div className="flex flex-wrap gap-4 mt-8">
              <Link to="/register">
                <button className="bg-gradient-to-r from-green-600 to-emerald-500 text-white px-7 py-3 rounded-xl shadow-lg hover:scale-105 transition">
                  Start Free
                </button>
              </Link>

              <Link to="/login">
                <button className="bg-white border border-gray-300 px-7 py-3 rounded-xl hover:bg-gray-50 transition">
                  Explore Dashboard
                </button>
              </Link>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-10">
              {stats.map((item, i) => (
                <motion.div
                  key={i}
                  whileHover={{ y: -4 }}
                  className="bg-white/80 backdrop-blur-xl rounded-2xl p-4 shadow-sm"
                >
                  <p className="text-2xl font-bold text-green-700">
                    {item[0]}
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    {item[1]}
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Right */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="bg-white/75 backdrop-blur-xl rounded-3xl shadow-2xl p-8"
          >
            <div className="grid grid-cols-2 gap-4">
              {[
                [
                  "🧠",
                  "AI Diagnosis",
                  "Disease detection instantly",
                  "bg-green-50",
                ],
                [
                  "🌦",
                  "Live Weather",
                  "Smart alerts daily",
                  "bg-blue-50",
                ],
                [
                  "👨‍🌾",
                  "Experts",
                  "Talk to specialists",
                  "bg-yellow-50",
                ],
                [
                  "📈",
                  "Yield Growth",
                  "Better productivity",
                  "bg-purple-50",
                ],
              ].map((item, i) => (
                <motion.div
                  key={i}
                  whileHover={{ scale: 1.04 }}
                  className={`${item[3]} p-5 rounded-2xl`}
                >
                  <div className="text-3xl">{item[0]}</div>
                  <h3 className="font-semibold mt-3">
                    {item[1]}
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">
                    {item[2]}
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 pb-20">
        <div className="text-center mb-14">
          <h2 className="text-4xl font-bold text-gray-900">
            Why Choose AgroIntel?
          </h2>

          <p className="text-gray-500 mt-3 text-lg">
            Built for modern farming with powerful AI technology.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-7">
          {features.map((item, i) => (
            <motion.div
              key={i}
              whileHover={{ y: -8, scale: 1.02 }}
              className="bg-white/80 backdrop-blur-xl p-7 rounded-3xl shadow-md"
            >
              <div className="text-4xl">{item[0]}</div>

              <h3 className="font-bold text-xl mt-4 text-gray-800">
                {item[1]}
              </h3>

              <p className="text-gray-500 mt-3 leading-relaxed">
                {item[2]}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 pb-20">
        <motion.div
          whileHover={{ scale: 1.01 }}
          className="bg-gradient-to-r from-green-700 to-emerald-500 rounded-3xl p-10 text-white shadow-xl text-center"
        >
          <h2 className="text-4xl font-bold">
            Ready to Farm Smarter?
          </h2>

          <p className="text-green-100 mt-4 text-lg">
            Join AgroIntel and transform agriculture using AI.
          </p>

          <Link to="/register">
            <button className="mt-6 bg-white text-green-700 px-8 py-3 rounded-xl font-semibold hover:scale-105 transition">
              Create Free Account
            </button>
          </Link>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="text-center py-6 text-gray-500 text-sm border-t bg-white/60">
        © 2026 AgroIntel • Smart Agriculture Powered by AI
      </footer>
    </div>
  );
};

export default Home;