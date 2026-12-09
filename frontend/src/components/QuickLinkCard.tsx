"use client";

import { ChevronRight, LucideIcon } from "lucide-react";
import Link from "next/link";

interface QuickLinkCardProps {
  title: string;
  href: string;
  icon: LucideIcon;
  description?: string;
}

export default function QuickLinkCard({ title, href, icon: Icon, description }: QuickLinkCardProps) {
  return (
    <Link
      href={href}
      className="card-ios ios-shadow-lg p-6 flex items-center gap-4 hover:border-ios-blue transition-colors group"
    >
      <div className="w-12 h-12 rounded-lg bg-ios-blue/10 flex items-center justify-center flex-shrink-0 group-hover:bg-ios-blue/20 transition-colors">
        <Icon size={24} className="text-ios-blue" />
      </div>
      <div className="flex-1">
        <span className="font-medium text-foreground block">{title}</span>
        {description && (
          <span className="text-sm text-muted-foreground">{description}</span>
        )}
      </div>
      <ChevronRight size={20} className="text-foreground/40 group-hover:text-ios-blue transition-colors" />
    </Link>
  );
}
