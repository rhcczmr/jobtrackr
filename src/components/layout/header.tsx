"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu,
  X,
  LayoutDashboard,
  PlusCircle,
  FileText,
  BarChart3,
  Bell,
  Trophy,
  Settings,
  Briefcase,
  Clock,
  Calendar,
} from "lucide-react";
import { cn, formatTime, formatShortDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const navItems = [
  { title: "Dashboard", href: "/", icon: LayoutDashboard },
  { title: "Tambah Lamaran", href: "/add", icon: PlusCircle },
  { title: "Semua Lamaran", href: "/applications", icon: FileText },
  { title: "Analytics", href: "/analytics", icon: BarChart3 },
  { title: "Pengingat", href: "/reminders", icon: Bell },
  { title: "Achievement", href: "/achievements", icon: Trophy },
  { title: "Settings", href: "/settings", icon: Settings },
];

const pageTitles: Record<string, string> = {
  "/": "Dashboard",
  "/add": "Tambah Lamaran",
  "/applications": "Semua Lamaran",
  "/analytics": "Analytics",
  "/reminders": "Pengingat",
  "/achievements": "Achievement",
  "/settings": "Settings",
};

export function Header() {
  const [mounted, setMounted] = useState(false);
  const [currentTime, setCurrentTime] = useState<Date | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setMounted(true);
    setCurrentTime(new Date());
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const pageTitle = pageTitles[pathname] || "JobTrackr";

  return (
    <>
      {/* Desktop Header */}
      <header className="sticky top-0 z-30 hidden h-16 items-center justify-between border-b border-border bg-background/80 px-8 backdrop-blur-md lg:flex">
        <h1 className="text-xl font-semibold font-heading">{pageTitle}</h1>

        {/* Clock & Date Widget */}
        {mounted && currentTime && (
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 rounded-lg bg-secondary/50 px-4 py-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                {formatShortDate(currentTime)}
              </span>
            </div>
            <div className="flex items-center gap-2 rounded-lg bg-primary/10 px-4 py-2">
              <Clock className="h-4 w-4 text-primary" />
              <span className="font-mono text-sm text-primary">
                {formatTime(currentTime)}
              </span>
            </div>
          </div>
        )}
      </header>

      {/* Mobile Header */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/80 px-4 backdrop-blur-md lg:hidden">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
            <Briefcase className="h-5 w-5 text-primary" />
          </div>
          <span className="text-xl font-bold font-heading text-gradient">
            JobTrackr
          </span>
        </Link>

        <Button
          variant="ghost"
          size="icon"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? (
            <X className="h-6 w-6" />
          ) : (
            <Menu className="h-6 w-6" />
          )}
        </Button>
      </header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-0 top-16 z-20 border-b border-border bg-card/95 backdrop-blur-xl lg:hidden"
          >
            <nav className="grid grid-cols-2 gap-2 p-4">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                const Icon = item.icon;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-all duration-200",
                      isActive
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:bg-secondary"
                    )}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{item.title}</span>
                  </Link>
                );
              })}
            </nav>

            {/* Mobile Clock */}
            {mounted && currentTime && (
              <div className="flex items-center justify-center gap-4 border-t border-border p-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>{formatShortDate(currentTime)}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-primary">
                  <Clock className="h-4 w-4" />
                  <span className="font-mono">{formatTime(currentTime)}</span>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Overlay for mobile menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-10 bg-black/50 lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}
      </AnimatePresence>
    </>
  );
}