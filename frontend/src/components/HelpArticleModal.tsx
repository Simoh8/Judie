"use client";

import { X, ChevronRight, Clock, User } from "lucide-react";

interface HelpArticle {
  title: string;
  content: string;
  category: string;
  steps?: string[];
  tips?: string[];
  relatedLinks?: { title: string; href: string }[];
}

interface HelpArticleModalProps {
  isOpen: boolean;
  onClose: () => void;
  article: HelpArticle | null;
}

export default function HelpArticleModal({ isOpen, onClose, article }: HelpArticleModalProps) {
  if (!isOpen || !article) return null;

  const categoryNames: Record<string, string> = {
    "getting-started": "Getting Started",
    "sessions": "Sessions",
    "account": "Account & Billing",
    "technical": "Technical Support",
    "settings": "Settings & Preferences",
    "downloads": "Downloads & Platforms",
  };

  const displayCategory = categoryNames[article.category] || article.category;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative bg-card rounded-3xl p-8 w-full max-w-3xl max-h-[90vh] overflow-y-auto animate-scale-in border border-border">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-secondary transition-colors"
        >
          <X size={20} className="text-foreground" />
        </button>

        <div className="mb-6">
          <span className="text-xs font-medium text-ios-blue uppercase tracking-wider">
            {displayCategory}
          </span>
          <h2 className="text-3xl font-bold text-foreground mt-2 mb-4">
            {article.title}
          </h2>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Clock size={16} />
              <span>5 min read</span>
            </div>
            <div className="flex items-center gap-1">
              <User size={16} />
              <span>Updated recently</span>
            </div>
          </div>
        </div>

        <div className="prose prose-lg max-w-none text-foreground/80 leading-relaxed">
          <p className="mb-6">{article.content}</p>

          {article.steps && article.steps.length > 0 && (
            <div className="mb-8">
              <h3 className="text-xl font-semibold text-foreground mb-4">Steps</h3>
              <ol className="list-decimal list-inside space-y-3">
                {article.steps.map((step, index) => (
                  <li key={index} className="text-foreground/80">{step}</li>
                ))}
              </ol>
            </div>
          )}

          {article.tips && article.tips.length > 0 && (
            <div className="mb-8">
              <h3 className="text-xl font-semibold text-foreground mb-4">Tips</h3>
              <ul className="list-disc list-inside space-y-2">
                {article.tips.map((tip, index) => (
                  <li key={index} className="text-foreground/80">{tip}</li>
                ))}
              </ul>
            </div>
          )}

          {article.relatedLinks && article.relatedLinks.length > 0 && (
            <div className="mt-8 pt-6 border-t border-border">
              <h3 className="text-xl font-semibold text-foreground mb-4">Related Articles</h3>
              <div className="space-y-3">
                {article.relatedLinks.map((link, index) => (
                  <a
                    key={index}
                    href={link.href}
                    className="flex items-center gap-2 text-ios-blue hover:underline"
                  >
                    <ChevronRight size={16} />
                    {link.title}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="mt-8 pt-6 border-t border-border flex items-center justify-between">
          <p className="text-sm text-muted-foreground">Was this helpful?</p>
          <div className="flex gap-2">
            <button className="px-4 py-2 rounded-lg bg-ios-green/10 text-ios-green hover:bg-ios-green/20 transition-colors text-sm font-medium">
              Yes
            </button>
            <button className="px-4 py-2 rounded-lg bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/30 transition-colors text-sm font-medium">
              No
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
