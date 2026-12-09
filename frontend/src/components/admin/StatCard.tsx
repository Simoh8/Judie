import { LucideIcon } from "lucide-react";

interface StatCardProps {
  icon: LucideIcon;
  iconColor: string;
  iconBgColor: string;
  label: string;
  value: number | string;
  badgeText?: string;
  badgeColor?: string;
}

export default function StatCard({
  icon: Icon,
  iconColor,
  iconBgColor,
  label,
  value,
  badgeText,
  badgeColor = "blue",
}: StatCardProps) {
  const badgeColors: Record<string, string> = {
    blue: "bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300",
    green: "bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-300",
    orange: "bg-orange-100 dark:bg-orange-900 text-orange-600 dark:text-orange-300",
    purple: "bg-purple-100 dark:bg-purple-900 text-purple-600 dark:text-purple-300",
  };

  return (
    <div className="bg-white dark:bg-ios-gray-800 rounded-2xl p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 ${iconBgColor} rounded-xl`}>
          <Icon className={iconColor} size={24} />
        </div>
        {badgeText && (
          <span className={`text-xs font-medium ${badgeColors[badgeColor]} px-2 py-1 rounded-full`}>
            {badgeText}
          </span>
        )}
      </div>
      <div className="text-3xl font-bold text-foreground mb-1">{value}</div>
      <div className="text-sm text-foreground/60">{label}</div>
    </div>
  );
}
