import React, {
  useEffect,
  useState,
} from "react";
import {
  Link,
  useNavigate,
} from "react-router-dom";
import { useAuth } from "./AuthContext";
import {
  motion,
} from "framer-motion";

const Appointments = () => {
  const { user, logout } =
    useAuth();
  const navigate =
    useNavigate();

  const [
    appointments,
    setAppointments,
  ] = useState([]);

  const [
    sidebarOpen,
    setSidebarOpen,
  ] = useState(true);

  // Fetch Expert Appointments
  const fetchAppointments =
    async () => {
      try {
        const currentUser =
          JSON.parse(
            localStorage.getItem(
              "user"
            )
          );
        if (!currentUser?.id) return;

        const res =
          await fetch(
            `http://127.0.0.1:5000/appointments?expert_id=${currentUser.id}`
          );

        const data =
          await res.json();

        if (Array.isArray(data)) {
          setAppointments(data);
        }
      } catch (err) {
        console.error(
          "Error fetching appointments:",
          err
        );
      }
    };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const markCompleted =
    async (id) => {
      try {
        await fetch(
          `http://127.0.0.1:5000/update-appointment/${id}`,
          {
            method:
              "PUT",
          }
        );

        fetchAppointments();
      } catch (err) {
        console.error(
          err
        );
      }
    };

  const menuItems = [
    [
      "📊 Dashboard",
      "/expert-dashboard",
    ],
    [
      "💬 Farmer Queries",
      "/farmer-queries",
    ],
    [
      "📅 Appointments",
      "/appointments",
    ],
    [
      "⏱ Availability",
      "/availability",
    ],
  ];

  const pendingCount =
    appointments.filter(
      (a) =>
        a.status ===
        "Pending"
    ).length;

  const completedCount =
    appointments.filter(
      (a) =>
        a.status ===
        "Completed"
    ).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-100 flex">
      {/* Sidebar */}
      <motion.div
        animate={{
          width:
            sidebarOpen
              ? 280
              : 90,
        }}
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
                setSidebarOpen(
                  !sidebarOpen
                )
              }
              className="text-xl"
            >
              ☰
            </button>
          </div>

          {/* Menu */}
          <div className="space-y-3">
            {menuItems.map(
              (
                item,
                index
              ) => (
                <Link
                  to={
                    item[1]
                  }
                  key={
                    index
                  }
                >
                  <motion.div
                    whileHover={{
                      scale: 1.04,
                      x: 4,
                    }}
                    className={`rounded-xl px-4 py-3 shadow-sm transition font-medium ${
                      item[1] ===
                      "/appointments"
                        ? "bg-green-600 text-white"
                        : "bg-white hover:bg-green-100 text-gray-700"
                    }`}
                  >
                    {sidebarOpen
                      ? item[0]
                      : item[0].split(
                          " "
                        )[0]}
                  </motion.div>
                </Link>
              )
            )}
          </div>
        </div>

        {/* User */}
        <div className="border-t pt-5">
          {sidebarOpen && (
            <>
              <p className="font-semibold text-gray-800">
                {user?.name ||
                  "Expert"}
              </p>

              <p className="text-sm text-gray-500 mb-4">
                Expert Panel
              </p>
            </>
          )}

          <button
            onClick={() => {
              logout();
              navigate(
                "/login"
              );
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
          initial={{
            opacity: 0,
            y: -12,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-md px-6 py-4 flex justify-between items-center mb-8"
        >
          <h2 className="text-2xl font-bold text-green-900">
            📅
            Appointments
          </h2>

          <p className="text-sm text-gray-500">
            Home /
            Appointments
          </p>
        </motion.div>

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-5 mb-8">
          {[
            [
              appointments.length,
              "Total Bookings",
            ],
            [
              pendingCount,
              "Pending",
            ],
            [
              completedCount,
              "Completed",
            ],
          ].map(
            (
              item,
              i
            ) => (
              <motion.div
                key={
                  i
                }
                whileHover={{
                  y: -5,
                }}
                className="bg-white rounded-3xl shadow-md p-6"
              >
                <p className="text-3xl font-bold text-green-700">
                  {
                    item[0]
                  }
                </p>

                <p className="text-gray-500 mt-2">
                  {
                    item[1]
                  }
                </p>
              </motion.div>
            )
          )}
        </div>

        {/* Appointment Cards */}
        <div className="space-y-5">
          {appointments.length ===
          0 ? (
            <div className="bg-white rounded-3xl shadow-md p-10 text-center text-gray-500">
              No
              appointments
              found.
            </div>
          ) : (
            appointments.map(
              (
                a
              ) => (
                <motion.div
                  key={
                    a.id
                  }
                  whileHover={{
                    scale: 1.01,
                  }}
                  className="bg-white rounded-3xl shadow-md p-6"
                >
                  <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-5">
                    {/* Left */}
                    <div className="space-y-2">
                      <h3 className="text-xl font-bold text-gray-800">
                        👨‍🌾{" "}
                        {
                          a.farmer_name
                        }
                      </h3>

                      <p className="text-green-700 font-medium">
                        🧠
                        Issue:
                        {" "}
                        {
                          a.issue
                        }
                      </p>

                      <p className="text-gray-500">
                        📅{" "}
                        {
                          a.date
                        }
                      </p>

                      <p className="text-gray-500">
                        ⏰{" "}
                        {
                          a.time
                        }
                      </p>

                      <span
                        className={`inline-block px-4 py-1 rounded-full text-sm font-medium ${
                          a.status ===
                          "Completed"
                            ? "bg-green-100 text-green-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {a.status}
                      </span>
                    </div>

                    {/* Right */}
                    {a.status ===
                    "Pending" ? (
                      <div className="flex flex-wrap gap-3">
                        {a.meet_link && (
                          <a
                            href={a.meet_link}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <button className="bg-green-600 hover:bg-green-700 text-white px-5 py-3 rounded-xl shadow">
                              Google Meet
                            </button>
                          </a>
                        )}

                        <button
                          onClick={() =>
                            markCompleted(
                              a.id
                            )
                          }
                          className="bg-gray-100 hover:bg-gray-200 px-5 py-3 rounded-xl"
                        >
                          Complete
                        </button>
                      </div>
                    ) : (
                      <div className="text-green-600 font-semibold text-lg">
                        ✅
                        Completed
                      </div>
                    )}
                  </div>
                </motion.div>
              )
            )
          )}
        </div>
      </div>
    </div>
  );
};

export default Appointments;