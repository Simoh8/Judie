"use client";

import { useState } from "react";
import Link from "next/link";
import { Home, Calendar, Users, DollarSign, Settings, BarChart3, ChevronDown, ChevronRight, Mail } from "lucide-react";

interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  href: string;
}

interface NavCategory {
  id: string;
  label: string;
  items: NavItem[];
}

const navCategories: NavCategory[] = [
  {
    id: 'overview',
    label: 'Overview',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: <Home size={18} />, href: '/admin/dashboard' },
    ],
  },
  {
    id: 'management',
    label: 'Management',
    items: [
      { id: 'sessions', label: 'Sessions', icon: <Calendar size={18} />, href: '/admin/sessions' },
      { id: 'users', label: 'Users', icon: <Users size={18} />, href: '/admin/users' },
      { id: 'packages', label: 'Packages', icon: <DollarSign size={18} />, href: '/admin/packages' },
      { id: 'contact', label: 'Contact', icon: <Mail size={18} />, href: '/admin/contact' },
    ],
  },
  {
    id: 'financial',
    label: 'Financial',
    items: [
      { id: 'payments', label: 'Payments', icon: <DollarSign size={18} />, href: '/admin/payments' },
    ],
  },
  {
    id: 'analytics',
    label: 'Analytics',
    items: [
      { id: 'activity', label: 'Activity', icon: <BarChart3 size={18} />, href: '/admin/activity' },
    ],
  },
  {
    id: 'system',
    label: 'System',
    items: [
      { id: 'settings', label: 'Settings', icon: <Settings size={18} />, href: '/admin/settings' },
    ],
  },
];

interface AdminSidebarProps {
  activeItem?: string;
}

export default function AdminSidebar({ activeItem = 'dashboard' }: AdminSidebarProps) {
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    new Set(['overview', 'management', 'financial', 'analytics', 'system'])
  );

  const toggleCategory = (categoryId: string) => {
    setExpandedCategories((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(categoryId)) {
        newSet.delete(categoryId);
      } else {
        newSet.add(categoryId);
      }
      return newSet;
    });
  };

  return (
    <aside className="lg:w-56 shrink-0">
      <div className="lg:sticky lg:top-4 space-y-3">
        <nav className="bg-white dark:bg-ios-gray-800 rounded-2xl p-3 shadow-sm">
          <div className="space-y-1">
            {navCategories.map((category) => {
              const isExpanded = expandedCategories.has(category.id);
              const hasActiveItem = category.items.some((item) => item.id === activeItem);

              return (
                <div key={category.id}>
                  <button
                    onClick={() => toggleCategory(category.id)}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold text-foreground/60 hover:text-foreground hover:bg-ios-gray-100 dark:hover:bg-ios-gray-700 transition-colors"
                  >
                    <span>{category.label}</span>
                    {isExpanded ? (
                      <ChevronDown size={16} className="text-foreground/40" />
                    ) : (
                      <ChevronRight size={16} className="text-foreground/40" />
                    )}
                  </button>

                  {isExpanded && (
                    <div className="mt-1 ml-2 space-y-1">
                      {category.items.map((item) => (
                        <Link
                          key={item.id}
                          href={item.href}
                          className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                            activeItem === item.id
                              ? 'bg-blue-600 text-white'
                              : 'text-foreground/70 hover:text-foreground hover:bg-ios-gray-100 dark:hover:bg-ios-gray-700'
                          }`}
                        >
                          {item.icon}
                          {item.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </nav>
      </div>
    </aside>
  );
}
