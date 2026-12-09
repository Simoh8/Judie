"use client";

import { LucideIcon } from "lucide-react";

interface CategoryFilterProps {
  categories: Array<{ id: string; name: string; icon: LucideIcon }>;
  selectedCategory: string;
  onSelect: (categoryId: string) => void;
}

export default function CategoryFilter({ categories, selectedCategory, onSelect }: CategoryFilterProps) {
  return (
    <div className="flex flex-wrap gap-2">
      <button
        onClick={() => onSelect("all")}
        className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
          selectedCategory === "all"
            ? "bg-ios-blue text-white"
            : "bg-ios-gray-100 dark:bg-ios-gray-800 text-foreground/60 hover:text-foreground"
        }`}
      >
        All Topics
      </button>
      {categories.map((category) => (
        <button
          key={category.id}
          onClick={() => onSelect(category.id)}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-colors flex items-center gap-2 ${
            selectedCategory === category.id
              ? "bg-ios-blue text-white"
              : "bg-ios-gray-100 dark:bg-ios-gray-800 text-foreground/60 hover:text-foreground"
          }`}
        >
          <category.icon size={16} />
          {category.name}
        </button>
      ))}
    </div>
  );
}
