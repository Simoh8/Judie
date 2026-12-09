interface ProgressBarProps {
  label: string;
  value: number;
  total: number;
  color: string;
}

export default function ProgressBar({ label, value, total, color }: ProgressBarProps) {
  const percentage = total > 0 ? (value / total) * 100 : 0;

  const colorClasses: Record<string, string> = {
    blue: "bg-blue-600",
    green: "bg-green-600",
    gray: "bg-gray-600",
    purple: "bg-purple-600",
    orange: "bg-orange-600",
  };

  return (
    <div>
      <div className="flex justify-between text-sm mb-2">
        <span className="text-foreground/60">{label}</span>
        <span className="font-medium text-foreground">{value}</span>
      </div>
      <div className="w-full bg-ios-gray-200 dark:bg-ios-gray-700 rounded-full h-2">
        <div
          className={`${colorClasses[color]} h-2 rounded-full transition-all duration-300`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
