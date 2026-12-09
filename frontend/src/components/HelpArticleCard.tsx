"use client";

import { ChevronRight } from "lucide-react";

interface HelpArticleCardProps {
  title: string;
  content: string;
  category: string;
  onReadMore: () => void;
}

export default function HelpArticleCard({ title, content, category, onReadMore }: HelpArticleCardProps) {
  const categoryNames: Record<string, string> = {
    "getting-started": "Getting Started",
    "sessions": "Sessions",
    "account": "Account & Billing",
    "technical": "Technical Support",
    "settings": "Settings & Preferences",
    "downloads": "Downloads & Platforms",
  };

  const displayCategory = categoryNames[category] || category;

  return (
    <div className="card-ios ios-shadow-lg p-6 hover:scale-[1.02] transition-transform duration-300">
      <div className="mb-3">
        <span className="text-xs font-medium text-ios-blue uppercase tracking-wider">
          {displayCategory}
        </span>
      </div>
      <h3 className="text-lg font-semibold text-foreground mb-2">
        {title}
      </h3>
      <p className="text-foreground/60 mb-4 line-clamp-3">{content}</p>
      <button
        onClick={onReadMore}
        className="text-ios-blue hover:underline flex items-center gap-1 text-sm font-medium"
      >
        Read more <ChevronRight size={14} />
      </button>
    </div>
  );
}
