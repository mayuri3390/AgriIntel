import { useState } from "react";
import { mockHistory } from "@/lib/mock-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search } from "lucide-react";

export default function FarmerHistory() {
  const [search, setSearch] = useState("");

  const filtered = mockHistory.filter(
    (h) =>
      h.crop.toLowerCase().includes(search.toLowerCase()) ||
      h.problem.toLowerCase().includes(search.toLowerCase()) ||
      h.aiDiagnosis.toLowerCase().includes(search.toLowerCase())
  );

  const getOutcomeBadge = (outcome: string) => {
    if (outcome === "Resolved") return <Badge className="bg-success/10 text-success border-success/20">Resolved</Badge>;
    if (outcome === "In Progress") return <Badge className="bg-warning/10 text-warning border-warning/20">In Progress</Badge>;
    return <Badge className="bg-muted text-muted-foreground">Pending</Badge>;
  };

  return (
    <div className="p-6 max-w-6xl mx-auto animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-display font-bold text-foreground">Diagnosis History</h1>
        <div className="relative w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search history..." className="pl-9" />
        </div>
      </div>

      <Card className="shadow-card">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="text-left p-3 font-medium text-muted-foreground">Date</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Crop</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Problem</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">AI Diagnosis</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Expert Advice</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Outcome</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((row) => (
                  <tr key={row.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-3 text-foreground">{row.date}</td>
                    <td className="p-3 text-foreground font-medium">{row.crop}</td>
                    <td className="p-3 text-foreground">{row.problem}</td>
                    <td className="p-3 text-primary font-medium">{row.aiDiagnosis}</td>
                    <td className="p-3 text-foreground">{row.expertAdvice}</td>
                    <td className="p-3">{getOutcomeBadge(row.outcome)}</td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-muted-foreground">No records found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
