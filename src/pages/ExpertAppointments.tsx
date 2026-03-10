import { mockAppointments } from "@/lib/mock-data";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Video, CalendarDays, Clock } from "lucide-react";

export default function ExpertAppointments() {
  return (
    <div className="p-6 max-w-5xl mx-auto animate-fade-in">
      <h1 className="text-2xl font-display font-bold text-foreground mb-6">Upcoming Appointments</h1>
      <div className="space-y-4">
        {mockAppointments.map((apt) => (
          <Card key={apt.id} className="shadow-card hover:shadow-elevated transition-shadow">
            <CardContent className="p-5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-xl bg-info/10 flex items-center justify-center">
                  <CalendarDays className="h-6 w-6 text-info" />
                </div>
                <div>
                  <h3 className="font-display font-semibold text-foreground">{apt.farmerName}</h3>
                  <p className="text-sm text-muted-foreground">{apt.topic}</p>
                  <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><CalendarDays className="h-3 w-3" /> {apt.date}</span>
                    <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {apt.time}</span>
                  </div>
                </div>
              </div>
              <Button variant="outline" size="sm" asChild>
                <a href={apt.meetLink} target="_blank" rel="noopener noreferrer">
                  <Video className="mr-2 h-4 w-4 text-info" /> Join Meet
                </a>
              </Button>
            </CardContent>
          </Card>
        ))}
        {mockAppointments.length === 0 && (
          <p className="text-center text-muted-foreground py-8">No upcoming appointments</p>
        )}
      </div>
    </div>
  );
}
