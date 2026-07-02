import { useState, useEffect } from "react";
import { auth, db } from "./lib/firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { UserStats, Message, Subject, AssistantResponse } from "./types";
import Navbar from "./components/Navbar";
import AuthScreen from "./components/AuthScreen";
import SubjectSelector from "./components/SubjectSelector";
import ChatWindow from "./components/ChatWindow";
import QuestionBank from "./components/QuestionBank";
import ProgressPanel from "./components/ProgressPanel";
import { Sparkles, GraduationCap } from "lucide-react";

export default function App() {
  const [user, setUser] = useState<UserStats | null>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem("theme") === "dark";
  });

  const [activeTab, setActiveTab] = useState<"learn" | "qbank" | "progress">("learn");

  // Chat parameters
  const [selectedSubject, setSelectedSubject] = useState<Subject>("Science");
  const [selectedTopic, setSelectedTopic] = useState("Photosynthesis & Plant Life");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);

  // Apply Tailwind dark mode class to HTML element
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [darkMode]);

  // Auth State Listener
  useEffect(() => {
    // Check if there is a local storage fallback user first
    const localUserStr = localStorage.getItem("cbse_grade5_user");
    if (localUserStr) {
      try {
        const localUser = JSON.parse(localUserStr) as UserStats;
        setUser(localUser);
        setAuthChecking(false);
        return;
      } catch (e) {
        console.error("Local user parse error", e);
      }
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Load user profile from Firestore
        try {
          const userDocRef = doc(db, "users", firebaseUser.uid);
          const userDoc = await getDoc(userDocRef);
          if (userDoc.exists()) {
            const profileData = userDoc.data() as UserStats;
            
            // Increment/handle active streak count
            const todayStr = new Date().toLocaleDateString();
            if (profileData.lastActiveDate !== todayStr) {
              const lastActive = new Date(profileData.lastActiveDate);
              const yesterday = new Date();
              yesterday.setDate(yesterday.getDate() - 1);
              
              let newStreak = profileData.streak || 1;
              if (lastActive.toLocaleDateString() === yesterday.toLocaleDateString()) {
                newStreak += 1;
              } else if (lastActive.toLocaleDateString() !== todayStr) {
                newStreak = 1; // Reset streak if missed a day
              }

              const updatedProfile = {
                ...profileData,
                streak: newStreak,
                lastActiveDate: todayStr
              };
              await updateDoc(userDocRef, {
                streak: newStreak,
                lastActiveDate: todayStr
              });
              setUser(updatedProfile);
            } else {
              setUser(profileData);
            }
          } else {
            // Document does not exist yet
            const defaultUser: UserStats = {
              uid: firebaseUser.uid,
              email: firebaseUser.email || "",
              name: firebaseUser.displayName || "Smart Student",
              role: "student",
              streak: 1,
              lastActiveDate: new Date().toLocaleDateString(),
              xp: 20,
              badges: ["🚀"],
              createdAt: new Date().toISOString()
            };
            await setDoc(userDocRef, defaultUser);
            setUser(defaultUser);
          }
        } catch (err) {
          console.error("Firestore loading profile error: ", err);
          // Fallback if network or Firestore blocked
          const defaultUser: UserStats = {
            uid: firebaseUser.uid,
            email: firebaseUser.email || "",
            name: firebaseUser.displayName || "Smart Student",
            role: "student",
            streak: 1,
            lastActiveDate: new Date().toLocaleDateString(),
            xp: 20,
            badges: ["🚀"],
            createdAt: new Date().toISOString()
          };
          setUser(defaultUser);
        }
      } else {
        const fallbackStr = localStorage.getItem("cbse_grade5_user");
        if (fallbackStr) {
          try {
            setUser(JSON.parse(fallbackStr));
          } catch {
            setUser(null);
          }
        } else {
          setUser(null);
        }
      }
      setAuthChecking(false);
    });

    return () => unsubscribe();
  }, []);

  // Update student XP in real time
  const addXP = async (amount: number) => {
    if (!user) return;
    const newXP = (user.xp || 0) + amount;
    const updatedBadges = [...user.badges];

    // Check level up or badge unlocking
    if (newXP >= 50 && !updatedBadges.includes("🔢") && selectedSubject === "Mathematics") {
      updatedBadges.push("🔢"); // Math Wizard badge
    }
    if (newXP >= 100 && !updatedBadges.includes("🌱") && selectedSubject === "Science") {
      updatedBadges.push("🌱"); // Science Star badge
    }
    if (newXP >= 150 && !updatedBadges.includes("🔥") && user.streak >= 3) {
      updatedBadges.push("🔥"); // 3-Day Champ badge
    }
    if (newXP >= 300 && !updatedBadges.includes("🏆")) {
      updatedBadges.push("🏆"); // Knowledge Master badge
    }

    const updatedUser = {
      ...user,
      xp: newXP,
      badges: updatedBadges
    };

    // If local storage fallback user is logged in
    if (localStorage.getItem("cbse_grade5_user") || user.uid.startsWith("local_")) {
      localStorage.setItem("cbse_grade5_user", JSON.stringify(updatedUser));
      setUser(updatedUser);
      return;
    }

    try {
      const userDocRef = doc(db, "users", user.uid);
      await updateDoc(userDocRef, {
        xp: newXP,
        badges: updatedBadges
      });

      setUser(updatedUser);
    } catch (err) {
      console.error("Error updating XP in Firestore, backing up to local session:", err);
      localStorage.setItem("cbse_grade5_user", JSON.stringify(updatedUser));
      setUser(updatedUser);
    }
  };

  const handleLogout = async () => {
    try {
      localStorage.removeItem("cbse_grade5_user");
      await signOut(auth);
      setMessages([]);
      setUser(null);
    } catch (err) {
      console.error("Logout error:", err);
      setUser(null);
    }
  };

  const handleAskQuestion = async (text: string) => {
    if (!user) return;

    // 1. Add student message to list immediately
    const userMsg: Message = {
      id: "student_" + Date.now(),
      sender: "user",
      content: text,
      timestamp: new Date().toLocaleTimeString()
    };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      // 2. Fetch educational response from the custom server API
      const res = await fetch("/api/learn", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: selectedSubject,
          topic: selectedTopic,
          question: text,
          chatHistory: messages.slice(-4) // Send last 4 messages for conversational context
        })
      });

      if (res.ok) {
        const data: AssistantResponse = await res.json();
        const aiMsg: Message = {
          id: "assistant_" + Date.now(),
          sender: "ai",
          content: data.answer,
          timestamp: new Date().toLocaleTimeString(),
          structuredData: data
        };

        setMessages((prev) => [...prev, aiMsg]);
        // Award XP for asking a smart question!
        await addXP(20);
      } else {
        const errorData = await res.json();
        throw new Error(errorData.error || "Server error");
      }
    } catch (err: any) {
      console.error("Ask question fetch error: ", err);
      const errMsg: Message = {
        id: "assistant_error_" + Date.now(),
        sender: "ai",
        content: "Oh snap! ⚡ My study gears got stuck for a second. Please make sure your internet is working and try asking your question again!",
        timestamp: new Date().toLocaleTimeString()
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleQuizCompleted = async (score: number, total: number) => {
    if (!user) return;
    // Award 15 XP for every correct MCQ answer
    const earnedXp = score * 15;
    if (earnedXp > 0) {
      await addXP(earnedXp);
    }
  };

  if (authChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-rose-50 to-amber-50 dark:from-gray-950 dark:to-gray-900 text-center">
        <div className="space-y-4">
          <div className="p-4 bg-rose-500 text-white rounded-3xl inline-flex animate-bounce">
            <GraduationCap className="h-10 w-10" />
          </div>
          <h2 className="text-xl font-extrabold text-gray-800 dark:text-gray-200 animate-pulse">
            Getting your desk ready... Welcome to class!
          </h2>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen onAuthSuccess={(profile) => setUser(profile)} />;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-950 dark:text-gray-100 flex flex-col transition-colors duration-200">
      
      {/* Top Navigation Panel */}
      <Navbar
        user={user}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        onLogout={handleLogout}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 space-y-6">
        
        {/* Banner with greeting */}
        <div className="bg-gradient-to-r from-rose-500 via-amber-400 to-emerald-500 p-[2px] rounded-3xl shadow-sm">
          <div className="bg-white dark:bg-gray-900 px-5 py-4 rounded-[22px] flex flex-col sm:flex-row justify-between items-center gap-4">
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-rose-500 flex items-center gap-1">
                <Sparkles className="h-3.5 w-3.5" />
                <span>My Classroom Dashboard</span>
              </span>
              <h1 className="text-xl font-extrabold text-gray-900 dark:text-white mt-1">
                Hello, {user.name}! Ready to explore something amazing today? 🎓📚
              </h1>
            </div>
            <div className="text-right">
              <span className="text-xs font-mono font-bold text-gray-400">
                CBSE Grade 5 Smart Assistant v1.2
              </span>
            </div>
          </div>
        </div>

        {/* Tab content renderer */}
        {activeTab === "learn" && (
          <div className="space-y-6">
            {/* Subject and Topic selection */}
            <SubjectSelector
              selectedSubject={selectedSubject}
              setSelectedSubject={setSelectedSubject}
              selectedTopic={selectedTopic}
              setSelectedTopic={setSelectedTopic}
              onAskSample={handleAskQuestion}
            />

            {/* Smart Learning Chat Window */}
            <ChatWindow
              messages={messages}
              loading={loading}
              onSendMessage={handleAskQuestion}
              subject={selectedSubject}
              topic={selectedTopic}
              onQuizCompleted={handleQuizCompleted}
            />
          </div>
        )}

        {activeTab === "qbank" && (
          <QuestionBank userRole={user.role} userName={user.name} />
        )}

        {activeTab === "progress" && (
          <ProgressPanel user={user} />
        )}

      </main>

      {/* Footer credits */}
      <footer className="border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 py-4 text-center text-xs font-bold text-gray-400 tracking-wider">
        <span>© 2026 CBSE Grade 5 Smart Learning Assistant. Dedicated to fun learning!</span>
      </footer>

    </div>
  );
}
