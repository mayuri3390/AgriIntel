import React, { useMemo, useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { motion } from "framer-motion";

const historyData = [
  {
    date: "2026-03-08",
    crop: "Tomato",
    problem: "Yellow leaves",
    diagnosis: "Nitrogen Deficiency",
    advice: "Apply urea at recommended dosage",
    outcome: "Resolved",
  },
];

const History = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCrop, setSelectedCrop] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [apiHistory, setApiHistory] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const fetchMyQueries = async () => {
    try {
      const savedUser = JSON.parse(localStorage.getItem("user"));
      if (!savedUser?.id) return;

      const res = await fetch(
        `http://127.0.0.1:5000/my-queries/${savedUser.id}`
      );

      const data = await res.json();
      if (!Array.isArray(data)) return;

      const formatted = data.map((q) => ({
        date: q.created_at,
        crop: q.crop,
        problem: q.query,
        diagnosis: "AI Based",
        advice: q.expert_reply || "Pending",
        outcome: q.status,
      }));

      setApiHistory(formatted);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchMyQueries();

    const interval = setInterval(fetchMyQueries, 5000);
    return () => clearInterval(interval);
  }, []);

  const dataSource = apiHistory.length ? apiHistory : historyData;

  const cropOptions = [
    "All",
    ...new Set(dataSource.map((item) => item.crop)),
  ];

  const statusOptions = [
    "All",
    ...new Set(dataSource.map((item) => item.outcome)),
  ];

  const filteredHistory = useMemo(() => {
    return [...dataSource]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .filter((item) => {
        const matchesSearch =
          item.crop
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          item.problem
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          item.diagnosis
            .toLowerCase()
            .includes(searchTerm.toLowerCase());

        const matchesCrop =
          selectedCrop === "All" ||
          item.crop === selectedCrop;

        const matchesStatus =
          selectedStatus === "All" ||
          item.outcome === selectedStatus;

        return (
          matchesSearch &&
          matchesCrop &&
          matchesStatus
        );
      });
  }, [
    searchTerm,
    selectedCrop,
    selectedStatus,
    dataSource,
  ]);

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
              onClick={() =>
                setSidebarOpen(!sidebarOpen)
              }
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
                  whileHover={{
                    scale: 1.04,
                    x: 4,
                  }}
                  className={`rounded-xl px-4 py-3 shadow-sm transition font-medium ${
                    item[1] === "/history"
                      ? "bg-green-600 text-white"
                      : "bg-white hover:bg-green-100 text-gray-700"
                  }`}
                >
                  {sidebarOpen
                    ? item[0]
                    : item[0].split(" ")[0]}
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
            🕘 Diagnosis History
          </h2>

          <p className="text-sm text-gray-500">
            Home / History
          </p>
        </motion.div>

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-5 mb-8">
          {[
            [
              filteredHistory.length,
              "Total Records",
            ],
            [
              filteredHistory.filter(
                (i) =>
                  i.outcome === "Resolved"
              ).length,
              "Resolved",
            ],
            [
              filteredHistory.filter(
                (i) =>
                  i.outcome === "Pending"
              ).length,
              "Pending",
            ],
          ].map((item, i) => (
            <motion.div
              key={i}
              whileHover={{ y: -5 }}
              className="bg-white rounded-3xl shadow-md p-6"
            >
              <p className="text-3xl font-bold text-green-700">
                {item[0]}
              </p>

              <p className="text-gray-500 mt-2">
                {item[1]}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Search + Filters */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl shadow-md p-6 mb-8"
        >
          <div className="grid md:grid-cols-3 gap-4">
            <input
              type="text"
              placeholder="🔍 Search history..."
              value={searchTerm}
              onChange={(e) =>
                setSearchTerm(
                  e.target.value
                )
              }
              className="border border-gray-200 px-4 py-3 rounded-xl focus:ring-2 focus:ring-green-400 outline-none"
            />

            <select
              value={selectedCrop}
              onChange={(e) =>
                setSelectedCrop(
                  e.target.value
                )
              }
              className="border border-gray-200 px-4 py-3 rounded-xl"
            >
              {cropOptions.map(
                (crop, index) => (
                  <option key={index}>
                    {crop}
                  </option>
                )
              )}
            </select>

            <select
              value={selectedStatus}
              onChange={(e) =>
                setSelectedStatus(
                  e.target.value
                )
              }
              className="border border-gray-200 px-4 py-3 rounded-xl"
            >
              {statusOptions.map(
                (status, index) => (
                  <option key={index}>
                    {status}
                  </option>
                )
              )}
            </select>
          </div>
        </motion.div>

        {/* History Cards */}
        {filteredHistory.length > 0 ? (
          <div className="space-y-5">
            {filteredHistory.map(
              (item, index) => (
                <motion.div
                  key={index}
                  whileHover={{
                    scale: 1.01,
                  }}
                  className="bg-white rounded-3xl shadow-md p-6"
                >
                  <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-3 mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-gray-800">
                        🌱 {item.crop}
                      </h3>

                      <p className="text-sm text-gray-400">
                        {item.date}
                      </p>
                    </div>

                    <span
                      className={`px-4 py-1 rounded-full text-sm font-medium w-fit ${
                        item.outcome ===
                        "Resolved"
                          ? "bg-green-100 text-green-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {item.outcome}
                    </span>
                  </div>

                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="bg-red-50 p-4 rounded-2xl">
                      <p className="text-sm font-semibold text-red-700 mb-1">
                        Problem
                      </p>
                      <p className="text-gray-700">
                        {item.problem}
                      </p>
                    </div>

                    <div className="bg-blue-50 p-4 rounded-2xl">
                      <p className="text-sm font-semibold text-blue-700 mb-1">
                        AI Diagnosis
                      </p>
                      <p className="text-gray-700">
                        {item.diagnosis}
                      </p>
                    </div>

                    <div className="bg-green-50 p-4 rounded-2xl">
                      <p className="text-sm font-semibold text-green-700 mb-1">
                        Advice
                      </p>
                      <p className="text-gray-700">
                        {item.advice}
                      </p>
                    </div>
                  </div>
                </motion.div>
              )
            )}
          </div>
        ) : (
          <div className="bg-white rounded-3xl shadow-md p-10 text-center text-gray-500">
            No history found.
          </div>
        )}
      </div>
    </div>
  );
};

export default History;