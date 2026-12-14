"use client";

import { CheckCircle, XCircle, AlertCircle, Info, X } from "lucide-react";
import { useEffect } from "react";

export type ToastType = "success" | "error" | "warning" | "info";

interface ToastProps {
  id: string;
  message: string;
  type: ToastType;
  onClose: (id: string) => void;
  duration?: number;
  index?: number;
}

const toastIcons = {
  success: CheckCircle,
  error: XCircle,
  warning: AlertCircle,
  info: Info,
};

const toastColors = {
  success: "bg-[#34C759]",
  error: "bg-[#FF3B30]",
  warning: "bg-[#FF9500]",
  info: "bg-[#007AFF]",
};

export default function Toast({ id, message, type, onClose, duration = 3000, index = 0 }: ToastProps) {
  const Icon = toastIcons[type];

  useEffect(() => {
    const timer = setTimeout(() => {
      onClose(id);
    }, duration);

    return () => clearTimeout(timer);
  }, [id, duration, onClose]);

  return (
    <div
      className="fixed right-4 z-50 animate-slide-up"
      style={{ top: `${16 + index * 80}px` }}
    >
      <div className="card-ios-dark ios-shadow flex items-center gap-3 min-w-[300px] max-w-md">
        <div className={`p-2 rounded-full ${toastColors[type]}`}>
          <Icon size={20} className="text-white" />
        </div>
        <p className="flex-1 text-sm text-foreground">{message}</p>
        <button
          onClick={() => onClose(id)}
          className="p-1 hover:bg-secondary rounded-full transition-colors"
        >
          <X size={16} className="text-muted-foreground" />
        </button>
      </div>
    </div>
  );
}
