import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { motion } from "framer-motion";

const daysList = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const slots = [
  "9:00 AM",
  "10:00 AM",
  "11:00 AM",
  "2:00 PM",
  "3:00 PM",
  "4:00 PM",
];

const Availability = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [selectedDays, setSelectedDays] = useState([]);
  const [selectedSlots, setSelectedSlots] = useState([]);
  const [saved, setSaved] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const toggleDay = (day) => {
    setSelectedDays((prev) =>
      prev.includes(day)
        ? prev.filter((d) => d !== day)
        : [...prev, day]
    );
  };

  const toggleSlot = (slot) => {
    setSelectedSlots((prev) =>
      prev.includes(slot)
        ? prev.filter((s) => s !== slot)
        : [...prev, slot]
    );
  };

  const handleSave = () => {
    if (
      selectedDays.length === 0 ||
      selectedSlots.length === 0
    ) {
      alert("Select at least one day and time slot");
      return;
    }

    setSaved(true);
  };

  const menuItems = [
    ["📊 Dashboard", "/expert-dashboard"],
    ["💬 Farmer Queries", "/farmer-queries"],
    ["📅 Appointments", "/appointments"],
    ["⏱ Availability", "/availability"],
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
                    item[1] === "/availability"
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
                {user?.name || "Expert"}
              </p>

              <p className="text-sm text-gray-500 mb-4">
                Expert Panel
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
            ⏱ Availability Settings
          </h2>

          <p className="text-sm text-gray-500">
            Home / Availability
          </p>
        </motion.div>

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-5 mb-8">
          {[
            [selectedDays.length, "Selected Days"],
            [selectedSlots.length, "Selected Slots"],
            [saved ? "Saved" : "Draft", "Status"],
          ].map((item, i) => (
            <motion.div
              key={i}
              whileHover={{ y: -5 }}
              className="bg-white rounded-3xl shadow-md p-6"
            >
              <p className="text-3xl font-bold text-green-700">
                {item[0]}
              </p>

              <p className="text-gray-500 mt-2">{item[1]}</p>
            </motion.div>
          ))}
        </div>

        {/* Available Days */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl shadow-md p-6 mb-8"
        >
          <h3 className="text-xl font-bold text-gray-800 mb-5">
            📅 Available Days
          </h3>

          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
            {daysList.map((day) => (
              <button
                key={day}
                onClick={() => toggleDay(day)}
                className={`px-5 py-3 rounded-2xl transition font-medium ${
                  selectedDays.includes(day)
                    ? "bg-green-600 text-white shadow-md"
                    : "bg-gray-100 hover:bg-gray-200 text-gray-700"
                }`}
              >
                {day}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Time Slots */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl shadow-md p-6"
        >
          <h3 className="text-xl font-bold text-gray-800 mb-5">
            🕒 Time Slots
          </h3>

          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
            {slots.map((slot) => (
              <button
                key={slot}
                onClick={() => toggleSlot(slot)}
                className={`px-5 py-3 rounded-2xl transition font-medium ${
                  selectedSlots.includes(slot)
                    ? "bg-green-600 text-white shadow-md"
                    : "bg-gray-100 hover:bg-gray-200 text-gray-700"
                }`}
              >
                {slot}
              </button>
            ))}
          </div>

          {/* Save Button */}
          <button
            onClick={handleSave}
            className="mt-6 bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-xl shadow-md transition"
          >
            Save Availability
          </button>

          {saved && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-green-600 mt-4 font-medium"
            >
              ✅ Availability saved successfully
            </motion.p>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default Availability;