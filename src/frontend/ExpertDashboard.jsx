import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { motion } from "framer-motion";

const ExpertDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [queries, setQueries] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(true);

const fetchAppointments = async () => {

  try {

    const response = await fetch(
      // "http://127.0.0.1:5000/appointments?expert_id=1"
      `http://127.0.0.1:5000/appointments?expert_id=${user?.id}`
    );

    const data = await response.json();

    if (Array.isArray(data)) {

      setAppointments(data);

    }

  } catch (error) {

    console.error(error);

  }
};

  const fetchQueries = async () => {
    try {
      // const response = await fetch("http://127.0.0.1:5000/farmer-queries");
      const response = await fetch(
  `http://127.0.0.1:5000/farmer-queries?expert_id=${user?.id}`
);
      const data = await response.json();

      if (Array.isArray(data)) {
        setQueries(data);
        setPendingCount(
          data.filter((q) => q.status === "Pending").length
        );
      }
    } catch (error) {
      console.error("Error fetching queries:", error);
    }
  };

  useEffect(() => {
    fetchQueries();
     fetchAppointments();
  }, []);

  const menuItems = [
    ["📊 Dashboard", "/expert-dashboard"],
    ["💬 Farmer Queries", "/farmer-queries"],
    ["📅 Appointments", "/appointments"],
    ["⏱ Availability", "/availability"],
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-100 flex">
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
                  className="bg-white hover:bg-green-100 rounded-xl shadow-sm px-4 py-3 text-gray-700 font-medium transition"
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
        {/* Top Header */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-md px-6 py-4 flex justify-between items-center mb-8"
        >
          <h2 className="text-2xl font-bold text-green-900">
            👨‍⚕️ Expert Dashboard
          </h2>

          <p className="text-sm text-gray-500">
            Home / Expert Dashboard
          </p>
        </motion.div>

        {/* Welcome Banner */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-green-700 to-emerald-500 text-white rounded-3xl p-8 shadow-xl mb-8"
        >
          <h2 className="text-4xl font-bold mb-2">
            Welcome, {user?.name || "Expert"} 👋
          </h2>

          <p className="text-green-100 text-lg">
            You have {pendingCount} pending farmer queries and new
            opportunities to assist.
          </p>
        </motion.div>

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {[
            ["📋", queries.length, "Total Queries"],
            ["⏳", pendingCount, "Pending Queries"],
            ["📅", appointments.length, "Appointments"],
          ].map((item, i) => (
            <motion.div
              key={i}
              whileHover={{ y: -6 }}
              className="bg-white rounded-3xl shadow-md p-6"
            >
              <div className="text-3xl mb-2">{item[0]}</div>

              <p className="text-3xl font-bold text-green-700">
                {item[1]}
              </p>

              <p className="text-gray-500 mt-2">{item[2]}</p>
            </motion.div>
          ))}
        </div>

        {/* Recent Queries */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl shadow-md p-6 mb-8"
        >
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-2xl font-bold text-gray-800">
              💬 Recent Farmer Queries
            </h3>

            <Link to="/farmer-queries">
              <button className="bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-xl transition">
                View All
              </button>
            </Link>
          </div>

          {queries.length === 0 ? (
            <div className="text-center py-10 text-gray-500">
              No farmer queries yet.
            </div>
          ) : (
            <div className="space-y-4">
              {queries.slice(0, 4).map((item) => (
                <motion.div
                  key={item.id}
                  whileHover={{ scale: 1.01 }}
                  className="border border-gray-100 rounded-2xl p-5 shadow-sm"
                >
                  <div className="flex justify-between items-center mb-2">
                    <h4 className="text-lg font-semibold text-gray-800">
                      {item.farmer_name}
                    </h4>

                    <span
                      className={`px-4 py-1 rounded-full text-sm font-medium ${
                        item.status === "Solved"
                          ? "bg-green-100 text-green-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>

                  <p className="text-green-700 text-sm mb-2">
                    🌱 Crop: {item.crop}
                  </p>

                  <p className="text-gray-600">{item.query}</p>

                  <p className="text-xs text-gray-400 mt-3">
                    {item.created_at}
                  </p>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Quick Actions */}
        <h3 className="text-2xl font-bold text-gray-800 mb-5">
          ⚡ Quick Actions
        </h3>

        <div className="grid md:grid-cols-3 gap-6">
          {[
            [
              "💬",
              "View Queries",
              "Answer farmer questions quickly",
              "/farmer-queries",
            ],
            [
              "📅",
              "Appointments",
              "Manage bookings and calls",
              "/appointments",
            ],
            [
              "⏱",
              "Availability",
              "Update available timings",
              "/availability",
            ],
          ].map((item, i) => (
            <Link to={item[3]} key={i}>
              <motion.div
                whileHover={{ y: -6, scale: 1.03 }}
                className="bg-white rounded-3xl shadow-md p-6 cursor-pointer"
              >
                <div className="text-4xl mb-3">{item[0]}</div>

                <h4 className="text-xl font-bold text-gray-800">
                  {item[1]}
                </h4>

                <p className="text-gray-500 mt-2">{item[2]}</p>
              </motion.div>
            </Link>
          ))}
        </div>

        {/* Floating Toast */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed bottom-6 right-6 bg-green-600 text-white px-5 py-3 rounded-2xl shadow-lg"
        >
          👨‍⚕️ Ready to help farmers
        </motion.div>
      </div>
    </div>
  );
};

export default ExpertDashboard;