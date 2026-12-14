"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/contexts/ToastContext";
import { useSessionStore } from "@/stores/sessionStore";
import ProtectedRoute from "@/components/ProtectedRoute";
import AdminLayout from "@/components/admin/AdminLayout";
import StatCard from "@/components/admin/StatCard";
import LeadRequestCard from "@/components/admin/LeadRequestCard";
import ProgressBar from "@/components/admin/ProgressBar";
import HealthMetric from "@/components/admin/HealthMetric";
import { Users, Calendar, Clock, TrendingUp, Activity } from "lucide-react";

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const { showSuccess, showError } = useToast();
  const { getStats } = useSessionStore();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [leadRequests, setLeadRequests] = useState<any[]>([]);
  const [loadingLeadRequests, setLoadingLeadRequests] = useState(true);

  // Temporary admin check - allow admin@actuallydoing.com regardless of isStaff field
  const isAdmin = user?.isStaff || user?.email === 'admin@actuallydoing.com';

  const loadStats = useCallback(async () => {
    try {
      const statsData = await getStats();
      setStats(statsData);
    } catch (error) {
      console.error("Failed to load stats:", error);
    } finally {
      setLoading(false);
    }
  }, [getStats]);

  const loadLeadRequests = useCallback(async () => {
    try {
      const response = await fetch('/api/lead-requests?status=pending');
      const data = await response.json();
      if (data.success && data.leadRequests) {
        setLeadRequests(data.leadRequests);
      }
    } catch (error) {
      console.error("Failed to load lead requests:", error);
    } finally {
      setLoadingLeadRequests(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
    loadLeadRequests();
  }, [loadStats, loadLeadRequests]);

  const handleApproveRequest = async (requestId: string) => {
    try {
      const response = await fetch(`/api/lead-requests/${requestId}/approve`, {
        method: 'POST',
      });
      const data = await response.json();
      if (data.success) {
        loadLeadRequests();
        showSuccess('Request approved successfully');
      } else {
        showError(data.error || 'Failed to approve request');
      }
    } catch (error) {
      console.error("Failed to approve request:", error);
      showError('Failed to approve request');
    }
  };

  const handleRejectRequest = async (requestId: string) => {
    try {
      const response = await fetch(`/api/lead-requests/${requestId}/reject`, {
        method: 'POST',
      });
      const data = await response.json();
      if (data.success) {
        loadLeadRequests();
        showSuccess('Request rejected successfully');
      } else {
        showError(data.error || 'Failed to reject request');
      }
    } catch (error) {
      console.error("Failed to reject request:", error);
      showError('Failed to reject request');
    }
  };

  if (!isAdmin) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Access Denied</h1>
            <p className="text-foreground/60">This page is for administrators only.</p>
            <button
              onClick={() => {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.location.href = '/';
              }}
              className="mt-4 btn-ios btn-primary"
            >
              Logout and Login Again
            </button>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <AdminLayout activeItem="dashboard">
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Admin Dashboard</h1>
          <p className="text-muted-foreground mt-1 text-sm">Overview of platform activity and session management</p>
        </div>

        {loading ? (
          <div className="text-center py-12 text-muted-foreground">Loading dashboard...</div>
        ) : (
          <>
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <StatCard
                icon={Calendar}
                iconColor="text-blue-600 dark:text-blue-300"
                iconBgColor="bg-blue-100 dark:bg-blue-900"
                label="Total Sessions"
                value={stats?.totalSessions || 0}
                badgeText="Active"
                badgeColor="green"
              />
              <StatCard
                icon={Clock}
                iconColor="text-green-600 dark:text-green-300"
                iconBgColor="bg-green-100 dark:bg-green-900"
                label="Scheduled Sessions"
                value={stats?.scheduledSessions || 0}
                badgeText="Scheduled"
                badgeColor="blue"
              />
              <StatCard
                icon={Activity}
                iconColor="text-purple-600 dark:text-purple-300"
                iconBgColor="bg-purple-100 dark:bg-purple-900"
                label="Live Sessions"
                value={stats?.liveSessions || 0}
                badgeText="Live"
                badgeColor="orange"
              />
              <StatCard
                icon={Users}
                iconColor="text-orange-600 dark:text-orange-300"
                iconBgColor="bg-orange-100 dark:bg-orange-900"
                label="Total Bookings"
                value={stats?.totalBookings || 0}
                badgeText="Bookings"
                badgeColor="purple"
              />
            </div>

            {/* Pending Lead Requests */}
            <div className="bg-white dark:bg-ios-gray-800 rounded-2xl p-6 shadow-sm mb-8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-foreground">Pending Lead Requests</h2>
                <span className="bg-orange-100 dark:bg-orange-900 text-orange-600 dark:text-orange-300 text-sm font-medium px-3 py-1 rounded-full">
                  {leadRequests.length} pending
                </span>
              </div>
              {loadingLeadRequests ? (
                <div className="text-center py-8 text-foreground/60">Loading lead requests...</div>
              ) : leadRequests.length === 0 ? (
                <div className="text-center py-8 text-foreground/60">No pending lead requests</div>
              ) : (
                <div className="space-y-4">
                  {leadRequests.map((request) => (
                    <LeadRequestCard
                      key={request.id}
                      id={request.id}
                      userName={`${request.user.firstName} ${request.user.lastName}`}
                      userEmail={request.user.email}
                      sessionTitle={request.session.title}
                      scheduledFor={request.session.scheduledFor}
                      onApprove={handleApproveRequest}
                      onReject={handleRejectRequest}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Activity Overview */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-ios-gray-800 rounded-2xl p-6 shadow-sm">
                <h2 className="text-xl font-semibold text-foreground mb-4">Session Status</h2>
                <div className="space-y-4">
                  <ProgressBar
                    label="Scheduled"
                    value={stats?.scheduledSessions || 0}
                    total={stats?.totalSessions || 1}
                    color="blue"
                  />
                  <ProgressBar
                    label="Live"
                    value={stats?.liveSessions || 0}
                    total={stats?.totalSessions || 1}
                    color="green"
                  />
                  <ProgressBar
                    label="Completed"
                    value={stats?.completedSessions || 0}
                    total={stats?.totalSessions || 1}
                    color="gray"
                  />
                </div>
              </div>

              <div className="bg-white dark:bg-ios-gray-800 rounded-2xl p-6 shadow-sm">
                <h2 className="text-xl font-semibold text-foreground mb-4">Platform Health</h2>
                <div className="space-y-4">
                  <HealthMetric
                    icon={TrendingUp}
                    iconColor="text-green-600"
                    title="Session Engagement"
                    description="Active participation rate"
                    status="High"
                    statusColor="text-green-600"
                  />
                  <HealthMetric
                    icon={Users}
                    iconColor="text-blue-600"
                    title="User Growth"
                    description="New registrations"
                    status="Steady"
                    statusColor="text-blue-600"
                  />
                  <HealthMetric
                    icon={Clock}
                    iconColor="text-purple-600"
                    title="Focus Hours"
                    description="Total productive time"
                    status="Growing"
                    statusColor="text-purple-600"
                  />
                </div>
              </div>
            </div>
          </>
        )}
      </AdminLayout>
    </ProtectedRoute>
  );
}
