// ============================================================================
// FILE: src/features/dashboard/components/KPICard.tsx
// ============================================================================
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowUpRight, ArrowDownRight, Users, HeartPulse, TrendingUp, Activity, Heart, Skull } from "lucide-react";
import { cn } from "@/utils/cn";
import { formatNumber } from "@/utils/formatters";

interface KPICardProps {
  kpi: {
    label: string;
    value: number | string;
    format: "number" | "percentage" | "string";
    color: string;
    trend?: number;
  };
}

// Map KPI labels to icons and colors
const getIconConfig = (label: string) => {
  const configs: Record<string, { icon: typeof Users; bgColor: string; iconColor: string }> = {
    "Total Confirmed": { icon: Users, bgColor: "bg-blue-500/10", iconColor: "text-blue-500" },
    "Total Deaths": { icon: Skull, bgColor: "bg-red-500/10", iconColor: "text-red-500" },
    "Total Recovered": { icon: Heart, bgColor: "bg-green-500/10", iconColor: "text-green-500" },
    "Active Cases": { icon: Activity, bgColor: "bg-orange-500/10", iconColor: "text-orange-500" },
    "CFR": { icon: TrendingUp, bgColor: "bg-purple-500/10", iconColor: "text-purple-500" },
    "Recovery Rate": { icon: HeartPulse, bgColor: "bg-teal-500/10", iconColor: "text-teal-500" },
  };

  return configs[label] || { icon: Activity, bgColor: "bg-primary/10", iconColor: "text-primary" };
};

export default function KPICard({ kpi }: KPICardProps) {
  const formatValue = () => {
    if (kpi.format === "number") {
      return formatNumber(kpi.value as number);
    }
    if (kpi.format === "percentage") {
      return kpi.value;
    }
    return kpi.value;
  };

  const trendColor =
    kpi.trend && kpi.trend > 0 ? "text-red-500" : "text-green-500";
  const TrendIcon = kpi.trend && kpi.trend > 0 ? ArrowUpRight : ArrowDownRight;

  const iconConfig = getIconConfig(kpi.label);
  const IconComponent = iconConfig.icon;

  return (
    <Card className="bg-card/30 backdrop-blur-md border-border/40">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {kpi.label}
        </CardTitle>
        {kpi.trend !== undefined && (
          <TrendIcon className={cn("h-4 w-4", trendColor)} />
        )}
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-4">
          <div className={cn("rounded-xl p-3", iconConfig.bgColor)}>
            <IconComponent className={cn("h-6 w-6", iconConfig.iconColor)} />
          </div>
          <div className="flex-1">
            <div className="text-2xl font-bold" style={{ color: kpi.color }}>
              {formatValue()}
            </div>
            {kpi.trend !== undefined && (
              <p className={cn("text-xs mt-1", trendColor)}>
                {kpi.trend > 0 ? "+" : ""}
                {kpi.trend.toFixed(2)}% from last week
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
