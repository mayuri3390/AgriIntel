import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";
const timeSlots = [
  "9:00 AM", "10:00 AM", "11:00 AM",
  "2:00 PM", "3:00 PM", "4:00 PM"
];

const ExpertConsultation = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();

  const [experts, setExperts] = useState([]);
  const [filteredExperts, setFilteredExperts] = useState([]);
  const [search, setSearch] = useState("");
  const [question, setQuestion] = useState("");
  const [selectedExpert, setSelectedExpert] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedSlot, setSelectedSlot] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [message, setMessage] = useState("");

  // Fetch experts
  const fetchExperts = async () => {
    try {
      const res = await fetch("http://127.0.0.1:5000/experts");
      const data = await res.json();

      const safeData = Array.isArray(data) ? data : [];
      setExperts(safeData);
      setFilteredExperts(safeData);
    } catch (err) {
      console.error(err);
      setExperts([]);
    }
  };

  useEffect(() => {
    fetchExperts();
  }, []);

  // Search filter
  useEffect(() => {
    const filtered = experts.filter((e) =>
      e.name.toLowerCase().includes(search.toLowerCase()) ||
      (e.specialization || "").toLowerCase().includes(search.toLowerCase())
    );
    setFilteredExperts(filtered);
  }, [search, experts]);

  // Send Query
  const handleSendQuery = async () => {
    const currentUser = JSON.parse(localStorage.getItem("user"));

    if (!question || !selectedExpert) {
      alert("Enter question & select expert");
      return;
    }

    try {
      const res = await fetch("http://127.0.0.1:5000/submit-query", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
          user_id: currentUser.id,
          farmer_name: currentUser.name,
          crop: "general",
          query: question,
          expert_id: selectedExpert,
        }),
      });

      if (res.ok) {
        setMessage("Query sent successfully ✅");
        setQuestion("");
        setSelectedExpert("");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Book appointment
  const handleBooking = async () => {
    const currentUser = JSON.parse(localStorage.getItem("user"));

    if (!currentUser?.id || !selectedDate || !selectedSlot) {
      alert("Select date and time");
      return;
    }

    try {
      const res = await fetch("http://127.0.0.1:5000/book-appointment", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
          user_id: currentUser.id,
          farmer_name: currentUser.name,
          issue: "Consultation",
          date: selectedDate,
          time: selectedSlot,
          expert_id: selectedExpert,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setMessage("Appointment booked ✅");
        setShowModal(false);
        setSelectedDate("");
        setSelectedSlot("");
      } else {
        setMessage(data.error || "Failed to book appointment");
      }
    } catch (err) {
      console.error(err);
      setMessage("Server error while booking appointment");
    }
  };

  // Farmer Sidebar
  const menuItems = [
    ["📊 Dashboard", "/dashboard"],
    ["🤖 AI Diagnosis", "/diagnosis"],
    ["💬 AI Assistant", "/ai-assistant"],
    ["👨‍🌾 Experts", "/expert"],
    ["🕘 History", "/history"],
  ];

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-green-50 via-white to-emerald-100">

      {/* Sidebar */}
      <motion.div animate={{ width: sidebarOpen ? 260 : 90 }}
        className="bg-white shadow-xl p-5 flex flex-col justify-between">

        <div>
          <div className="flex justify-between mb-8">
            <h1 className="font-bold text-green-700">🌱 AgroIntel</h1>
            <button onClick={() => setSidebarOpen(!sidebarOpen)}>☰</button>
          </div>

          {menuItems.map((item, i) => (
            <Link key={i} to={item[1]}>
              <div className={`p-3 rounded-xl mb-2 ${
                item[1] === "/expert" ? "bg-green-600 text-white" : "hover:bg-green-100"
              }`}>
                {item[0]}
              </div>
            </Link>
          ))}
        </div>

        <button onClick={() => { logout(); navigate("/login"); }}
          className="bg-red-500 text-white p-2 rounded-xl">
          Logout
        </button>
      </motion.div>

      {/* Main */}
      <div className="flex-1 p-6">

        <h2 className="text-2xl font-bold mb-4">👨‍🌾 Expert Consultation</h2>

        {message && <div className="bg-green-100 p-3 mb-4">{message}</div>}

        {/* Search */}
        <input
          type="text"
          placeholder="Search expert..."
          className="w-full p-3 mb-5 border rounded-xl"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {/* Ask Expert */}
        <div className="bg-white p-6 rounded-2xl mb-6 shadow">
          <h3 className="font-bold mb-3">Ask Expert</h3>

          <select
            className="w-full p-3 mb-3 border rounded-xl"
            value={selectedExpert}
            onChange={(e) => setSelectedExpert(e.target.value)}
          >
            <option value="">Select Expert</option>
            {filteredExperts.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name} - {e.specialization || "Expert"}
              </option>
            ))}
          </select>

          <textarea
            placeholder="Enter your problem..."
            className="w-full p-3 border rounded-xl"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
          />

          <button
            onClick={handleSendQuery}
            className="mt-3 bg-green-600 text-white px-5 py-2 rounded-xl"
          >
            Send Query
          </button>
        </div>

        {/* Experts Grid */}
        {/* Experts Grid */}
<div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">

  {filteredExperts.map((e) => (

    <motion.div
      key={e.id}
      whileHover={{
        y: -8,
        scale: 1.02
      }}
      className="bg-white rounded-3xl shadow-xl overflow-hidden border border-green-100"
    >

      {/* Top Banner */}
      <div className="h-24 bg-gradient-to-r from-green-600 to-emerald-400 relative">

        <div className="absolute -bottom-10 left-6">

          <div className="w-20 h-20 rounded-full border-4 border-white bg-white shadow-lg flex items-center justify-center text-4xl">

            👨‍🌾

          </div>

        </div>

      </div>

      {/* Content */}
      <div className="pt-14 p-6">

        <div className="flex justify-between items-start">

          <div>

            <h3 className="text-2xl font-bold text-gray-800">
              {e.name}
            </h3>

            <p className="text-green-600 font-medium mt-1">
              🌿 {e.specialization || "Agriculture Expert"}
            </p>

          </div>

          <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-semibold">
            🟢 Online
          </span>

        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mt-6">

          <div className="bg-green-50 rounded-2xl p-3 text-center">
            <p className="text-lg font-bold text-green-700">
              ⭐ 4.9
            </p>
            <p className="text-xs text-gray-500">
              Rating
            </p>
          </div>

          <div className="bg-green-50 rounded-2xl p-3 text-center">
            <p className="text-lg font-bold text-green-700">
              🎓 5+
            </p>
            <p className="text-xs text-gray-500">
              Years
            </p>
          </div>

          <div className="bg-green-50 rounded-2xl p-3 text-center">
            <p className="text-lg font-bold text-green-700">
              🎥
            </p>
            <p className="text-xs text-gray-500">
              Video
            </p>
          </div>

        </div>

        {/* Description */}
        <div className="mt-5 text-sm text-gray-600 leading-relaxed">

          Expert guidance for crop diseases, irrigation,
          fertilizer management, and smart farming solutions.

        </div>

        {/* Buttons */}
        <div className="flex gap-3 mt-6">

          <button
            onClick={() => {
              setSelectedExpert(e.id);
              window.scrollTo({
                top: 0,
                behavior: "smooth"
              });
            }}
            className="flex-1 bg-green-100 hover:bg-green-200 text-green-700 py-3 rounded-2xl font-semibold transition"
          >
            💬 Ask Query
          </button>

          <button
            onClick={() => {
              setSelectedExpert(e.id);
              setShowModal(true);
            }}
            className="flex-1 bg-gradient-to-r from-green-600 to-emerald-500 hover:opacity-90 text-white py-3 rounded-2xl font-semibold shadow-lg transition"
          >
            📅 Book
          </button>

        </div>

      </div>

    </motion.div>

  ))}

</div>

        {/* Modal */}
        <AnimatePresence>
          {showModal && (
            <motion.div className="fixed inset-0 bg-black/40 flex items-center justify-center">

              <div className="bg-white p-6 rounded-2xl w-80">
                <h3 className="mb-3 font-bold">Book Appointment</h3>

                <input type="date"
                  className="w-full p-2 border mb-3"
                  onChange={(e) => setSelectedDate(e.target.value)}
                />

                <div className="grid grid-cols-2 gap-2">
                  {timeSlots.map((s) => (
                    <button key={s}
                      onClick={() => setSelectedSlot(s)}
                      className={`border p-2 rounded ${
                        selectedSlot === s ? "bg-green-600 text-white border-green-600" : ""
                      }`}>
                      {s}
                    </button>
                  ))}
                </div>

                <div className="flex gap-2 mt-4">
                  <button
                    onClick={() => setShowModal(false)}
                    className="bg-gray-100 hover:bg-gray-200 w-full p-2 rounded"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleBooking}
                    className="bg-green-600 text-white w-full p-2 rounded"
                  >
                    Confirm
                  </button>
                </div>
              </div>

            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
};

export default ExpertConsultation;