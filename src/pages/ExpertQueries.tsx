import { useState } from "react";
import { mockFarmerQueries } from "@/lib/mock-data";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send } from "lucide-react";
import { toast } from "sonner";

export default function ExpertQueries() {
  const [replies, setReplies] = useState<Record<string, string>>({});

  const handleReply = (id: string) => {
    if (!replies[id]?.trim()) return;
    toast.success("Reply sent to farmer!");
    setReplies((prev) => ({ ...prev, [id]: "" }));
  };

  return (
    <div className="p-6 max-w-5xl mx-auto animate-fade-in">
      <h1 className="text-2xl font-display font-bold text-foreground mb-6">Farmer Queries</h1>
      <div className="space-y-4">
        {mockFarmerQueries.map((q) => (
          <Card key={q.id} className="shadow-card">
            <CardContent className="p-5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-display font-semibold text-foreground">{q.farmerName}</h3>
                    <Badge variant="outline">{q.crop}</Badge>
                    {q.status === "pending" ? (
                      <Badge className="bg-warning/10 text-warning border-warning/20">Pending</Badge>
                    ) : (
                      <Badge className="bg-success/10 text-success border-success/20">Replied</Badge>
                    )}
                  </div>
                  <p className="text-sm text-foreground mt-1">{q.symptoms}</p>
                </div>
                <span className="text-xs text-muted-foreground">{q.date}</span>
              </div>

              {q.reply && <div className="bg-primary/5 rounded-lg p-3 text-sm text-primary mb-3">↳ {q.reply}</div>}

              {q.status === "pending" && (
                <div className="flex gap-2">
                  <Textarea value={replies[q.id] || ""} onChange={(e) => setReplies((prev) => ({ ...prev, [q.id]: e.target.value }))} placeholder="Write your advice..." rows={2} className="flex-1" />
                  <Button onClick={() => handleReply(q.id)} className="gradient-primary text-primary-foreground self-end" size="sm">
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
