import { useAuth } from "@/lib/auth-context";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, Calendar, Clock, GraduationCap } from "lucide-react";
import { mockFarmerQueries, mockAppointments } from "@/lib/mock-data";

export default function ExpertDashboard() {
  const { user } = useAuth();

  const totalQueries = mockFarmerQueries.length;
  const pendingQueries = mockFarmerQueries.filter(q => q.status === "pending").length;
  const upcomingAppointments = mockAppointments.length;

  return (
    <div className="p-6 max-w-5xl mx-auto animate-fade-in space-y-6">
      {/* Header Banner */}
      <div className="bg-[#1e3a29] rounded-xl p-8 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10">
          <h1 className="text-3xl font-display font-bold flex items-center gap-2 mb-2">
            Expert Dashboard 🎓
          </h1>
          <p className="text-gray-200">
            Welcome, {user?.name || "Expert"}. You have {pendingQueries} pending queries and {upcomingAppointments} upcoming appointments.
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="shadow-sm border-border">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="bg-primary/10 p-4 rounded-xl text-primary">
              <MessageSquare className="h-6 w-6" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{totalQueries}</p>
              <p className="text-sm font-medium text-muted-foreground">Total Queries</p>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-border">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="bg-info/10 p-4 rounded-xl text-info">
              <Calendar className="h-6 w-6" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{upcomingAppointments}</p>
              <p className="text-sm font-medium text-muted-foreground">Appointments</p>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-border">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="bg-warning/10 p-4 rounded-xl text-warning">
              <Clock className="h-6 w-6" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{pendingQueries}</p>
              <p className="text-sm font-medium text-muted-foreground">Pending</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Queries List */}
      <div className="space-y-4">
        <h2 className="text-xl font-display font-bold text-foreground">Recent Farmer Queries</h2>

        <div className="space-y-4">
          {mockFarmerQueries.map((query) => (
            <Card key={query.id} className="shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-3">
                    <h3 className="font-semibold text-lg text-foreground">{query.farmerName}</h3>
                    <Badge variant="outline" className="bg-secondary">{query.crop}</Badge>
                    <Badge
                      variant="outline"
                      className={
                        query.status === 'pending'
                          ? 'text-warning border-warning/30 bg-warning/10'
                          : 'text-primary border-primary/30 bg-primary/10'
                      }
                    >
                      {query.status.charAt(0).toUpperCase() + query.status.slice(1)}
                    </Badge>
                  </div>
                  <span className="text-xs text-muted-foreground">{query.date}</span>
                </div>
                <p className="text-sm text-muted-foreground mb-3">{query.symptoms}</p>

                {query.reply && (
                  <div className="bg-primary/5 p-3 rounded-lg text-sm text-primary border border-primary/10 flex items-start gap-2">
                    <span className="text-primary mt-0.5">↳</span> {query.reply}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
