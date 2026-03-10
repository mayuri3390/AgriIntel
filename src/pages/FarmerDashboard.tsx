import { useAuth } from "@/lib/auth-context";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bot, Users, Activity, CalendarDays, ArrowRight } from "lucide-react";

export default function FarmerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const farmerName = user?.name || "Farmer";

  const stats = [
    { label: "AI Diagnoses", value: "12", icon: Bot, color: "text-primary" },
    { label: "Expert Consults", value: "4", icon: Users, color: "text-info" },
    { label: "Crop Health", value: "Good", icon: Activity, color: "text-success" },
    { label: "Last Diagnosis", value: "Mar 8", icon: CalendarDays, color: "text-warning" },
  ];

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6 animate-fade-in">
      {/* Welcome Banner */}
      <div className="rounded-xl gradient-hero p-6 md:p-8">
        <h1 className="text-2xl md:text-3xl font-display font-bold text-primary-foreground mb-2">
          Welcome back, {farmerName} 👋
        </h1>
        <p className="text-primary-foreground/70 text-sm md:text-base max-w-lg">
          Monitor your crop health, get AI-powered diagnoses, and connect with agriculture experts.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="shadow-card border-border hover:shadow-elevated transition-shadow">
            <CardContent className="p-4 flex items-start gap-3">
              <div className={`p-2 rounded-lg bg-secondary ${stat.color}`}>
                <stat.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-display font-bold text-foreground">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-display font-semibold text-foreground mb-3">Quick Actions</h2>
        <div className="grid md:grid-cols-2 gap-4">
          <Card className="shadow-card border-border hover:shadow-elevated transition-all cursor-pointer group" onClick={() => navigate("/dashboard/diagnosis")}>
            <CardContent className="p-5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-xl gradient-primary flex items-center justify-center">
                  <Bot className="h-6 w-6 text-primary-foreground" />
                </div>
                <div>
                  <h3 className="font-display font-semibold text-foreground">Start AI Diagnosis</h3>
                  <p className="text-sm text-muted-foreground">Describe symptoms and get instant analysis</p>
                </div>
              </div>
              <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
            </CardContent>
          </Card>

          <Card className="shadow-card border-border hover:shadow-elevated transition-all cursor-pointer group" onClick={() => navigate("/dashboard/consult")}>
            <CardContent className="p-5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-xl bg-info flex items-center justify-center">
                  <Users className="h-6 w-6 text-info-foreground" />
                </div>
                <div>
                  <h3 className="font-display font-semibold text-foreground">Consult Expert</h3>
                  <p className="text-sm text-muted-foreground">Connect with agriculture specialists</p>
                </div>
              </div>
              <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-info transition-colors" />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
