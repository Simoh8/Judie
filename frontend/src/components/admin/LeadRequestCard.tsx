import { Crown, Calendar, Clock, Check, X } from "lucide-react";

interface LeadRequestCardProps {
  id: string;
  userName: string;
  userEmail: string;
  sessionTitle: string;
  scheduledFor: string;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
}

export default function LeadRequestCard({
  id,
  userName,
  userEmail,
  sessionTitle,
  scheduledFor,
  onApprove,
  onReject,
}: LeadRequestCardProps) {
  const date = new Date(scheduledFor);

  return (
    <div className="p-4 bg-ios-gray-50 dark:bg-ios-gray-700 rounded-xl">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <Crown className="text-purple-500" size={18} />
            <span className="font-medium text-foreground">{userName}</span>
            <span className="text-sm text-foreground/60">({userEmail})</span>
          </div>
          <div className="text-sm text-foreground/70 mb-2">
            wants to lead: <span className="font-medium text-foreground">{sessionTitle}</span>
          </div>
          <div className="flex items-center gap-4 text-xs text-foreground/60">
            <span className="flex items-center gap-1">
              <Calendar size={14} />
              {date.toLocaleDateString()}
            </span>
            <span className="flex items-center gap-1">
              <Clock size={14} />
              {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        </div>
        <div className="flex gap-2 ml-4">
          <button
            onClick={() => onApprove(id)}
            className="p-2 bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-300 rounded-lg hover:bg-green-200 dark:hover:bg-green-800 transition-colors"
            title="Approve"
          >
            <Check size={18} />
          </button>
          <button
            onClick={() => onReject(id)}
            className="p-2 bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-300 rounded-lg hover:bg-red-200 dark:hover:bg-red-800 transition-colors"
            title="Reject"
          >
            <X size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
