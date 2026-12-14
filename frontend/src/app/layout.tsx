import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/contexts/AuthContext";
import { ToastProvider } from "@/contexts/ToastContext";
import { ThemeProvider } from "@/components/ThemeProvider";
import FaviconHead from "@/components/FaviconHead";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Actually Doing | Body Doubling & Virtual Co-working for Focus",
  description: "Get into flow and beat procrastination with online body doubling. Daily focus sessions with built-in accountability, expert facilitation and friendly community.",
  keywords: ["body doubling", "focus", "ADHD", "productivity", "virtual co-working", "flow state"],
  authors: [{ name: "Actually Doing" }],
  openGraph: {
    title: "Actually Doing | Body Doubling & Virtual Co-working for Focus",
    description: "Get into flow and beat procrastination with online body doubling.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <ToastProvider>
            <AuthProvider>
              <FaviconHead />
              <Navbar />
              <main className="min-h-screen pt-20">
                {children}
              </main>
              <Footer />
            </AuthProvider>
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
