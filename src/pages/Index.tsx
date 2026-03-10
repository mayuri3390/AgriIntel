import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Leaf, Bot, Users, TrendingUp, ArrowRight } from "lucide-react";

export default function Index() {
  const navigate = useNavigate();

  const features = [
    { icon: Bot, title: "AI Crop Diagnosis", desc: "Instant symptom analysis powered by our agronomy knowledge base" },
    { icon: Users, title: "Expert Consultation", desc: "Connect with certified agriculture specialists for personalized advice" },
    { icon: TrendingUp, title: "Yield Optimization", desc: "Data-driven recommendations to maximize your crop output" },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 max-w-6xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-lg gradient-primary flex items-center justify-center">
            <Leaf className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="font-display font-bold text-xl text-foreground">AgroIntel</span>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={() => navigate("/login")}>Sign In</Button>
          <Button className="gradient-primary text-primary-foreground" onClick={() => navigate("/register")}>Get Started</Button>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-16 pb-20 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary text-primary text-sm font-medium mb-6">
          <Leaf className="h-4 w-4" /> Smart Agronomy Decision Platform
        </div>
        <h1 className="text-4xl md:text-6xl font-display font-extrabold text-foreground leading-tight mb-4 max-w-3xl mx-auto">
          AI-Powered Crop Intelligence for Modern Farmers
        </h1>
        <p className="text-lg text-muted-foreground max-w-xl mx-auto mb-8">
          Diagnose crop problems instantly, connect with agriculture experts, and optimize your yield with data-driven insights.
        </p>
        <div className="flex gap-3 justify-center">
          <Button size="lg" className="gradient-primary text-primary-foreground" onClick={() => navigate("/register")}>
            Start Free <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
          <Button size="lg" variant="outline" onClick={() => navigate("/login")}>
            Sign In
          </Button>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-5xl mx-auto px-6 pb-20">
        <div className="grid md:grid-cols-3 gap-6">
          {features.map((f) => (
            <div key={f.title} className="bg-card rounded-xl p-6 shadow-card border border-border hover:shadow-elevated transition-shadow">
              <div className="h-11 w-11 rounded-xl gradient-primary flex items-center justify-center mb-4">
                <f.icon className="h-5 w-5 text-primary-foreground" />
              </div>
              <h3 className="font-display font-semibold text-foreground text-lg mb-2">{f.title}</h3>
              <p className="text-sm text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-6 text-center text-sm text-muted-foreground">
        © 2026 AgroIntel. Smart Agronomy Decision Platform.
      </footer>
    </div>
  );
}
