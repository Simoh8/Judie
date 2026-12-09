import { LucideIcon } from "lucide-react";

interface HealthMetricProps {
  icon: LucideIcon;
  iconColor: string;
  title: string;
  description: string;
  status: string;
  statusColor: string;
}

export default function HealthMetric({
  icon: Icon,
  iconColor,
  title,
  description,
  status,
  statusColor,
}: HealthMetricProps) {
  return (
    <div className="flex items-center justify-between p-4 bg-ios-gray-50 dark:bg-ios-gray-700 rounded-xl">
      <div className="flex items-center gap-3">
        <Icon className={iconColor} size={20} />
        <div>
          <div className="font-medium text-foreground">{title}</div>
          <div className="text-sm text-foreground/60">{description}</div>
        </div>
      </div>
      <span className={`${statusColor} font-semibold`}>{status}</span>
    </div>
  );
}
