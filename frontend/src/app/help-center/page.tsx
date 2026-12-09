"use client";

import { useState } from "react";
import { Book, MessageSquare, Users, Clock, Zap, Shield, Lock, Settings, Download } from "lucide-react";
import HelpArticleCard from "@/components/HelpArticleCard";
import HelpArticleModal from "@/components/HelpArticleModal";
import QuickLinkCard from "@/components/QuickLinkCard";
import CategoryFilter from "@/components/CategoryFilter";
import SearchBar from "@/components/SearchBar";

interface HelpArticle {
  id: number;
  title: string;
  category: string;
  content: string;
  steps?: string[];
  tips?: string[];
  relatedLinks?: { title: string; href: string }[];
}

export default function HelpCenterPage() {
  const currentDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedArticle, setSelectedArticle] = useState<HelpArticle | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const categories = [
    { id: "getting-started", name: "Getting Started", icon: Zap },
    { id: "sessions", name: "Sessions", icon: Clock },
    { id: "account", name: "Account & Billing", icon: Shield },
    { id: "technical", name: "Technical Support", icon: Lock },
    { id: "settings", name: "Settings & Preferences", icon: Settings },
    { id: "downloads", name: "Downloads & Platforms", icon: Download },
  ];

  const helpArticles: HelpArticle[] = [
    {
      id: 1,
      title: "How to join your first focus session",
      category: "getting-started",
      content: "Learn how to browse sessions, book your spot, and join live focus sessions on Actually Doing.",
      steps: [
        "Browse available sessions on the Sessions page",
        "Select a session that fits your schedule",
        "Click 'Join Session' to book your spot",
        "At the scheduled time, return to the session page",
        "Click 'Enter Session' to join the video call"
      ],
      tips: [
        "Sessions fill up quickly - book in advance",
        "Make sure your camera and microphone are working",
        "Find a quiet space with minimal distractions"
      ],
      relatedLinks: [
        { title: "Session Types Overview", href: "/sessions" },
        { title: "How It Works", href: "/how-it-works" }
      ]
    },
    {
      id: 2,
      title: "Understanding session types",
      category: "sessions",
      content: "Compare Focus Sprints, Deep Work, and Marathon sessions to find what works best for your productivity style.",
      steps: [
        "Focus Sprints (25 min): Perfect for quick tasks and maintaining momentum",
        "Deep Work (90 min): Ideal for complex projects requiring sustained attention",
        "Marathons (4+ hours): Best for major deadlines and intensive work sessions"
      ],
      tips: [
        "Start with Focus Sprints to build the habit",
        "Use Deep Work sessions for your most important tasks",
        "Try different session types to see what works for you"
      ],
      relatedLinks: [
        { title: "Browse Sessions", href: "/sessions" },
        { title: "My Sessions", href: "/my-sessions" }
      ]
    },
    {
      id: 3,
      title: "Resetting your password",
      category: "account",
      content: "Step-by-step guide to recovering your account if you've forgotten your password.",
      steps: [
        "Click 'Forgot Password' on the login page",
        "Enter your email address",
        "Check your inbox for the reset link",
        "Click the link and create a new password",
        "Log in with your new password"
      ],
      tips: [
        "Check your spam folder if you don't see the email",
        "Password reset links expire after 24 hours",
        "Use a strong, unique password"
      ],
      relatedLinks: [
        { title: "Login Page", href: "/auth" },
        { title: "Contact Support", href: "/contact" }
      ]
    },
    {
      id: 4,
      title: "Managing your subscription",
      category: "account",
      content: "How to upgrade, downgrade, or cancel your Actually Doing subscription and manage your billing.",
      steps: [
        "Go to your Profile page",
        "Navigate to the Billing section",
        "View your current plan and usage",
        "Select 'Upgrade' or 'Downgrade' as needed",
        "Confirm your changes"
      ],
      tips: [
        "Annual plans save you money",
        "You can cancel anytime",
        "Changes take effect at the next billing cycle"
      ],
      relatedLinks: [
        { title: "Pricing Plans", href: "/pricing" },
        { title: "Billing Page", href: "/billing" }
      ]
    },
    {
      id: 5,
      title: "Troubleshooting video issues",
      category: "technical",
      content: "Common video problems and how to fix them for smooth session participation.",
      steps: [
        "Check your internet connection",
        "Test your camera and microphone in browser settings",
        "Close other applications using your camera/microphone",
        "Try refreshing the page",
        "Switch to a different browser if issues persist"
      ],
      tips: [
        "Use a wired connection for better stability",
        "Close unnecessary browser tabs",
        "Ensure your browser is up to date"
      ],
      relatedLinks: [
        { title: "System Requirements", href: "/how-it-works" },
        { title: "Contact Technical Support", href: "/contact" }
      ]
    },
    {
      id: 6,
      title: "Using the mobile app",
      category: "getting-started",
      content: "Guide to using Actually Doing on your mobile device for focus on the go.",
      steps: [
        "Download the app from App Store or Google Play",
        "Log in with your account credentials",
        "Browse and book sessions from your phone",
        "Join sessions using the mobile interface",
        "Track your progress and stats"
      ],
      tips: [
        "Mobile app is great for joining sessions on the go",
        "Push notifications remind you of upcoming sessions",
        "Works on both iOS and Android"
      ],
      relatedLinks: [
        { title: "App Store", href: "https://apps.apple.com" },
        { title: "Google Play", href: "https://play.google.com" }
      ]
    },
    {
      id: 7,
      title: "Customizing your profile",
      category: "settings",
      content: "Learn how to update your profile information, preferences, and privacy settings.",
      steps: [
        "Go to your Profile page",
        "Click 'Edit Profile'",
        "Update your name, avatar, and bio",
        "Adjust notification preferences",
        "Set your privacy settings",
        "Save your changes"
      ],
      tips: [
        "Add a profile picture for better community interaction",
        "Customize notification settings to avoid overload",
        "Your profile helps others know who you are in sessions"
      ],
      relatedLinks: [
        { title: "Profile Page", href: "/profile" },
        { title: "Privacy Policy", href: "/privacy" }
      ]
    },
    {
      id: 8,
      title: "Downloading session recordings",
      category: "downloads",
      content: "How to access and download recordings of your past focus sessions.",
      steps: [
        "Go to your Dashboard or My Sessions page",
        "Find the completed session you want",
        "Click on the session to view details",
        "Click 'Download Recording' if available",
        "Save the file to your device"
      ],
      tips: [
        "Recordings are available for premium members",
        "Files are typically available for 30 days",
        "Use recordings to review your progress"
      ],
      relatedLinks: [
        { title: "My Sessions", href: "/my-sessions" },
        { title: "Dashboard", href: "/dashboard" }
      ]
    },
    {
      id: 9,
      title: "Platform compatibility",
      category: "downloads",
      content: "Which browsers and devices are supported for Actually Doing.",
      steps: [
        "Supported browsers: Chrome, Firefox, Safari, Edge",
        "Mobile: iOS 14+ and Android 10+",
        "Desktop: Windows, Mac, Linux",
        "Best experience on Chrome or Safari"
      ],
      tips: [
        "Keep your browser updated for best performance",
        "Mobile app is recommended for mobile use",
        "Ensure you have a stable internet connection"
      ],
      relatedLinks: [
        { title: "System Requirements", href: "/how-it-works" },
        { title: "Troubleshooting", href: "/help-center" }
      ]
    },
    {
      id: 10,
      title: "Internet connection issues",
      category: "technical",
      content: "What to do when you're experiencing connectivity problems during sessions.",
      steps: [
        "Check your internet speed at speedtest.net",
        "Restart your router if connection is unstable",
        "Move closer to your WiFi router",
        "Try switching to a different network",
        "Contact support if issues persist"
      ],
      tips: [
        "Minimum 5 Mbps upload speed recommended",
        "Use ethernet connection for best stability",
        "Close bandwidth-heavy applications"
      ],
      relatedLinks: [
        { title: "Video Troubleshooting", href: "/help-center" },
        { title: "Contact Support", href: "/contact" }
      ]
    },
    {
      id: 11,
      title: "Notification settings",
      category: "settings",
      content: "Manage how and when you receive notifications from Actually Doing.",
      steps: [
        "Go to Profile > Settings",
        "Navigate to Notifications section",
        "Toggle email notifications on/off",
        "Adjust push notification preferences",
        "Set session reminder timing",
        "Save your preferences"
      ],
      tips: [
        "Enable session reminders to never miss a session",
        "Turn off unnecessary notifications to reduce distractions",
        "Email notifications are sent for important updates"
      ],
      relatedLinks: [
        { title: "Profile Settings", href: "/profile" },
        { title: "Session Reminders", href: "/help-center" }
      ]
    },
    {
      id: 12,
      title: "Getting started checklist",
      category: "getting-started",
      content: "Everything you need to do to get the most out of Actually Doing from day one.",
      steps: [
        "Complete your profile setup",
        "Browse available session types",
        "Book your first focus session",
        "Join a session and meet the community",
        "Set up your notification preferences",
        "Explore advanced features"
      ],
      tips: [
        "Start with shorter sessions to build the habit",
        "Join different session types to find what works",
        "Don't be afraid to ask questions in sessions"
      ],
      relatedLinks: [
        { title: "How It Works", href: "/how-it-works" },
        { title: "Browse Sessions", href: "/sessions" }
      ]
    }
  ];

  const filteredArticles = helpArticles.filter(article => {
    const matchesSearch = article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         article.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "all" || article.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const quickLinks = [
    { title: "Getting Started Guide", href: "/how-it-works", icon: Book, description: "Learn the basics" },
    { title: "Session FAQ", href: "/sessions", icon: Clock, description: "Browse sessions" },
    { title: "Contact Support", href: "/contact", icon: MessageSquare, description: "Get help" },
    { title: "Community Forum", href: "/about", icon: Users, description: "Join discussions" },
    { title: "Profile Settings", href: "/profile", icon: Settings, description: "Customize" },
    { title: "Pricing Plans", href: "/pricing", icon: Shield, description: "View options" },
  ];

  const handleArticleClick = (article: HelpArticle) => {
    setSelectedArticle(article);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedArticle(null);
  };

  return (
    <div className="min-h-screen bg-background">
      <main className="pb-16 px-6">
        <div className="max-w-7xl mx-auto">
          {/* Hero Section */}
          <div className="text-center mb-16">
            <h1 className="text-5xl md:text-6xl font-bold text-foreground mb-6">
              Help Center
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Find answers to your questions and get the most out of Actually Doing.
            </p>
            <p className="text-sm text-muted-foreground mt-4">
              Last updated: {currentDate}
            </p>
          </div>

          {/* Search */}
          <div className="max-w-2xl mx-auto mb-12">
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search for help..."
            />
          </div>

          {/* Quick Links */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
            {quickLinks.map((link, index) => (
              <QuickLinkCard
                key={index}
                title={link.title}
                href={link.href}
                icon={link.icon}
                description={link.description}
              />
            ))}
          </div>

          {/* Categories */}
          <div className="mb-12">
            <CategoryFilter
              categories={categories}
              selectedCategory={selectedCategory}
              onSelect={setSelectedCategory}
            />
          </div>

          {/* Help Articles */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-20">
            {filteredArticles.map((article) => (
              <HelpArticleCard
                key={article.id}
                title={article.title}
                content={article.content}
                category={article.category}
                onReadMore={() => handleArticleClick(article)}
              />
            ))}
          </div>

          {/* Contact Support */}
          <div className="card-ios ios-shadow-lg p-12 bg-gradient-to-br from-ios-blue/5 to-purple-500/5 text-center mb-16">
            <h2 className="text-3xl font-bold text-foreground mb-4">
              Still Need Help?
            </h2>
            <p className="text-foreground/60 mb-8 max-w-xl mx-auto">
              Our support team is here to help you get the most out of Actually Doing.
            </p>
            <a
              href="/contact"
              className="btn-ios btn-primary inline-block text-lg"
            >
              Contact Support
            </a>
          </div>

          {/* FAQ Section */}
          <div className="max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-bold text-foreground mb-12 text-center">
              Frequently Asked Questions
            </h2>
            <div className="space-y-6">
              <div className="card-ios ios-shadow-lg p-6">
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  What is Actually Doing?
                </h3>
                <p className="text-foreground/60">
                  Actually Doing is a focus productivity platform that uses body doubling techniques to help people stay focused and productive. We offer live facilitated sessions where you can work alongside others in a supportive environment.
                </p>
              </div>
              <div className="card-ios ios-shadow-lg p-6">
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  How much does it cost?
                </h3>
                <p className="text-foreground/60">
                  We offer a free tier to get started, as well as premium plans with additional features. Check our <a href="/pricing" className="text-ios-blue hover:underline">pricing page</a> for current plans and pricing.
                </p>
              </div>
              <div className="card-ios ios-shadow-lg p-6">
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  Is my camera required?
                </h3>
                <p className="text-foreground/60">
                  While we encourage camera use for better accountability, it&apos;s not strictly required. You can participate with audio only, but most members find video helps with the body doubling effect.
                </p>
              </div>
              <div className="card-ios ios-shadow-lg p-6">
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  Can I cancel my subscription?
                </h3>
                <p className="text-foreground/60">
                  Yes, you can cancel your subscription at any time from your account settings. Changes take effect at the end of your current billing period.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Article Modal */}
      <HelpArticleModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        article={selectedArticle}
      />
    </div>
  );
}