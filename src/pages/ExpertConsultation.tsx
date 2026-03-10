import { useState } from "react";
import { mockExperts } from "@/lib/mock-data";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Send, Upload, Star, CalendarDays, Video } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export default function ExpertConsultation() {
  const [query, setQuery] = useState("");
  const [bookDate, setBookDate] = useState("");
  const [bookTime, setBookTime] = useState("");
  const [selectedExpert, setSelectedExpert] = useState<string | null>(null);

  const handleAsk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    toast.success("Your question has been sent to our experts!");
    setQuery("");
  };

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Appointment booked successfully! Check your email for the meeting link.");
    setBookDate("");
    setBookTime("");
    setSelectedExpert(null);
  };

  return (
    <div className="p-6 max-w-5xl mx-auto animate-fade-in">
      <h1 className="text-2xl font-display font-bold text-foreground mb-6">Expert Consultation</h1>

      <Tabs defaultValue="ask" className="space-y-6">
        <TabsList className="bg-secondary">
          <TabsTrigger value="ask">Ask Expert</TabsTrigger>
          <TabsTrigger value="book">Book Appointment</TabsTrigger>
        </TabsList>

        <TabsContent value="ask">
          <Card className="shadow-card">
            <CardContent className="p-6">
              <form onSubmit={handleAsk} className="space-y-4">
                <div className="space-y-2">
                  <Label>Your Question</Label>
                  <Textarea value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Describe your crop issue in detail..." rows={4} />
                </div>
                <div className="flex gap-2">
                  <Button type="button" variant="outline">
                    <Upload className="mr-2 h-4 w-4" /> Attach Image
                  </Button>
                  <Button type="submit" className="gradient-primary text-primary-foreground">
                    <Send className="mr-2 h-4 w-4" /> Send to Expert
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="book">
          <div className="grid md:grid-cols-2 gap-4">
            {mockExperts.map((expert) => (
              <Card key={expert.id} className="shadow-card border-border hover:shadow-elevated transition-shadow">
                <CardContent className="p-5">
                  <div className="flex items-start gap-4">
                    <div className="h-12 w-12 rounded-full gradient-primary flex items-center justify-center text-primary-foreground font-display font-bold text-sm">
                      {expert.avatar}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-display font-semibold text-foreground">{expert.name}</h3>
                      <p className="text-sm text-primary">{expert.specialization}</p>
                      <p className="text-xs text-muted-foreground">{expert.qualification}</p>
                      <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                        <span>{expert.experience} yrs exp</span>
                        <span className="flex items-center gap-1">
                          <Star className="h-3 w-3 text-warning fill-warning" /> {expert.rating}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">📅 {expert.availability}</p>
                    </div>
                  </div>

                  <Dialog>
                    <DialogTrigger asChild>
                      <Button className="w-full mt-4 gradient-primary text-primary-foreground" size="sm" onClick={() => setSelectedExpert(expert.id)}>
                        <CalendarDays className="mr-2 h-4 w-4" /> Book Consultation
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle className="font-display">Book with {expert.name}</DialogTitle>
                      </DialogHeader>
                      <form onSubmit={handleBook} className="space-y-4">
                        <div className="space-y-2">
                          <Label>Date</Label>
                          <Input type="date" value={bookDate} onChange={(e) => setBookDate(e.target.value)} required />
                        </div>
                        <div className="space-y-2">
                          <Label>Time Slot</Label>
                          <div className="grid grid-cols-3 gap-2">
                            {["9:00 AM", "10:00 AM", "11:00 AM", "2:00 PM", "3:00 PM", "4:00 PM"].map((t) => (
                              <Button key={t} type="button" variant={bookTime === t ? "default" : "outline"} size="sm" className={bookTime === t ? "gradient-primary text-primary-foreground" : ""} onClick={() => setBookTime(t)}>
                                {t}
                              </Button>
                            ))}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground bg-secondary rounded-lg p-3">
                          <Video className="h-4 w-4 text-info" />
                          <span>A Google Meet link will be generated automatically</span>
                        </div>
                        <Button type="submit" className="w-full gradient-primary text-primary-foreground" disabled={!bookDate || !bookTime}>
                          Confirm Booking
                        </Button>
                      </form>
                    </DialogContent>
                  </Dialog>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
