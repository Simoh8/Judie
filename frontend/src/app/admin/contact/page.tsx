"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import AdminLayout from "@/components/admin/AdminLayout";
import { Mail, Clock, Filter, Search, Eye, CheckCheck, Reply, Archive, Trash2, AlertCircle, Inbox } from "lucide-react";

interface ContactMessage {
  id: number;
  name: string;
  email: string;
  subject: string;
  subjectDisplay: string;
  message: string;
  status: "new" | "read" | "replied" | "archived";
  statusDisplay: string;
  createdAt: string;
  updatedAt: string;
}

const statusFilters = [
  { value: "all", label: "All Messages" },
  { value: "new", label: "New" },
  { value: "read", label: "Read" },
  { value: "replied", label: "Replied" },
  { value: "archived", label: "Archived" },
];

export default function AdminContactPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<ContactMessage | null>(null);
  const [updating, setUpdating] = useState<number | null>(null);
  const [replyTarget, setReplyTarget] = useState<ContactMessage | null>(null);
  const [replyText, setReplyText] = useState("");
  const [sendingReply, setSendingReply] = useState(false);

  const isAdmin = user?.isStaff || user?.email === 'admin@actuallydoing.com';

  const getAuthHeaders = (): HeadersInit => {
    const headers: HeadersInit = { 'Content-Type': 'application/json' };
    const token = localStorage.getItem('token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  };

  const loadMessages = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const url = statusFilter === "all"
        ? '/api/contact'
        : `/api/contact?status=${statusFilter}`;

      const response = await fetch(url, { headers: getAuthHeaders() });
      const data = await response.json();

      if (data.success) {
        setMessages(data.messages || []);
      } else {
        setError(data.error || 'Failed to load messages');
      }
    } catch (err) {
      console.error("Failed to load contact messages:", err);
      setError('Failed to load messages');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    if (isAdmin) {
      loadMessages();
    }
  }, [loadMessages, isAdmin]);

  const updateStatus = async (id: number, status: string) => {
    try {
      setUpdating(id);
      const response = await fetch(`/api/contact/${id}`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify({ status }),
      });
      const data = await response.json();
      if (response.ok && data.message) {
        setMessages((prev) => prev.map((m) => (m.id === id ? data.message : m)));
        if (selected?.id === id) setSelected(data.message);
      } else {
        setError(data.error || 'Failed to update message');
      }
    } catch (err) {
      console.error("Failed to update message:", err);
      setError('Failed to update message');
    } finally {
      setUpdating(null);
    }
  };

  const sendReply = async () => {
    if (!replyTarget || !replyText.trim()) return;
    try {
      setSendingReply(true);
      setError(null);
      const response = await fetch(`/api/contact/${replyTarget.id}/reply`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ message: replyText.trim() }),
      });
      const data = await response.json();
      if (response.ok && data.message) {
        setMessages((prev) => prev.map((m) => (m.id === replyTarget.id ? data.message : m)));
        if (selected?.id === replyTarget.id) setSelected(data.message);
        setReplyTarget(null);
        setReplyText("");
      } else {
        setError(data.error || 'Failed to send reply');
      }
    } catch (err) {
      console.error("Failed to send reply:", err);
      setError('Failed to send reply');
    } finally {
      setSendingReply(false);
    }
  };

  const deleteMessage = async (id: number) => {
    if (!window.confirm('Delete this message? This cannot be undone.')) return;
    try {
      setUpdating(id);
      const response = await fetch(`/api/contact/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      if (response.ok) {
        setMessages((prev) => prev.filter((m) => m.id !== id));
        if (selected?.id === id) setSelected(null);
      } else {
        setError('Failed to delete message');
      }
    } catch (err) {
      console.error("Failed to delete message:", err);
      setError('Failed to delete message');
    } finally {
      setUpdating(null);
    }
  };

  const filteredMessages = messages.filter((m) => {
    const term = searchTerm.toLowerCase();
    const haystack = (v: unknown) => String(v ?? '').toLowerCase();
    return (
      haystack(m.name).includes(term) ||
      haystack(m.email).includes(term) ||
      haystack(m.message).includes(term) ||
      haystack(m.subjectDisplay || m.subject).includes(term)
    );
  });

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      'new': 'bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300',
      'read': 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300',
      'replied': 'bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-300',
      'archived': 'bg-yellow-100 dark:bg-yellow-900 text-yellow-600 dark:text-yellow-300',
    };
    return colors[status] || colors['new'];
  };

  const openMessage = (message: ContactMessage) => {
    setSelected(message);
    if (message.status === 'new') {
      updateStatus(message.id, 'read');
    }
  };

  if (!isAdmin) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Access Denied</h1>
            <p className="text-foreground/60">This page is for administrators only.</p>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <AdminLayout activeItem="contact">
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Contact Messages</h1>
          <p className="text-muted-foreground mt-1 text-sm">Messages submitted through the Contact Us form</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300 rounded-xl flex items-center gap-2">
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white dark:bg-ios-gray-800 rounded-2xl p-6 shadow-sm">
            <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-xl w-fit mb-4">
              <Inbox className="text-blue-600 dark:text-blue-300" size={24} />
            </div>
            <div className="text-3xl font-bold text-foreground mb-1">{messages.length}</div>
            <div className="text-sm text-foreground/60">Total Messages</div>
          </div>
          <div className="bg-white dark:bg-ios-gray-800 rounded-2xl p-6 shadow-sm">
            <div className="p-3 bg-green-100 dark:bg-green-900 rounded-xl w-fit mb-4">
              <Mail className="text-green-600 dark:text-green-300" size={24} />
            </div>
            <div className="text-3xl font-bold text-foreground mb-1">
              {messages.filter((m) => m.status === 'new').length}
            </div>
            <div className="text-sm text-foreground/60">New</div>
          </div>
          <div className="bg-white dark:bg-ios-gray-800 rounded-2xl p-6 shadow-sm">
            <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-xl w-fit mb-4">
              <Reply className="text-purple-600 dark:text-purple-300" size={24} />
            </div>
            <div className="text-3xl font-bold text-foreground mb-1">
              {messages.filter((m) => m.status === 'replied').length}
            </div>
            <div className="text-sm text-foreground/60">Replied</div>
          </div>
          <div className="bg-white dark:bg-ios-gray-800 rounded-2xl p-6 shadow-sm">
            <div className="p-3 bg-orange-100 dark:bg-orange-900 rounded-xl w-fit mb-4">
              <Clock className="text-orange-600 dark:text-orange-300" size={24} />
            </div>
            <div className="text-3xl font-bold text-foreground mb-1">
              {messages.filter((m) => m.status !== 'archived').length}
            </div>
            <div className="text-sm text-foreground/60">Active</div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white dark:bg-ios-gray-800 rounded-2xl p-6 shadow-sm mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-foreground/40" size={20} />
              <input
                type="text"
                placeholder="Search by name, email, subject, or message..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-ios-gray-50 dark:bg-ios-gray-700 rounded-xl border-0 focus:ring-2 focus:ring-blue-500 text-foreground placeholder-foreground/40"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              {statusFilters.map((s) => (
                <button
                  key={s.value}
                  onClick={() => setStatusFilter(s.value)}
                  className={`flex items-center gap-2 px-4 py-3 rounded-xl font-medium transition-colors ${
                    statusFilter === s.value
                      ? 'bg-blue-600 text-white'
                      : 'bg-ios-gray-50 dark:bg-ios-gray-700 text-foreground hover:bg-ios-gray-100 dark:hover:bg-ios-gray-600'
                  }`}
                >
                  <Filter size={20} />
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Messages List */}
        {loading ? (
          <div className="text-center py-12 text-foreground/60">Loading messages...</div>
        ) : filteredMessages.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-ios-gray-800 rounded-2xl">
            <Mail size={48} className="mx-auto text-foreground/40 mb-4" />
            <p className="text-foreground/60">No messages found</p>
          </div>
        ) : (
          <div className="bg-white dark:bg-ios-gray-800 rounded-2xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-ios-gray-50 dark:bg-ios-gray-700">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">From</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Subject</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Preview</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Status</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Received</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ios-gray-200 dark:divide-ios-gray-700">
                  {filteredMessages.map((message) => (
                    <tr key={message.id} className="hover:bg-ios-gray-50 dark:hover:bg-ios-gray-700/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-medium text-foreground">{message.name}</div>
                        <div className="text-xs text-foreground/40">{message.email}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-foreground">{message.subjectDisplay}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-foreground/60 truncate max-w-xs">{message.message}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(message.status)}`}>
                          {message.statusDisplay}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-sm text-foreground/60">
                          <Clock size={14} />
                          {new Date(message.createdAt).toLocaleString()}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => openMessage(message)}
                            className="p-2 bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-800 transition-colors"
                            title="View message"
                          >
                            <Eye size={18} />
                          </button>
                          {message.status !== 'replied' && (
                            <button
                              onClick={() => updateStatus(message.id, 'replied')}
                              disabled={updating === message.id}
                              className="p-2 bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-300 rounded-lg hover:bg-green-200 dark:hover:bg-green-800 transition-colors disabled:opacity-50"
                              title="Mark as replied"
                            >
                              <Reply size={18} />
                            </button>
                          )}
                          {message.status !== 'archived' && (
                            <button
                              onClick={() => updateStatus(message.id, 'archived')}
                              disabled={updating === message.id}
                              className="p-2 bg-yellow-100 dark:bg-yellow-900 text-yellow-600 dark:text-yellow-300 rounded-lg hover:bg-yellow-200 dark:hover:bg-yellow-800 transition-colors disabled:opacity-50"
                              title="Archive"
                            >
                              <Archive size={18} />
                            </button>
                          )}
                          <button
                            onClick={() => deleteMessage(message.id)}
                            disabled={updating === message.id}
                            className="p-2 bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-300 rounded-lg hover:bg-red-200 dark:hover:bg-red-800 transition-colors disabled:opacity-50"
                            title="Delete"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </AdminLayout>

      {/* Message Detail Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => setSelected(null)}>
          <div
            className="bg-white dark:bg-ios-gray-800 rounded-2xl shadow-xl w-full max-w-2xl max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-ios-gray-200 dark:border-ios-gray-700">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-foreground">{selected.subjectDisplay}</h2>
                  <p className="text-sm text-foreground/60 mt-1">
                    From: {selected.name} &lt;{selected.email}&gt;
                  </p>
                  <p className="text-xs text-foreground/40 mt-1 flex items-center gap-1">
                    <Clock size={12} />
                    {new Date(selected.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(selected.status)}`}>
                    {selected.statusDisplay}
                  </span>
                  <button
                    onClick={() => setSelected(null)}
                    className="p-2 text-foreground/40 hover:text-foreground transition-colors"
                  >
                    ✕
                  </button>
                </div>
              </div>
            </div>
            <div className="p-6">
              <div className="whitespace-pre-wrap text-foreground/80">{selected.message}</div>
            </div>
            <div className="p-6 border-t border-ios-gray-200 dark:border-ios-gray-700 flex flex-wrap gap-3">
              <button
                onClick={() => {
                  setReplyText("");
                  setReplyTarget(selected);
                }}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors"
              >
                <Reply size={16} />
                Reply via Email
              </button>
              {selected.status !== 'read' && selected.status !== 'replied' && (
                <button
                  onClick={() => updateStatus(selected.id, 'read')}
                  className="flex items-center gap-2 px-4 py-2 bg-ios-gray-100 dark:bg-ios-gray-700 text-foreground rounded-xl text-sm font-medium hover:bg-ios-gray-200 dark:hover:bg-ios-gray-600 transition-colors"
                >
                  <CheckCheck size={16} />
                  Mark as Read
                </button>
              )}
              {selected.status !== 'replied' && (
                <button
                  onClick={() => updateStatus(selected.id, 'replied')}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-xl text-sm font-medium hover:bg-green-700 transition-colors"
                >
                  <Reply size={16} />
                  Mark as Replied
                </button>
              )}
              {selected.status !== 'archived' && (
                <button
                  onClick={() => updateStatus(selected.id, 'archived')}
                  className="flex items-center gap-2 px-4 py-2 bg-yellow-600 text-white rounded-xl text-sm font-medium hover:bg-yellow-700 transition-colors"
                >
                  <Archive size={16} />
                  Archive
                </button>
              )}
              <button
                onClick={() => deleteMessage(selected.id)}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-xl text-sm font-medium hover:bg-red-700 transition-colors"
              >
                <Trash2 size={16} />
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reply Modal */}
      {replyTarget && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50" onClick={() => !sendingReply && setReplyTarget(null)}>
          <div
            className="bg-white dark:bg-ios-gray-800 rounded-2xl shadow-xl w-full max-w-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-ios-gray-200 dark:border-ios-gray-700">
              <h2 className="text-xl font-bold text-foreground">Reply to {replyTarget.name}</h2>
              <p className="text-sm text-foreground/60 mt-1">
                To: {replyTarget.email} · Subject: Re: {replyTarget.subjectDisplay}
              </p>
            </div>
            <div className="p-6">
              <textarea
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                rows={8}
                placeholder="Write your reply..."
                className="w-full px-4 py-3 rounded-xl border border-ios-gray-200 dark:border-ios-gray-700 bg-transparent focus:outline-none focus:ring-2 focus:ring-blue-500 text-foreground resize-none"
                autoFocus
              />
            </div>
            <div className="p-6 border-t border-ios-gray-200 dark:border-ios-gray-700 flex justify-end gap-3">
              <button
                onClick={() => setReplyTarget(null)}
                disabled={sendingReply}
                className="px-4 py-2 bg-ios-gray-100 dark:bg-ios-gray-700 text-foreground rounded-xl text-sm font-medium hover:bg-ios-gray-200 dark:hover:bg-ios-gray-600 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={sendReply}
                disabled={sendingReply || !replyText.trim()}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                <Reply size={16} />
                {sendingReply ? "Sending..." : "Send Reply"}
              </button>
            </div>
          </div>
        </div>
      )}
    </ProtectedRoute>
  );
}
