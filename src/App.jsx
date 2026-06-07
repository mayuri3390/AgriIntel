import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

import FarmerQueries from "./frontend/FarmerQueries";
import Home from "./frontend/Home";
import Register from "./frontend/Register";
import Login from "./frontend/Login";
import Dashboard from "./frontend/Dashboard";
import Diagnosis from "./frontend/Diagnosis";
import ExpertConsultation from "./frontend/ExpertConsultation";
import History from "./frontend/History";
import ExpertDashboard from "./frontend/ExpertDashboard";
import Appointments from "./frontend/Appointments";
import Availability from "./frontend/Availability";
import AIAssistant from "./frontend/AIAssistant";
import FarmerSupport from "./frontend/FarmerSupport";

import { AuthProvider } from "./frontend/AuthContext";
import ProtectedRoute from "./frontend/ProtectedRoute";

/* Page Animation Wrapper */
const PageWrapper = ({ children }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -18 }}
      transition={{ duration: 0.45 }}
      className="min-h-screen"
    >
      {children}
    </motion.div>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-100 relative overflow-hidden">
          
          {/* Background Effects */}
          <div className="absolute top-0 left-0 w-72 h-72 bg-green-300 opacity-20 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-80 h-80 bg-emerald-400 opacity-20 rounded-full blur-3xl"></div>

          <div className="relative z-10">
            <AnimatePresence mode="wait">
              <Routes>

                {/* Public */}
                <Route path="/" element={<PageWrapper><Home /></PageWrapper>} />
                <Route path="/register" element={<PageWrapper><Register /></PageWrapper>} />
                <Route path="/login" element={<PageWrapper><Login /></PageWrapper>} />

                {/* Farmer Routes */}
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute allowedRole="farmer">
                      <PageWrapper><Dashboard /></PageWrapper>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/diagnosis"
                  element={
                    <ProtectedRoute allowedRole="farmer">
                      <PageWrapper><Diagnosis /></PageWrapper>
                    </ProtectedRoute>
                  }
                />

                {/* ✅ FIXED HERE */}
                <Route
                  path="/expert"
                  element={
                    <ProtectedRoute>
                      <PageWrapper><ExpertConsultation /></PageWrapper>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/ai-assistant"
                  element={
                    <ProtectedRoute allowedRole="farmer">
                      <PageWrapper><AIAssistant /></PageWrapper>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/history"
                  element={
                    <ProtectedRoute allowedRole="farmer">
                      <PageWrapper><History /></PageWrapper>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/farmer-support"
                  element={
                    <ProtectedRoute allowedRole="farmer">
                      <PageWrapper><FarmerSupport /></PageWrapper>
                    </ProtectedRoute>
                  }
                />

                {/* Expert Routes */}
                <Route
                  path="/expert-dashboard"
                  element={
                    <ProtectedRoute allowedRole="expert">
                      <PageWrapper><ExpertDashboard /></PageWrapper>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/farmer-queries"
                  element={
                    <ProtectedRoute allowedRole="expert">
                      <PageWrapper><FarmerQueries /></PageWrapper>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/appointments"
                  element={
                    <ProtectedRoute allowedRole="expert">
                      <PageWrapper><Appointments /></PageWrapper>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/availability"
                  element={
                    <ProtectedRoute allowedRole="expert">
                      <PageWrapper><Availability /></PageWrapper>
                    </ProtectedRoute>
                  }
                />

              </Routes>
            </AnimatePresence>
          </div>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;