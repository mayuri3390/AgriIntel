import { Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/auth-context";
import { NavLink } from "@/components/NavLink";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { LayoutDashboard, MessageSquare, CalendarDays, Clock, Leaf, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

const expertNav = [
  { title: "Dashboard", url: "/expert", icon: LayoutDashboard },
  { title: "Farmer Queries", url: "/expert/queries", icon: MessageSquare },
  { title: "Appointments", url: "/expert/appointments", icon: CalendarDays },
  { title: "Availability", url: "/expert/availability", icon: Clock },
];

function ExpertSidebarContent() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <Sidebar collapsible="icon" className="border-r-0">
      <div className="p-4 flex items-center gap-2">
        <div className="h-8 w-8 rounded-lg gradient-primary flex items-center justify-center shrink-0">
          <Leaf className="h-5 w-5 text-primary-foreground" />
        </div>
        {!collapsed && <span className="font-display font-bold text-sidebar-foreground text-lg">AgroIntel</span>}
      </div>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-sidebar-foreground/50">Expert Panel</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {expertNav.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink to={item.url} end={item.url === "/expert"} className="hover:bg-sidebar-accent" activeClassName="bg-sidebar-accent text-sidebar-primary font-medium">
                      <item.icon className="mr-2 h-4 w-4" />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <div className="mt-auto p-4">
        {!collapsed && user && (
          <div className="mb-3 px-2">
            <p className="text-sm font-medium text-sidebar-foreground">{user.name}</p>
            <p className="text-xs text-sidebar-foreground/50 capitalize">{user.role}</p>
          </div>
        )}
        <Button variant="ghost" size={collapsed ? "icon" : "default"} className="w-full text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent" onClick={() => { logout(); navigate("/login"); }}>
          <LogOut className="h-4 w-4" />
          {!collapsed && <span className="ml-2">Sign Out</span>}
        </Button>
      </div>
    </Sidebar>
  );
}

export default function ExpertLayout() {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <ExpertSidebarContent />
        <div className="flex-1 flex flex-col">
          <header className="h-14 flex items-center border-b border-border px-4 bg-card">
            <SidebarTrigger className="mr-4" />
            <h2 className="text-sm font-medium text-muted-foreground">Expert Panel – AgroIntel</h2>
          </header>
          <main className="flex-1 overflow-auto">
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
