import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/lib/auth-context";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Register from "./pages/Register";
import FarmerLayout from "./components/FarmerLayout";
import FarmerDashboard from "./pages/FarmerDashboard";
import AIDiagnosis from "./pages/AIDiagnosis";
import ExpertConsultation from "./pages/ExpertConsultation";
import FarmerHistory from "./pages/FarmerHistory";
import ExpertLayout from "./components/ExpertLayout";
import ExpertDashboard from "./pages/ExpertDashboard";
import ExpertQueries from "./pages/ExpertQueries";
import ExpertAppointments from "./pages/ExpertAppointments";
import ExpertAvailability from "./pages/ExpertAvailability";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function ProtectedRoute({ children, role }: { children: React.ReactNode; role?: string }) {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (role && user?.role !== role) return <Navigate to="/" replace />;
  return <>{children}</>;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route path="/dashboard" element={<ProtectedRoute role="farmer"><FarmerLayout /></ProtectedRoute>}>
              <Route index element={<FarmerDashboard />} />
              <Route path="diagnosis" element={<AIDiagnosis />} />
              <Route path="consult" element={<ExpertConsultation />} />
              <Route path="history" element={<FarmerHistory />} />
            </Route>

            <Route path="/expert" element={<ProtectedRoute role="expert"><ExpertLayout /></ProtectedRoute>}>
              <Route index element={<ExpertDashboard />} />
              <Route path="queries" element={<ExpertQueries />} />
              <Route path="appointments" element={<ExpertAppointments />} />
              <Route path="availability" element={<ExpertAvailability />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
