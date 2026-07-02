import { UserStats } from "../types";
import { ACHIEVEMENT_BADGES } from "../data/curriculum";
import { Award, Trophy, Flame, Star, Compass, CheckCircle2, ShieldCheck, Heart } from "lucide-react";

interface ProgressPanelProps {
  user: UserStats;
}

export default function ProgressPanel({ user }: ProgressPanelProps) {
  const getLevel = (xp: number) => {
    return Math.floor(xp / 100) + 1;
  };

  const currentLevel = getLevel(user.xp);
  const nextLevelXpNeeded = currentLevel * 100;
  const currentLevelXpStart = (currentLevel - 1) * 100;
  const currentProgressXp = user.xp - currentLevelXpStart;
  const progressPercent = Math.min(Math.round((currentProgressXp / 100) * 100), 100);

  // Simulated classroom leaderboard
  const leaderBoard = [
    { name: "Aarav Sharma (You)", xp: user.xp, role: "Student", ranking: 1, streak: user.streak, badge: "🚀" },
    { name: "Vihaan Patel", xp: 260, role: "Student", ranking: 2, streak: 5, badge: "🌱" },
    { name: "Ananya Iyer", xp: 190, role: "Student", ranking: 3, streak: 3, badge: "🔢" },
    { name: "Sai Reddy", xp: 140, role: "Student", ranking: 4, streak: 2, badge: "📝" },
    { name: "Diya Mehra", xp: 80, role: "Student", ranking: 5, streak: 1, badge: "🎯" }
  ].sort((a, b) => b.xp - a.xp);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* 1. Classroom Scoreboard / Leaderboard */}
      <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-5 rounded-3xl shadow-sm space-y-4 lg:col-span-1">
        <h2 className="text-base font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
          <Trophy className="h-5 w-5 text-amber-500 animate-pulse" />
          <span>Class 5-A Leaderboard</span>
        </h2>
        <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
          Keep studying, answering quizzes, and adding questions to climb the scoreboard! 🎒✨
        </p>

        <div className="space-y-2">
          {leaderBoard.map((student, index) => {
            const isSelf = student.name.includes("You");
            return (
              <div
                key={index}
                className={`flex items-center justify-between p-3 rounded-2xl border-2 transition ${
                  isSelf
                    ? "border-amber-400 bg-amber-50/20 dark:bg-amber-950/20 shadow-sm"
                    : "border-gray-50 dark:border-gray-800/60 bg-white dark:bg-gray-900"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className={`h-6 w-6 rounded-full flex items-center justify-center font-extrabold text-xs ${
                    index === 0
                      ? "bg-amber-400 text-white"
                      : index === 1
                      ? "bg-gray-300 text-gray-800"
                      : index === 2
                      ? "bg-amber-600 text-white"
                      : "bg-gray-100 dark:bg-gray-800 text-gray-500"
                  }`}>
                    {index + 1}
                  </span>
                  <div>
                    <span className="text-xs font-bold text-gray-800 dark:text-gray-200 block">
                      {student.name}
                    </span>
                    <span className="text-[9px] font-extrabold text-gray-400 uppercase">
                      STREAK: {student.streak} 🔥
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-extrabold text-amber-600 dark:text-amber-400">
                    {student.xp} XP
                  </span>
                  <span className="text-sm">{student.badge}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Achievements and Badges */}
      <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-5 rounded-3xl shadow-sm space-y-4 lg:col-span-2">
        <h2 className="text-base font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
          <Award className="h-5 w-5 text-rose-500" />
          <span>My Achievements and Badges ({user.badges.length})</span>
        </h2>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Complete smart learning activities to unlock spectacular badges!
        </p>

        {/* Level and XP progress bar */}
        <div className="bg-gray-50 dark:bg-gray-950 p-4 rounded-2xl border border-gray-100 dark:border-gray-800 space-y-3">
          <div className="flex justify-between items-center">
            <div>
              <span className="text-xs font-extrabold text-rose-500 uppercase tracking-widest block">
                Study Progress
              </span>
              <h3 className="text-base font-extrabold text-gray-900 dark:text-white">
                Grade Level {currentLevel}
              </h3>
            </div>
            <div className="text-right">
              <span className="text-xs font-extrabold text-amber-600 dark:text-amber-400 block">
                {user.xp} XP Total
              </span>
              <span className="text-[10px] font-bold text-gray-400 uppercase">
                {nextLevelXpNeeded - user.xp} XP to Level {currentLevel + 1}
              </span>
            </div>
          </div>

          {/* Progress slider bar */}
          <div className="w-full bg-gray-200 dark:bg-gray-800 rounded-full h-3 overflow-hidden">
            <div
              className="bg-gradient-to-r from-rose-500 to-amber-400 h-full rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <div className="flex justify-between text-[10px] font-bold text-gray-400 uppercase">
            <span>{currentLevelXpStart} XP</span>
            <span>{progressPercent}% Complete</span>
            <span>{nextLevelXpNeeded} XP</span>
          </div>
        </div>

        {/* Badges Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          {ACHIEVEMENT_BADGES.map((badge) => {
            const hasUnlocked = user.xp >= badge.xpRequired;
            return (
              <div
                key={badge.id}
                className={`flex items-start gap-3 p-3 rounded-2xl border-2 transition ${
                  hasUnlocked
                    ? "border-emerald-200 bg-emerald-50/20 dark:border-emerald-950/40 dark:bg-emerald-950/10"
                    : "border-gray-100 dark:border-gray-800/60 bg-gray-50/40 dark:bg-gray-950/40 opacity-50"
                }`}
              >
                <span className="text-3xl p-1 bg-white dark:bg-gray-800 rounded-xl shadow-sm">
                  {badge.icon}
                </span>
                <div>
                  <h4 className="text-xs font-extrabold text-gray-800 dark:text-gray-200 flex items-center gap-1.5">
                    <span>{badge.name}</span>
                    {hasUnlocked ? (
                      <span className="text-[10px] font-extrabold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400 px-1.5 py-0.2 rounded-full">
                        UNLOCKED
                      </span>
                    ) : (
                      <span className="text-[10px] font-extrabold bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400 px-1.5 py-0.2 rounded-full">
                        {badge.xpRequired} XP
                      </span>
                    )}
                  </h4>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
                    {badge.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
