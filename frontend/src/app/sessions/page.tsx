"use client";

import { useState, useEffect } from "react";
import { Clock, Users, Zap, Target, Flame, Calendar, Play } from "lucide-react";
import { useSessionStore } from "@/stores/sessionStore";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import AuthModal from "@/components/AuthModal";

const sessionTypeConfig = {
  sprint: {
    icon: Zap,
    color: "from-blue-500 to-cyan-500",
    label: "Focus Sprint",
    duration: "25 min",
  },
  "deep-work": {
    icon: Target,
    color: "from-purple-500 to-pink-500",
    label: "Deep Work",
    duration: "60 min",
  },
  marathon: {
    icon: Flame,
    color: "from-orange-500 to-red-500",
    label: "Focus Marathon",
    duration: "120 min",
  },
  ongoing: {
    icon: Users,
    color: "from-green-500 to-emerald-500",
    label: "Ongoing Call",
    duration: "Flexible",
  },
};

export default function SessionsPage() {
  const currentDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const { user, loading: authLoading } = useAuth();
  const { sessions, loading: sessionsLoading, loadSessions, bookSession, cancelBooking } = useSessionStore();
  const [selectedType, setSelectedType] = useState<string>("all");
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [bookingSessionId, setBookingSessionId] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  const sessionTypes = [
    {
      id: "sprint",
      name: "Focus Sprint",
      icon: Zap,
      duration: "25 min",
      color: "ios-blue",
      description: "Short, intense focus sessions perfect for quick tasks and maintaining momentum.",
      idealFor: ["Quick tasks", "Email processing", "Short creative bursts"],
    },
    {
      id: "deep-work",
      name: "Deep Work",
      icon: Target,
      duration: "60 min",
      color: "purple-500",
      description: "Extended focus periods for complex projects requiring deep concentration.",
      idealFor: ["Complex problem solving", "Writing", "Code reviews"],
    },
    {
      id: "marathon",
      name: "Focus Marathon",
      icon: Flame,
      duration: "120 min",
      color: "orange-500",
      description: "Extended sessions for major projects that require sustained attention.",
      idealFor: ["Major projects", "Learning new skills", "Strategic planning"],
    },
  ];

  const benefits = [
    {
      icon: Clock,
      title: "Structured Time",
      description: "Built-in breaks and timeboxing prevent burnout and maintain productivity.",
    },
    {
      icon: Users,
      title: "Group Accountability",
      description: "Working alongside others creates natural motivation and commitment.",
    },
    {
      icon: Calendar,
      title: "Expert Facilitation",
      description: "Trained facilitators guide each session for optimal focus conditions.",
    },
  ];

  const filteredSessions = selectedType === "all"
    ? sessions
    : sessions.filter(session => session.type === selectedType);

  const formatTime = (date: Date | string) => {
    const d = new Date(date);
    return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  };

  const formatDate = (date: Date | string) => {
    const d = new Date(date);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (d.toDateString() === today.toDateString()) return "Today";
    if (d.toDateString() === tomorrow.toDateString()) return "Tomorrow";
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  const handleBookSession = async (sessionId: string) => {
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }

    setBookingSessionId(sessionId);
    try {
      await bookSession(sessionId, user.id);
      router.push("/my-sessions");
    } catch (error) {
      console.error("Failed to book session:", error);
    } finally {
      setBookingSessionId(null);
    }
  };

  const handleLeaveSession = async (sessionId: string) => {
    if (!user) return;

    setBookingSessionId(sessionId);
    try {
      await cancelBooking(sessionId, user.id);
      await loadSessions(true);
    } catch (error) {
      console.error("Failed to leave session:", error);
    } finally {
      setBookingSessionId(null);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <main className="pb-16 px-6">
        <div className="max-w-7xl mx-auto">
          {/* Hero Section */}
          <div className="text-center mb-16">
            <h1 className="text-5xl md:text-6xl font-bold text-foreground mb-6">
              Focus Sessions
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Join live body doubling sessions and work alongside others for better focus and accountability.
            </p>
            <p className="text-sm text-muted-foreground mt-4">
              Last updated: {currentDate}
            </p>
          </div>

          {/* Filter Tabs */}
          <div className="flex justify-center gap-4 mb-12 flex-wrap">
            <button
              onClick={() => setSelectedType("all")}
              className={`px-6 py-3 rounded-full font-medium transition-colors ${
                selectedType === "all"
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-muted-foreground hover:text-foreground"
              }`}
            >
              All Sessions
            </button>
            <button
              onClick={() => setSelectedType("sprint")}
              className={`px-6 py-3 rounded-full font-medium transition-colors ${
                selectedType === "sprint"
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-muted-foreground hover:text-foreground"
              }`}
            >
              Focus Sprint
            </button>
            <button
              onClick={() => setSelectedType("deep-work")}
              className={`px-6 py-3 rounded-full font-medium transition-colors ${
                selectedType === "deep-work"
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-muted-foreground hover:text-foreground"
              }`}
            >
              Deep Work
            </button>
            <button
              onClick={() => setSelectedType("marathon")}
              className={`px-6 py-3 rounded-full font-medium transition-colors ${
                selectedType === "marathon"
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-muted-foreground hover:text-foreground"
              }`}
            >
              Focus Marathon
            </button>
          </div>

          {/* Sessions Grid */}
          {sessionsLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="card-ios ios-shadow-lg p-8 animate-pulse">
                  <div className="h-4 bg-muted rounded mb-4 w-3/4"></div>
                  <div className="h-3 bg-muted rounded mb-2 w-1/2"></div>
                  <div className="h-10 bg-muted rounded mt-4"></div>
                </div>
              ))}
            </div>
          ) : filteredSessions.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20">
              {filteredSessions.map((session) => {
                const config = sessionTypeConfig[session.type] || sessionTypeConfig.sprint;
                const Icon = config.icon;
                const isBooking = bookingSessionId === session.id;

                return (
                  <div key={session.id} className="card-ios ios-shadow-lg p-8 hover:scale-[1.02] transition-transform duration-300">
                    <div className={`bg-gradient-to-br ${config.color} w-16 h-16 rounded-full flex items-center justify-center mb-6`}>
                      <Icon size={32} className="text-white" />
                    </div>
                    <div className="flex items-center gap-2 mb-3">
                      <h3 className="text-2xl font-bold text-foreground">
                        {session.title}
                      </h3>
                    </div>
                    <div className="space-y-2 mb-6">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Calendar size={16} />
                        <span>{formatDate(session.scheduledFor)}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock size={16} />
                        <span>{formatTime(session.scheduledFor)} • {session.duration} min</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Users size={16} />
                        <span>{session.currentParticipants}/{session.maxParticipants} joined</span>
                      </div>
                    </div>
                    {session.isBooked ?? false ? (
                      <button
                        onClick={() => handleLeaveSession(session.id)}
                        disabled={isBooking}
                        className="btn-ios btn-secondary w-full disabled:opacity-50"
                      >
                        {isBooking ? "Leaving..." : "Leave Session"}
                      </button>
                    ) : (
                      <button
                        onClick={() => handleBookSession(session.id)}
                        disabled={isBooking || session.currentParticipants >= session.maxParticipants}
                        className="btn-ios btn-primary w-full disabled:opacity-50"
                      >
                        {isBooking ? "Booking..." : session.currentParticipants >= session.maxParticipants ? "Full" : "Join Session"}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-20 mb-20">
              <div className="card-ios ios-shadow-lg p-12 max-w-md mx-auto">
                <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-6">
                  <Calendar size={32} className="text-muted-foreground" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-2">No sessions found</h3>
                <p className="text-muted-foreground mb-6">
                  {selectedType === "all" 
                    ? "There are no scheduled sessions at the moment. Check back later!"
                    : `No ${selectedType} sessions available right now.`}
                </p>
                <button
                  onClick={() => setSelectedType("all")}
                  className="btn-ios btn-secondary"
                >
                  View All Sessions
                </button>
              </div>
            </div>
          )}

          {/* Session Types Info */}
          <div className="mb-20">
            <h2 className="text-3xl font-bold text-foreground mb-12 text-center">
              Session Types
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {sessionTypes.map((session) => (
                <div key={session.id} className="card-ios ios-shadow-lg p-8">
                  <div className={`w-16 h-16 rounded-full bg-${session.color}/10 flex items-center justify-center mb-6`}>
                    <session.icon size={32} className={`text-${session.color}`} />
                  </div>
                  <div className="flex items-center gap-2 mb-3">
                    <h3 className="text-2xl font-bold text-foreground">
                      {session.name}
                    </h3>
                    <span className="px-3 py-1 rounded-full bg-secondary text-sm text-muted-foreground">
                      {session.duration}
                    </span>
                  </div>
                  <p className="text-muted-foreground mb-6">
                    {session.description}
                  </p>
                  <div className="border-t border-border pt-4">
                    <p className="text-sm font-medium text-foreground mb-2">Ideal for:</p>
                    <ul className="space-y-1">
                      {session.idealFor.map((item, index) => (
                        <li key={index} className="text-sm text-muted-foreground flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Benefits Section */}
          <div className="mb-20">
            <h2 className="text-3xl font-bold text-foreground mb-12 text-center">
              Why Our Sessions Work
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              {benefits.map((benefit, index) => (
                <div key={index} className="card-ios ios-shadow-lg p-8">
                  <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mb-6">
                    <benefit.icon size={28} className="text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold text-foreground mb-3">
                    {benefit.title}
                  </h3>
                  <p className="text-muted-foreground">
                    {benefit.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* CTA Section */}
          <div className="text-center card-ios ios-shadow-lg p-12 bg-gradient-to-br from-primary/5 to-purple-500/5">
            <h2 className="text-3xl font-bold text-foreground mb-4">
              Ready to Focus?
            </h2>
            <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
              Browse upcoming sessions and join one that matches your schedule and goals.
            </p>
            <a
              href="/"
              className="btn-ios btn-primary inline-block text-lg"
            >
              View Upcoming Sessions
            </a>
          </div>
        </div>
      </main>

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />
    </div>
  );
}