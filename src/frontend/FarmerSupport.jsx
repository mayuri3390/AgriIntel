import React, { useEffect, useState } from "react";

const FarmerSupport = () => {
  const user = JSON.parse(localStorage.getItem("user"));

  const [crop, setCrop] = useState("");
  const [query, setQuery] = useState("");
  const [myQueries, setMyQueries] = useState([]);
  const [message, setMessage] = useState("");
  const [experts, setExperts] = useState([]);
  const [selectedExpert, setSelectedExpert] = useState("");

  // Fetch farmer's own submitted queries
  const fetchMyQueries = async () => {
    try {
      const response = await fetch(`http://127.0.0.1:5000/my-queries/${user?.id}`);
      const data = await response.json();
      setMyQueries(data);
    } catch (error) {
      console.error("Error fetching my queries:", error);
    }
  };

  const fetchExperts = async () => {
  try {
    const res = await fetch("http://127.0.0.1:5000/experts");
    const data = await res.json();
    setExperts(data);
  } catch (err) {
    console.error("Error fetching experts:", err);
  }
};

  useEffect(() => {
    if (user?.id) {
      fetchExperts();
      fetchMyQueries();
    }
  }, []);

  // Submit new query
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!crop || !query || !selectedExpert) {
      alert("Please fill all fields and select an expert");
      return;
    }

    try {
      const response = await fetch("http://127.0.0.1:5000/submit-query", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          user_id: user?.id,
          farmer_name: user?.name,
          crop,
          query,
          expert_id: selectedExpert
        })
      });

      const data = await response.json();

      if (response.ok) {
        setMessage("Query submitted successfully!");
        setCrop("");
        setQuery("");
        setSelectedExpert("");
        fetchMyQueries();
      } else {
        setMessage(data.error || "Failed to submit query");
      }
    } catch (error) {
      console.error("Error submitting query:", error);
      setMessage("Server error while submitting query");
    }
  };

  return (
    <div className="min-h-screen bg-green-50 p-6">
      <h1 className="text-3xl font-bold text-green-800 mb-6">
        🌾 Farmer Support / Expert Help
      </h1>

      {message && (
        <div className="mb-4 p-3 bg-green-100 text-green-800 rounded-lg shadow">
          {message}
        </div>
      )}

      {/* Submit Query Form */}
      <div className="bg-white p-6 rounded-2xl shadow-md border border-green-100 mb-8">
        <h2 className="text-2xl font-semibold text-green-700 mb-4">
          Ask Expert
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Enter crop name (e.g. Wheat)"
            className="w-full p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
            value={crop}
            onChange={(e) => setCrop(e.target.value)}
          />

          <textarea
            rows="4"
            placeholder="Describe your crop issue..."
            className="w-full p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          ></textarea>

          <select
            className="w-full p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 mb-3"
            value={selectedExpert}
            onChange={(e) => setSelectedExpert(e.target.value)}
         >
          <option value="">Select Expert</option>

          {experts.map((exp) => (
            <option key={exp.id} value={exp.id}>
            {exp.name} ({exp.email})
            </option>
         ))}
          </select>

          <button
            type="submit"
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl font-semibold"
          >
            Submit Query
          </button>
        </form>
      </div>

      {/* Previous Queries */}
      <div>
        <h2 className="text-2xl font-semibold text-green-700 mb-4">
          📋 My Submitted Queries
        </h2>

        {myQueries.length === 0 ? (
          <p className="text-gray-600">No queries submitted yet.</p>
        ) : (
          <div className="grid gap-6">
            {myQueries.map((item) => (
              <div
                key={item.id}
                className="bg-white p-6 rounded-2xl shadow-md border border-green-100"
              >
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-semibold text-green-700">
                    🌱 {item.crop}
                  </h3>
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

                <p className="mb-2">
                  <strong>❓ Query:</strong> {item.query}
                </p>

                <p className="mb-2 text-sm text-gray-500">
                  <strong>🕒 Date:</strong> {item.created_at}
                </p>

                {item.expert_reply ? (
                  <div className="bg-green-50 p-4 rounded-xl border border-green-200 mt-3">
                    <p className="font-semibold text-green-700 mb-1">
                      👨‍⚕️ Expert Reply:
                    </p>
                    <p>{item.expert_reply}</p>
                  </div>
                ) : (
                  <p className="text-yellow-700 mt-3 font-medium">
                    ⏳ Waiting for expert reply...
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default FarmerSupport;