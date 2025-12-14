// ============================================================================
// FILE: src/components/layout/Sidebar.tsx
// ============================================================================
import { NavLink } from "react-router-dom";
import { cn } from "@/utils/cn";
import {
  LayoutDashboard,
  LineChart,
  Table,
  Globe,
  FileText,
  Activity,
  Brain,
} from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

const navigationItems = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Analytics",
    href: "/analytics",
    icon: LineChart,
  },
  {
    title: "Advanced Analytics",
    href: "/advanced-analytics",
    icon: Brain,
  },
  {
    title: "Advanced Insights",
    href: "/advanced-insights",
    icon: Activity,
  },
  {
    title: "Data Tables",
    href: "/data-tables",
    icon: Table,
  },
  {
    title: "Countries",
    href: "/countries",
    icon: Globe,
  },
  {
    title: "Reports",
    href: "/reports",
    icon: FileText,
  },
];

interface SidebarProps {
  className?: string;
}

export default function Sidebar({ className }: SidebarProps) {
  return (
    <div className={cn("w-64 border-r border-border/40 bg-background/30 backdrop-blur-xl flex flex-col", className)}>
      <div className="border-b border-border/40 bg-background/20 backdrop-blur-md">
        <div className="h-16 px-6 flex items-center">
          <div className="flex items-center space-x-2">
            <Activity className="h-6 w-6 text-primary" />
            <h2 className="text-lg font-bold tracking-tight">
              COVID-19 Tracker
            </h2>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <ScrollArea className="flex-1 px-3 py-4">
        <div className="space-y-1">
          {navigationItems.map((item) => (
            <NavLink
              key={item.href}
              to={item.href}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all hover:bg-accent",
                  isActive
                    ? "bg-accent text-accent-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )
              }
            >
              <item.icon className="h-4 w-4" />
              {item.title}
            </NavLink>
          ))}
        </div>
      </ScrollArea>

      <Separator />

      {/* Footer Section */}
      <div className="px-6 py-2 shrink-0">
        <p className="text-xs text-muted-foreground">
          Real-time COVID-19 statistics and analytics
        </p>
      </div>
    </div>
  );
}