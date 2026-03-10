import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth, type FarmerProfile, type ExpertProfile } from "@/lib/auth-context";
import { Leaf, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { toast } from "sonner";

export default function Register() {
  const [role, setRole] = useState<"farmer" | "expert">("farmer");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [primaryCrop, setPrimaryCrop] = useState("");
  const [qualification, setQualification] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [experience, setExperience] = useState("");
  const [availability, setAvailability] = useState("");

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let profile: FarmerProfile | ExpertProfile;
    if (role === "farmer") {
      profile = { role: "farmer", name, phone, location, primaryCrop: "" };
    } else {
      profile = { role: "expert", name, qualification, specialization, yearsExperience: parseInt(experience) || 0, availability: "" };
    }

    if (register(profile, email, password)) {
      toast.success("Account created successfully!");
      navigate(role === "expert" ? "/expert" : "/dashboard");
    } else {
      toast.error("Email already registered.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md animate-fade-in">
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="h-10 w-10 rounded-lg gradient-primary flex items-center justify-center">
            <Leaf className="h-6 w-6 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-display font-bold text-foreground">AgroIntel</h1>
        </div>

        <Card className="shadow-elevated border-border">
          <CardHeader className="text-center pb-2">
            <h2 className="text-xl font-display font-semibold text-foreground">Create Account</h2>
            <p className="text-sm text-muted-foreground">Choose your role to get started</p>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2 mb-6">
              <Button type="button" variant={role === "farmer" ? "default" : "outline"} className={`flex-1 ${role === "farmer" ? "gradient-primary text-primary-foreground" : ""}`} onClick={() => setRole("farmer")}>
                🌾 Farmer
              </Button>
              <Button type="button" variant={role === "expert" ? "default" : "outline"} className={`flex-1 ${role === "expert" ? "gradient-primary text-primary-foreground" : ""}`} onClick={() => setRole("expert")}>
                🎓 Expert
              </Button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2 space-y-1.5">
                  <Label>Full Name</Label>
                  <Input value={name} onChange={e => setName(e.target.value)} placeholder="Your name" required />
                </div>
                <div className="col-span-2 space-y-1.5">
                  <Label>Email</Label>
                  <Input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required />
                </div>
                <div className="col-span-2 space-y-1.5">
                  <Label>Password</Label>
                  <Input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required />
                </div>
              </div>

              {role === "farmer" ? (
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label>Phone</Label>
                    <Input value={phone} onChange={e => setPhone(e.target.value)} placeholder="+91 98765..." required />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Location</Label>
                    <Input value={location} onChange={e => setLocation(e.target.value)} placeholder="City, State" required />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label>Qualification</Label>
                    <Input value={qualification} onChange={e => setQualification(e.target.value)} placeholder="Ph.D., M.Sc..." required />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Specialization</Label>
                    <Input value={specialization} onChange={e => setSpecialization(e.target.value)} placeholder="Plant Pathology..." required />
                  </div>
                  <div className="col-span-2 space-y-1.5">
                    <Label>Years of Experience</Label>
                    <Input type="number" value={experience} onChange={e => setExperience(e.target.value)} placeholder="5" required />
                  </div>
                </div>
              )}

              <Button type="submit" className="w-full gradient-primary text-primary-foreground hover:opacity-90 transition-opacity mt-2">
                <UserPlus className="mr-2 h-4 w-4" /> Create Account
              </Button>
            </form>
            <p className="text-center text-sm text-muted-foreground mt-4">
              Already have an account?{" "}
              <Link to="/login" className="text-primary font-medium hover:underline">Sign in</Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
