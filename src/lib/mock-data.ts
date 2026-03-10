export const mockExperts = [
  {
    id: "e1",
    name: "Dr. Priya Sharma",
    specialization: "Plant Pathology",
    qualification: "Ph.D. in Agricultural Sciences",
    experience: 12,
    rating: 4.8,
    availability: "Mon-Fri, 9AM-5PM",
    avatar: "PS",
  },
  {
    id: "e2",
    name: "Dr. Rajesh Kumar",
    specialization: "Soil Science & Fertility",
    qualification: "M.Sc. in Agronomy",
    experience: 8,
    rating: 4.6,
    availability: "Tue-Sat, 10AM-6PM",
    avatar: "RK",
  },
  {
    id: "e3",
    name: "Dr. Anita Desai",
    specialization: "Crop Protection",
    qualification: "Ph.D. in Entomology",
    experience: 15,
    rating: 4.9,
    availability: "Mon-Thu, 8AM-4PM",
    avatar: "AD",
  },
  {
    id: "e4",
    name: "Dr. Vikram Singh",
    specialization: "Horticulture",
    qualification: "M.Sc. in Horticulture",
    experience: 10,
    rating: 4.7,
    availability: "Wed-Sun, 9AM-3PM",
    avatar: "VS",
  },
];

export const mockHistory = [
  { id: "h1", date: "2026-03-08", crop: "Tomato", problem: "Yellow leaves", aiDiagnosis: "Nitrogen Deficiency", expertAdvice: "Apply urea at recommended dosage", outcome: "Resolved" },
  { id: "h2", date: "2026-03-05", crop: "Rice", problem: "Brown spots on leaves", aiDiagnosis: "Brown Spot Disease", expertAdvice: "Use Mancozeb fungicide", outcome: "In Progress" },
  { id: "h3", date: "2026-02-28", crop: "Wheat", problem: "Stunted growth", aiDiagnosis: "Phosphorus Deficiency", expertAdvice: "Pending", outcome: "Pending" },
  { id: "h4", date: "2026-02-20", crop: "Cotton", problem: "White powder on leaves", aiDiagnosis: "Powdery Mildew", expertAdvice: "Apply sulfur fungicide", outcome: "Resolved" },
];

export const mockFarmerQueries = [
  { id: "q1", farmerName: "Ramesh Patil", crop: "Tomato", symptoms: "Leaves are turning yellow from the bottom", date: "2026-03-08", status: "pending", image: null },
  { id: "q2", farmerName: "Sunita Devi", crop: "Rice", symptoms: "Brown circular spots appearing on leaves", date: "2026-03-07", status: "pending", image: null },
  { id: "q3", farmerName: "Arjun Reddy", crop: "Cotton", symptoms: "White powdery substance on leaf surface", date: "2026-03-06", status: "replied", reply: "Apply sulfur-based fungicide and ensure proper spacing between plants." },
];

export const mockAppointments = [
  { id: "a1", farmerName: "Mayuri Patel", date: "2026-03-10", time: "10:00 AM", topic: "Crop rotation planning", meetLink: "https://meet.google.com/abc-defg-hij" },
  { id: "a2", farmerName: "Kiran Rao", date: "2026-03-11", time: "2:00 PM", topic: "Soil testing results discussion", meetLink: "https://meet.google.com/xyz-uvwx-yz" },
];
