"use client";

import { useState } from "react";
import Link from "next/link";
import { Calendar, User, ArrowRight, Search } from "lucide-react";

export default function BlogPage() {
  const currentDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const categories = ["all", "ADHD & Focus", "Productivity Science", "Community Stories", "App Updates"];

  const blogPosts = [
    {
      id: 1,
      title: "Why Body Doubling Works for ADHD: The Neuroscience Explained",
      excerpt: "Research shows that body doubling can increase task completion rates by 40% for people with ADHD. Here's the science behind why having a work buddy changes everything.",
      author: "Dr. Jordan Lee",
      date: "2024-12-01",
      category: "ADHD & Focus",
      readTime: "8 min read",
      image: "🧠",
    },
    {
      id: 2,
      title: "From ADHD Paralysis to 6-Hour Deep Work Sessions",
      excerpt: "Sarah struggled with executive dysfunction for years. Here's how she used virtual body doubling to transform her work habits and finally launch her business.",
      author: "Sarah Mitchell",
      date: "2024-11-28",
      category: "Community Stories",
      readTime: "6 min read",
      image: "💪",
    },
    {
      id: 3,
      title: "5 Remote Work Hacks That Saved My Focus During Pandemic Times",
      excerpt: "When my home office became my everything, focus disappeared. These body doubling techniques helped me reclaim productivity without burning out.",
      author: "Alex Rivera",
      date: "2024-11-20",
      category: "Productivity Science",
      readTime: "5 min read",
      image: "🏠",
    },
    {
      id: 4,
      title: "New Feature: Scheduled Sessions for Consistent Routines",
      excerpt: "We heard you loud and clear. Now you can book recurring focus sessions to build the consistent routines that make ADHD management easier.",
      author: "Team Body Doubling",
      date: "2024-11-15",
      category: "App Updates",
      readTime: "4 min read",
      image: "🚀",
    },
    {
      id: 5,
      title: "The Psychology of Silent Co-working: Why It's Different from Zoom",
      excerpt: "Unlike video calls where you're expected to engage, silent co-working taps into a different social mechanism. Here's what the research says.",
      author: "Dr. Jordan Lee",
      date: "2024-11-10",
      category: "Productivity Science",
      readTime: "7 min read",
      image: "🔬",
    },
    {
      id: 6,
      title: "ADHD-Friendly Work Environments: What the Research Actually Says",
      excerpt: "Forget the productivity hacks. Real ADHD management requires understanding your unique brain. Here's evidence-based guidance on creating focus environments.",
      author: "Dr. Jordan Lee",
      date: "2024-11-05",
      category: "ADHD & Focus",
      readTime: "9 min read",
      image: "📚",
    },
    {
      id: 7,
      title: "How Our Community Tripled Their Productivity: 3 Real Stories",
      excerpt: "Three users share their journeys from constant distraction to consistent focus. No productivity porn – just real results from regular body doubling sessions.",
      author: "Marcus Chen",
      date: "2024-10-28",
      category: "Community Stories",
      readTime: "8 min read",
      image: "📈",
    },
    {
      id: 8,
      title: "The Dopamine Trap: Why Social Media Kills ADHD Focus",
      excerpt: "Understanding the dopamine reward system is key to managing ADHD distractions. Here's how body doubling provides healthier dopamine hits.",
      author: "Dr. Jordan Lee",
      date: "2024-10-20",
      category: "ADHD & Focus",
      readTime: "7 min read",
      image: "🎯",
    },
    {
      id: 9,
      title: "Morning vs. Evening Sessions: Finding Your ADHD Chronotype",
      excerpt: "Not everyone functions best at 9 AM. Learn how to identify your optimal focus windows and schedule body doubling sessions accordingly.",
      author: "Emma Thompson",
      date: "2024-10-15",
      category: "Productivity Science",
      readTime: "6 min read",
      image: "⏰",
    },
  ];

  const filteredPosts = blogPosts.filter(post => {
    const matchesSearch = post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         post.excerpt.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "all" || post.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-background">
      <main className="pb-16 px-6">
        <div className="max-w-7xl mx-auto">
          {/* Hero Section */}
          <div className="text-center mb-16">
            <h1 className="text-5xl md:text-6xl font-bold text-foreground mb-6">
              Body Doubling Blog
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Real stories, ADHD insights, and productivity science from the body doubling community. Learn how virtual co-working can transform your focus.
            </p>
            <p className="text-sm text-muted-foreground mt-4">
              Last updated: {currentDate}
            </p>
          </div>

          {/* Search and Filter */}
          <div className="mb-12">
            <div className="flex flex-col md:flex-row gap-4 mb-8">
              <div className="relative flex-1">
                <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search articles..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="input-ios pl-12"
                />
              </div>
            </div>
            
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    selectedCategory === category
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Blog Posts Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20">
            {filteredPosts.map((post) => (
              <article key={post.id} className="card-ios ios-shadow-lg overflow-hidden">
                <div className="h-48 bg-gradient-to-br from-primary/10 to-purple-500/10 flex items-center justify-center text-6xl">
                  {post.image}
                </div>
                <div className="p-6">
                  <div className="flex items-center gap-4 mb-4 text-sm text-muted-foreground">
                    <span className="px-3 py-1 rounded-full bg-primary/10 text-primary">
                      {post.category}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar size={14} />
                      {new Date(post.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </span>
                    <span>{post.readTime}</span>
                  </div>
                  <Link href={`/blog/${post.id}`}>
                    <h2 className="text-xl font-bold text-foreground mb-3 hover:text-primary transition-colors cursor-pointer">
                      {post.title}
                    </h2>
                  </Link>
                  <p className="text-muted-foreground mb-4 line-clamp-3">
                    {post.excerpt}
                  </p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <User size={16} className="text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">{post.author}</span>
                    </div>
                    <Link
                      href={`/blog/${post.id}`}
                      className="text-primary hover:underline flex items-center gap-1 text-sm font-medium"
                    >
                      Read more <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Newsletter Section */}
          <div className="card-ios ios-shadow-lg p-12 bg-gradient-to-br from-primary/5 to-purple-500/5 text-center">
            <h2 className="text-3xl font-bold text-foreground mb-4">
              Get Weekly Focus Tips
            </h2>
            <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
              Join 15,000+ people getting practical ADHD strategies, body doubling insights, and productivity science delivered to their inbox every Sunday.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
              <input
                type="email"
                placeholder="Enter your email"
                className="input-ios flex-1"
              />
              <button className="btn-ios btn-primary whitespace-nowrap">
                Subscribe
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}