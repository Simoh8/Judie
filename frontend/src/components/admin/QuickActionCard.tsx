import { LucideIcon, ArrowRight } from "lucide-react";

interface QuickActionCardProps {
  icon: LucideIcon;
  iconColor: string;
  iconBgColor: string;
  title: string;
  description: string;
  href: string;
}

export default function QuickActionCard({
  icon: Icon,
  iconColor,
  iconBgColor,
  title,
  description,
  href,
}: QuickActionCardProps) {
  return (
    <a
      href={href}
      className="flex items-center justify-between p-4 bg-ios-gray-50 dark:bg-ios-gray-700 rounded-xl hover:bg-ios-gray-100 dark:hover:bg-ios-gray-600 transition-colors"
    >
      <div className="flex items-center gap-3">
        <div className={`p-2 ${iconBgColor} rounded-lg`}>
          <Icon className={iconColor} size={20} />
        </div>
        <div>
          <div className="font-medium text-foreground">{title}</div>
          <div className="text-sm text-foreground/60">{description}</div>
        </div>
      </div>
      <ArrowRight className="text-foreground/40" size={20} />
    </a>
  );
}
