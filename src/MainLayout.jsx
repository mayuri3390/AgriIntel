import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";

const MainLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-green-50 to-emerald-100">

      {/* SIDEBAR */}
      <div className="w-64 bg-white shadow-xl p-5 flex flex-col justify-between">

        <div>
          <h1 className="text-2xl font-bold text-green-700 mb-8">
            🌱 AgroIntel
          </h1>

          <div className="space-y-3">
            <Link to="/dashboard" className="block p-3 rounded-lg hover:bg-green-100">
              📊 Dashboard
            </Link>

            <Link to="/diagnosis" className="block p-3 rounded-lg hover:bg-green-100">
              🤖 AI Diagnosis
            </Link>

            <Link to="/ai-assistant" className="block p-3 rounded-lg bg-green-100">
              💬 AI Assistant
            </Link>

            <Link to="/expert" className="block p-3 rounded-lg hover:bg-green-100">
              👨‍🌾 Experts
            </Link>

            <Link to="/history" className="block p-3 rounded-lg hover:bg-green-100">
              🕘 History
            </Link>
          </div>
        </div>

        {/* USER */}
        <div>
          <p className="font-semibold">{user?.name}</p>
          <p className="text-sm text-gray-500">Farmer</p>

          <button
            onClick={() => {
              logout();
              navigate("/login");
            }}
            className="mt-3 w-full bg-red-500 text-white py-2 rounded-lg"
          >
            Logout
          </button>
        </div>

      </div>

      {/* MAIN CONTENT */}
      <div className="flex-1 p-6">
        {children}
      </div>

    </div>
  );
};

export default MainLayout;