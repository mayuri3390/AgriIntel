import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { motion } from "framer-motion";

const FarmerQueries = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [queries, setQueries] = useState([]);
  const [replyText, setReplyText] = useState({});
  const [message, setMessage] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Fetch queries
  const fetchQueries = async () => {
    try {
      const currentUser = JSON.parse(localStorage.getItem("user"));
      if (!currentUser?.id) return;

      const res = await fetch(
        `http://127.0.0.1:5000/farmer-queries?expert_id=${currentUser.id}`
      );

      const data = await res.json();
      if (Array.isArray(data)) {
        setQueries(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchQueries();

    const interval = setInterval(() => {
      fetchQueries();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  // Reply
  const handleReply = async (id) => {
    const reply = replyText[id];

    if (!reply || !reply.trim()) {
      alert("Enter reply first");
      return;
    }

    try {
      const res = await fetch(
        `http://127.0.0.1:5000/reply-query/${id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            expert_reply: reply,
          }),
        }
      );

      const data = await res.json();

      if (res.ok) {
        setMessage("Reply sent successfully ✅");
        setReplyText((prev) => ({
          ...prev,
          [id]: "",
        }));

        fetchQueries();
      } else {
        setMessage(data.error);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const menuItems = [
    ["📊 Dashboard", "/expert-dashboard"],
    ["💬 Farmer Queries", "/farmer-queries"],
    ["📅 Appointments", "/appointments"],
    ["⏱ Availability", "/availability"],
  ];

  const pendingCount = queries.filter(
    (q) => q.status !== "Solved"
  ).length;

  const solvedCount = queries.filter(
    (q) => q.status === "Solved"
  ).length;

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
                    item[1] === "/farmer-queries"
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
            💬 Farmer Queries
          </h2>

          <p className="text-sm text-gray-500">
            Home / Queries
          </p>
        </motion.div>

        {/* Message */}
        {message && (
          <div className="mb-6 bg-green-100 text-green-800 p-4 rounded-2xl">
            {message}
          </div>
        )}

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-5 mb-8">
          {[
            [queries.length, "Total Queries"],
            [pendingCount, "Pending"],
            [solvedCount, "Solved"],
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

        {/* Query Cards */}
        <div className="space-y-5">
          {queries.length === 0 ? (
            <div className="bg-white rounded-3xl shadow-md p-10 text-center text-gray-500">
              No farmer queries found.
            </div>
          ) : (
            queries.map((q) => (
              <motion.div
                key={q.id}
                whileHover={{ scale: 1.01 }}
                className="bg-white rounded-3xl shadow-md p-6"
              >
                {/* Top */}
                <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-4 mb-5">
                  <div>
                    <h3 className="text-xl font-bold text-gray-800">
                      👨‍🌾 {q.farmer_name}
                    </h3>

                    <p className="text-gray-500 text-sm mt-1">
                      {q.created_at}
                    </p>
                  </div>

                  <div className="flex gap-3 flex-wrap">
                    <span className="px-4 py-1 rounded-full bg-gray-100 text-gray-700 text-sm">
                      🌱 {q.crop}
                    </span>

                    <span
                      className={`px-4 py-1 rounded-full text-sm font-medium ${
                        q.status === "Solved"
                          ? "bg-green-100 text-green-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {q.status}
                    </span>
                  </div>
                </div>

                {/* Query */}
                <div className="bg-blue-50 rounded-2xl p-4 mb-4">
                  <p className="text-sm font-semibold text-blue-700 mb-1">
                    Farmer Question
                  </p>

                  <p className="text-gray-700">{q.query}</p>
                </div>

                {/* Reply */}
                {q.expert_reply ? (
                  <div className="bg-green-50 rounded-2xl p-4 border border-green-100">
                    <p className="text-sm font-semibold text-green-700 mb-1">
                      Your Reply
                    </p>

                    <p className="text-gray-700">
                      {q.expert_reply}
                    </p>
                  </div>
                ) : (
                  <>
                    <textarea
                      placeholder="Write your farming advice..."
                      className="w-full border border-gray-200 rounded-2xl p-4 resize-none outline-none focus:ring-2 focus:ring-green-400"
                      rows="4"
                      value={replyText[q.id] || ""}
                      onChange={(e) =>
                        setReplyText((prev) => ({
                          ...prev,
                          [q.id]: e.target.value,
                        }))
                      }
                    />

                    <div className="flex justify-end mt-4">
                      <button
                        onClick={() =>
                          handleReply(q.id)
                        }
                        className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl shadow-md"
                      >
                        ➤ Send Reply
                      </button>
                    </div>
                  </>
                )}
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default FarmerQueries;