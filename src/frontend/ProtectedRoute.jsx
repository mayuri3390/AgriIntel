import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "./AuthContext";

const ProtectedRoute = ({ children, allowedRole }) => {
  const { user, loading } = useAuth();

  // ⏳ wait until user loads
  if (loading) {
    return <div>Loading...</div>;
  }

  // 🔴 not logged in
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // 🔴 role mismatch
  if (allowedRole && user.role !== allowedRole) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;