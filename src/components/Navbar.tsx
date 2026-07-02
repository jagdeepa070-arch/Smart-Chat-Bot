import { Flame, Trophy, LogOut, Sun, Moon, Sparkles, BookOpen } from "lucide-react";
import { UserStats } from "../types";

interface NavbarProps {
  user: UserStats | null;
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  onLogout: () => void;
  activeTab: "learn" | "qbank" | "progress";
  setActiveTab: (tab: "learn" | "qbank" | "progress") => void;
}

export default function Navbar({
  user,
  darkMode,
  setDarkMode,
  onLogout,
  activeTab,
  setActiveTab
}: NavbarProps) {
  const getLevel = (xp: number) => {
    return Math.floor(xp / 100) + 1;
  };

  return (
    <nav className="sticky top-0 z-40 w-full border-b border-gray-200 dark:border-gray-800 bg-white/95 dark:bg-gray-900/95 backdrop-blur shadow-sm px-4 py-3">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-3">
        {/* Brand Name */}
        <div className="flex items-center gap-2">
          <div className="p-2 bg-gradient-to-tr from-amber-400 to-rose-500 rounded-xl text-white shadow-md">
            <Sparkles className="h-6 w-6 animate-pulse" />
          </div>
          <div>
            <span className="font-sans font-extrabold text-xl tracking-tight bg-gradient-to-r from-rose-500 via-amber-500 to-emerald-500 bg-clip-text text-transparent">
              CBSE Grade 5
            </span>
            <span className="block text-xs font-mono font-bold text-gray-400 dark:text-gray-500">
              SMART LEARNING ASSISTANT
            </span>
          </div>
        </div>

        {/* Navigation Tabs */}
        {user && (
          <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-xl">
            <button
              id="tab-learn"
              onClick={() => setActiveTab("learn")}
              className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${
                activeTab === "learn"
                  ? "bg-white dark:bg-gray-700 text-rose-600 dark:text-rose-400 shadow-sm"
                  : "text-gray-600 dark:text-gray-300 hover:text-gray-800"
              }`}
            >
              💬 Learn Chat
            </button>
            <button
              id="tab-qbank"
              onClick={() => setActiveTab("qbank")}
              className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${
                activeTab === "qbank"
                  ? "bg-white dark:bg-gray-700 text-emerald-600 dark:text-emerald-400 shadow-sm"
                  : "text-gray-600 dark:text-gray-300 hover:text-gray-800"
              }`}
            >
              📚 Question Bank
            </button>
            <button
              id="tab-progress"
              onClick={() => setActiveTab("progress")}
              className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${
                activeTab === "progress"
                  ? "bg-white dark:bg-gray-700 text-amber-600 dark:text-amber-400 shadow-sm"
                  : "text-gray-600 dark:text-gray-300 hover:text-gray-800"
              }`}
            >
              🏆 Badges & Leaderboard
            </button>
          </div>
        )}

        {/* User Status / Auth Controls */}
        <div className="flex items-center gap-3">
          {user && (
            <div className="flex items-center gap-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/40 px-3 py-1.5 rounded-full">
              {/* Streak */}
              <div className="flex items-center gap-1 text-orange-500 font-bold text-sm">
                <Flame className="h-4.5 w-4.5 fill-current" />
                <span>{user.streak} Days</span>
              </div>
              <div className="h-4 w-[1px] bg-amber-200 dark:bg-amber-800" />
              {/* XP & Level */}
              <div className="flex items-center gap-1 text-amber-600 dark:text-amber-400 font-extrabold text-sm">
                <Trophy className="h-4.5 w-4.5" />
                <span>Lv. {getLevel(user.xp)} ({user.xp} XP)</span>
              </div>
            </div>
          )}

          {/* Theme Toggle */}
          <button
            id="theme-toggle"
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition"
          >
            {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>

          {user && (
            <button
              id="logout-button"
              onClick={onLogout}
              className="p-2 text-rose-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-xl transition"
              title="Logout"
            >
              <LogOut className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}
