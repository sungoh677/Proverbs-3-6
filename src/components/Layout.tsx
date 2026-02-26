import React, { useEffect, useState } from "react";
import { CheckCircle2, Clock, Activity, Target } from "lucide-react";
import { motion } from "motion/react";

interface LayoutProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  children: React.ReactNode;
}

export function Layout({ activeTab, onTabChange, children }: LayoutProps) {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDark]);

  const tabs = [
    { id: "today", label: "오늘", icon: CheckCircle2 },
    { id: "history", label: "기록", icon: Clock },
    { id: "pattern", label: "패턴", icon: Activity },
    { id: "strategy", label: "전략", icon: Target },
  ];

  return (
    <div className="flex flex-col h-full bg-[var(--color-bg)] text-[var(--color-text)] transition-colors duration-300">
      {/* Header */}
      <header className="px-5 pt-12 pb-4 flex justify-between items-center z-10">
        <h1 className="text-xl font-semibold tracking-tight">3:6</h1>
        <button
          onClick={() => setIsDark(!isDark)}
          className="w-8 h-8 rounded-full bg-[var(--color-card)] border border-[var(--color-border)] flex items-center justify-center shadow-sm transition-colors"
        >
          <div
            className={`w-3 h-3 rounded-full transition-colors ${isDark ? "bg-[#EAEAEA]" : "bg-[#1E2A38]"} opacity-40`}
          />
        </button>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto px-5 pb-24 relative">
        {children}
      </main>

      {/* Bottom Navigation */}
      <nav className="absolute bottom-0 left-0 right-0 bg-[var(--color-bg)]/90 backdrop-blur-md border-t border-[var(--color-border)] pb-safe pt-2 px-6 flex justify-between items-center z-50 h-20 transition-colors duration-300">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className="flex flex-col items-center justify-center w-16 h-12 relative"
            >
              <Icon
                size={22}
                strokeWidth={isActive ? 2.5 : 2}
                className={`mb-1 transition-colors duration-300 ${isActive ? "text-[var(--color-accent)]" : "text-[var(--color-muted)]"}`}
              />
              <span
                className={`text-[10px] font-medium transition-colors duration-300 ${isActive ? "text-[var(--color-text)]" : "text-[var(--color-muted)]"}`}
              >
                {tab.label}
              </span>
              {isActive && (
                <motion.div
                  layoutId="nav-indicator"
                  className="absolute -top-2 w-8 h-1 bg-[var(--color-accent)] rounded-full"
                />
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
