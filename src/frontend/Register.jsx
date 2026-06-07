import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";

const Register = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "farmer",
    specialization: "",
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch("http://127.0.0.1:5000/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage("Registration successful!");

        setTimeout(() => {
          navigate("/login");
        }, 1200);
      } else {
        setMessage(data.error || "Registration failed");
      }
    } catch (error) {
      setMessage("Server error. Please try again.");
    }

    setLoading(false);
  };

  const specializations = [
    "Crop Disease Expert",
    "Soil Specialist",
    "Irrigation Expert",
    "Organic Farming Expert",
    "Fertilizer Specialist",
    "Pest Control Expert",
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-100 flex items-center justify-center px-4 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-10 left-10 w-72 h-72 bg-green-300/30 rounded-full blur-3xl"></div>
      <div className="absolute bottom-10 right-10 w-80 h-80 bg-emerald-400/30 rounded-full blur-3xl"></div>
      <Link
  to="/"
  className="absolute top-6 left-6 bg-white/80 backdrop-blur-xl px-4 py-2 rounded-xl shadow-md text-gray-700 hover:text-green-700 transition"
>
  ← Back to Home
</Link>

      {/* Card */}
      <motion.form
        initial={{ opacity: 0, y: 35, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6 }}
        onSubmit={handleSubmit}
        className="relative z-10 w-full max-w-md bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/40"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <motion.div
            whileHover={{ rotate: 5, scale: 1.05 }}
            className="inline-block bg-gradient-to-r from-green-600 to-emerald-500 text-white px-4 py-3 rounded-2xl text-2xl shadow-md"
          >
            🌱
          </motion.div>

          <h2 className="text-3xl font-bold text-gray-900 mt-4">
            Create Account
          </h2>

          <p className="text-gray-500 mt-2">
            Join AgroIntel and farm smarter
          </p>
        </div>

        {/* Name */}
        <div className="mb-4">
          <label className="text-sm font-medium text-gray-600">
            Full Name
          </label>

          <input
            type="text"
            name="name"
            placeholder="Enter full name"
            value={formData.name}
            onChange={handleChange}
            required
            className="w-full mt-2 p-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-green-400"
          />
        </div>

        {/* Email */}
        <div className="mb-4">
          <label className="text-sm font-medium text-gray-600">
            Email Address
          </label>

          <input
            type="email"
            name="email"
            placeholder="Enter email"
            value={formData.email}
            onChange={handleChange}
            required
            className="w-full mt-2 p-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-green-400"
          />
        </div>

        {/* Password */}
        <div className="mb-4">
          <label className="text-sm font-medium text-gray-600">
            Password
          </label>

          <div className="relative mt-2">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Create password"
              value={formData.password}
              onChange={handleChange}
              required
              className="w-full p-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-green-400 pr-14"
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-3 text-sm text-gray-500 hover:text-green-600"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
        </div>

        {/* Role */}
        <div className="mb-4">
          <label className="text-sm font-medium text-gray-600">
            Register As
          </label>

          <select
            name="role"
            value={formData.role}
            onChange={handleChange}
            className="w-full mt-2 p-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-green-400"
          >
            <option value="farmer">Farmer</option>
            <option value="expert">Expert</option>
          </select>
        </div>

        {/* Expert Specialization */}
        {formData.role === "expert" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mb-4"
          >
            <label className="text-sm font-medium text-gray-600">
              Specialization
            </label>

            <select
              name="specialization"
              value={formData.specialization}
              onChange={handleChange}
              required
              className="w-full mt-2 p-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-green-400"
            >
              <option value="">
                Select Specialization
              </option>

              {specializations.map((item, i) => (
                <option key={i} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </motion.div>
        )}

        {/* Submit */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="submit"
          disabled={loading}
          className="w-full bg-gradient-to-r from-green-600 to-emerald-500 text-white py-3 rounded-xl font-semibold shadow-lg disabled:opacity-70"
        >
          {loading ? "Creating Account..." : "Register"}
        </motion.button>

        {/* Message */}
        {message && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className={`mt-4 text-center text-sm font-medium ${
              message.includes("successful")
                ? "text-green-600"
                : "text-red-600"
            }`}
          >
            {message}
          </motion.p>
        )}

        {/* Divider */}
        <div className="flex items-center gap-3 my-6">
          <div className="h-px bg-gray-200 flex-1"></div>
          <span className="text-sm text-gray-400">OR</span>
          <div className="h-px bg-gray-200 flex-1"></div>
        </div>

        {/* Login Link */}
        <p className="text-center text-sm text-gray-500">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-green-600 font-semibold hover:text-green-700"
          >
            Login
          </Link>
        </p>
      </motion.form>
    </div>
  );
};

export default Register;