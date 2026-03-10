import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const timeSlots = ["9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM"];

export default function ExpertAvailability() {
  const [activeDays, setActiveDays] = useState<Record<string, boolean>>({
    Monday: true, Tuesday: true, Wednesday: true, Thursday: true, Friday: true, Saturday: false, Sunday: false,
  });
  const [activeSlots, setActiveSlots] = useState<Record<string, boolean>>({
    "9:00 AM": true, "10:00 AM": true, "11:00 AM": true, "12:00 PM": false, "2:00 PM": true, "3:00 PM": true, "4:00 PM": false, "5:00 PM": false,
  });

  const handleSave = () => toast.success("Availability updated!");

  return (
    <div className="p-6 max-w-3xl mx-auto animate-fade-in">
      <h1 className="text-2xl font-display font-bold text-foreground mb-6">Availability Settings</h1>

      <Card className="shadow-card mb-6">
        <CardContent className="p-5">
          <h2 className="font-display font-semibold text-foreground mb-4">Available Days</h2>
          <div className="space-y-3">
            {days.map((day) => (
              <div key={day} className="flex items-center justify-between">
                <Label className="text-foreground">{day}</Label>
                <Switch checked={activeDays[day]} onCheckedChange={(checked) => setActiveDays((prev) => ({ ...prev, [day]: checked }))} />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-card mb-6">
        <CardContent className="p-5">
          <h2 className="font-display font-semibold text-foreground mb-4">Time Slots</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {timeSlots.map((slot) => (
              <Button key={slot} variant={activeSlots[slot] ? "default" : "outline"} className={activeSlots[slot] ? "gradient-primary text-primary-foreground" : ""} size="sm" onClick={() => setActiveSlots((prev) => ({ ...prev, [slot]: !prev[slot] }))}>
                {slot}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Button onClick={handleSave} className="gradient-primary text-primary-foreground">Save Availability</Button>
    </div>
  );
}
