import { useState } from "react";
import { auth, db } from "../lib/firebase";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { Sparkles, GraduationCap, School, ShieldAlert, BookOpen, AlertCircle } from "lucide-react";
import { UserStats } from "../types";

interface AuthScreenProps {
  onAuthSuccess: (user: UserStats) => void;
}

export default function AuthScreen({ onAuthSuccess }: AuthScreenProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState<"student" | "teacher" | "admin">("student");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      if (isLogin) {
        // Sign in
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const uid = userCredential.user.uid;
        const userDocRef = doc(db, "users", uid);
        const userDoc = await getDoc(userDocRef);

        if (userDoc.exists()) {
          onAuthSuccess(userDoc.data() as UserStats);
        } else {
          // Fallback if doc was deleted
          const fallbackUser: UserStats = {
            uid,
            email: userCredential.user.email || email,
            name: userCredential.user.displayName || "Smart Student",
            role: "student",
            streak: 1,
            lastActiveDate: new Date().toLocaleDateString(),
            xp: 20,
            badges: ["🚀"],
            createdAt: new Date().toISOString()
          };
          await setDoc(userDocRef, fallbackUser);
          onAuthSuccess(fallbackUser);
        }
      } else {
        // Sign up
        if (!name.trim()) {
          setError("Please tell us your name first!");
          setLoading(false);
          return;
        }

        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(userCredential.user, { displayName: name });
        const uid = userCredential.user.uid;

        const newUser: UserStats = {
          uid,
          email,
          name,
          role,
          streak: 1,
          lastActiveDate: new Date().toLocaleDateString(),
          xp: 20,
          badges: ["🚀"],
          createdAt: new Date().toISOString()
        };

        await setDoc(doc(db, "users", uid), newUser);
        onAuthSuccess(newUser);
      }
    } catch (err: any) {
      if (err.code === "auth/operation-not-allowed" || err.message?.includes("operation-not-allowed") || err.message?.includes("not-allowed")) {
        console.log("Email provider is not enabled in Firebase Console. Falling back to Local Session.");
        // Fall back immediately to localStorage so the application works seamlessly
        const localUid = "local_" + Math.random().toString(36).substring(2, 11);
        const fallbackUser: UserStats = {
          uid: localUid,
          email: email || "student@smartlearning.local",
          name: name || "Smart Student",
          role: role,
          streak: 1,
          lastActiveDate: new Date().toLocaleDateString(),
          xp: 20,
          badges: ["🚀"],
          createdAt: new Date().toISOString()
        };
        localStorage.setItem("cbse_grade5_user", JSON.stringify(fallbackUser));
        onAuthSuccess(fallbackUser);
        return;
      }

      console.error(err);
      if (err.code === "auth/user-not-found" || err.code === "auth/wrong-password" || err.code === "auth/invalid-credential") {
        setError("Oops! Wrong email or password. Try using one of our Quick Demo accounts below!");
      } else if (err.code === "auth/email-already-in-use") {
        setError("This email is already in use. Please log in instead.");
      } else if (err.code === "auth/weak-password") {
        setError("Password should be at least 6 characters long.");
      } else {
        setError("Something went wrong: " + (err.message || String(err)));
      }
    } finally {
      setLoading(false);
    }
  };

  const loginDemoUser = async (demoRole: "student" | "teacher" | "admin") => {
    setLoading(true);
    setError("");

    const demoEmails = {
      student: "student@smartlearning.cbse",
      teacher: "teacher@smartlearning.cbse",
      admin: "admin@smartlearning.cbse"
    };
    const demoNames = {
      student: "Aarav Sharma",
      teacher: "Teacher Anita",
      admin: "Principal Administrator"
    };
    const demoPassword = "password123";
    const selectedEmail = demoEmails[demoRole];

    try {
      let userCredential;
      try {
        // Try standard sign in first
        userCredential = await signInWithEmailAndPassword(auth, selectedEmail, demoPassword);
      } catch (signInErr: any) {
        if (signInErr.code === "auth/operation-not-allowed" || signInErr.message?.includes("operation-not-allowed")) {
          throw signInErr; // rethrow to be caught by outer catch block
        }
        // If account does not exist, register it automatically to ensure instant workability!
        if (signInErr.code === "auth/user-not-found" || signInErr.code === "auth/invalid-credential") {
          userCredential = await createUserWithEmailAndPassword(auth, selectedEmail, demoPassword);
          await updateProfile(userCredential.user, { displayName: demoNames[demoRole] });
        } else {
          throw signInErr;
        }
      }

      const uid = userCredential.user.uid;
      const userDocRef = doc(db, "users", uid);
      const userDoc = await getDoc(userDocRef);

      let profileData: UserStats;
      if (userDoc.exists()) {
        profileData = userDoc.data() as UserStats;
      } else {
        profileData = {
          uid,
          email: selectedEmail,
          name: demoNames[demoRole],
          role: demoRole,
          streak: 2,
          lastActiveDate: new Date().toLocaleDateString(),
          xp: demoRole === "student" ? 120 : 500,
          badges: demoRole === "student" ? ["🚀", "🌱"] : ["🏆"],
          createdAt: new Date().toISOString()
        };
        await setDoc(userDocRef, profileData);
      }

      onAuthSuccess(profileData);
    } catch (err: any) {
      if (err.code === "auth/operation-not-allowed" || err.message?.includes("operation-not-allowed") || err.message?.includes("not-allowed")) {
        console.log("Demo login: Email provider is not enabled in Firebase. Falling back to Local Demo Session.");
        // Handle gracefully using local guest session
        const localUid = "local_" + demoRole;
        const profileData: UserStats = {
          uid: localUid,
          email: selectedEmail,
          name: demoNames[demoRole],
          role: demoRole,
          streak: 2,
          lastActiveDate: new Date().toLocaleDateString(),
          xp: demoRole === "student" ? 120 : 500,
          badges: demoRole === "student" ? ["🚀", "🌱"] : ["🏆"],
          createdAt: new Date().toISOString()
        };
        localStorage.setItem("cbse_grade5_user", JSON.stringify(profileData));
        onAuthSuccess(profileData);
      } else {
        console.error("Demo login error: ", err);
        setError("Demo access failed. Please try registering a custom account! Details: " + err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-rose-50 to-amber-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 p-4">
      <div className="w-full max-w-lg bg-white dark:bg-gray-900 rounded-3xl shadow-xl border border-gray-100 dark:border-gray-800 p-6 md:p-8 relative overflow-hidden">
        {/* Background blobs for playful child-centric design */}
        <div className="absolute top-[-50px] left-[-50px] w-32 h-32 rounded-full bg-rose-200/40 blur-2xl" />
        <div className="absolute bottom-[-50px] right-[-50px] w-32 h-32 rounded-full bg-indigo-200/40 blur-2xl" />

        {/* Brand Header */}
        <div className="text-center mb-8 relative z-10">
          <div className="inline-flex p-3.5 bg-gradient-to-tr from-rose-400 to-amber-400 rounded-2xl text-white shadow-lg mb-3">
            <Sparkles className="h-8 w-8 animate-spin-slow" />
          </div>
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
            CBSE Grade 5
          </h1>
          <p className="text-rose-600 dark:text-rose-400 font-extrabold tracking-widest text-sm uppercase mt-1">
            Smart Learning Assistant
          </p>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-2">
            Fun interactive lessons, quizzes, videos and question banks customized for 10–11 year olds! 🎒✨
          </p>
        </div>

        {/* Role Selector during Custom Signup */}
        {!isLogin && (
          <div className="mb-6 relative z-10">
            <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 text-center">
              Who are you? Choose your role:
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                id="role-student"
                onClick={() => setRole("student")}
                className={`flex flex-col items-center p-3 rounded-2xl border-2 transition-all ${
                  role === "student"
                    ? "border-rose-400 bg-rose-50/50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-300"
                    : "border-gray-200 dark:border-gray-800 text-gray-500 hover:border-gray-300"
                }`}
              >
                <GraduationCap className="h-6 w-6 mb-1" />
                <span className="text-xs font-bold">Student</span>
              </button>
              <button
                type="button"
                id="role-teacher"
                onClick={() => setRole("teacher")}
                className={`flex flex-col items-center p-3 rounded-2xl border-2 transition-all ${
                  role === "teacher"
                    ? "border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-300"
                    : "border-gray-200 dark:border-gray-800 text-gray-500 hover:border-gray-300"
                }`}
              >
                <School className="h-6 w-6 mb-1" />
                <span className="text-xs font-bold">Teacher</span>
              </button>
              <button
                type="button"
                id="role-admin"
                onClick={() => setRole("admin")}
                className={`flex flex-col items-center p-3 rounded-2xl border-2 transition-all ${
                  role === "admin"
                    ? "border-amber-400 bg-amber-50/50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-300"
                    : "border-gray-200 dark:border-gray-800 text-gray-500 hover:border-gray-300"
                }`}
              >
                <BookOpen className="h-6 w-6 mb-1" />
                <span className="text-xs font-bold">Admin</span>
              </button>
            </div>
          </div>
        )}

        {/* Main Error */}
        {error && (
          <div className="mb-5 p-3.5 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 text-sm font-semibold rounded-2xl flex items-start gap-2 border border-rose-200 dark:border-rose-900/30">
            <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Email/Password Form */}
        <form onSubmit={handleAuth} className="space-y-4 relative z-10">
          {!isLogin && (
            <div>
              <label className="block text-xs font-extrabold uppercase text-gray-400 dark:text-gray-500 mb-1">
                Your Name
              </label>
              <input
                type="text"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-gray-950 dark:text-white font-bold placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-400"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-extrabold uppercase text-gray-400 dark:text-gray-500 mb-1">
              Email Address
            </label>
            <input
              type="email"
              placeholder="e.g. kid@smartlearning.cbse"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-gray-950 dark:text-white font-bold placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-400"
            />
          </div>

          <div>
            <label className="block text-xs font-extrabold uppercase text-gray-400 dark:text-gray-500 mb-1">
              Secret Password
            </label>
            <input
              type="password"
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-gray-950 dark:text-white font-bold placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-400"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            id="auth-submit-button"
            className="w-full bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-600 hover:to-amber-600 text-white font-extrabold py-3.5 px-6 rounded-2xl shadow-lg transition-transform transform active:scale-95 disabled:opacity-50 text-base"
          >
            {loading ? "Magic Loading..." : isLogin ? "Launch Learning Assistant! 🚀" : "Create Account! 🎉"}
          </button>
        </form>

        {/* Switch Between Login/Signup */}
        <div className="text-center mt-5 relative z-10">
          <button
            type="button"
            id="switch-auth-mode"
            onClick={() => setIsLogin(!isLogin)}
            className="text-sm font-bold text-indigo-500 hover:text-indigo-600 dark:text-indigo-400"
          >
            {isLogin ? "Need a custom account? Register here!" : "Already registered? Log in here!"}
          </button>
        </div>

        {/* Firebase Setup Hint Card */}
        <div className="mt-6 p-4 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/30 rounded-2xl relative z-10 text-left">
          <div className="flex gap-2.5 items-start">
            <ShieldAlert className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-bold text-amber-800 dark:text-amber-300">
                🛠️ Firebase Authentication Setup Instructions:
              </h4>
              <p className="text-[11px] text-amber-700 dark:text-amber-400 mt-1 leading-relaxed">
                If you encounter a <code className="bg-amber-100 dark:bg-amber-900 px-1 py-0.5 rounded font-mono font-bold text-amber-900 dark:text-amber-200">auth/operation-not-allowed</code> error, please go to your <strong className="font-extrabold">Firebase Console &gt; Authentication &gt; Sign-in method</strong> and enable the <strong className="font-extrabold">Email/Password</strong> provider.
              </p>
              <p className="text-[11px] text-amber-600 dark:text-amber-500 mt-1">
                (The app automatically falls back to an offline local session if disabled so you can still study/test everything!)
              </p>
            </div>
          </div>
        </div>

        {/* Quick Play / Demo Login section */}
        <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-800 relative z-10 text-center">
          <span className="bg-white dark:bg-gray-900 px-3 py-1 text-xs font-extrabold text-gray-400 dark:text-gray-500 uppercase tracking-wider relative -top-9">
            Quick Playground Accounts
          </span>
          <p className="text-xs text-gray-400 dark:text-gray-500 mb-3 font-semibold">
            Tap a card below to log in instantly with a test profile!
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => loginDemoUser("student")}
              disabled={loading}
              id="demo-student"
              className="flex flex-col items-center justify-center p-3.5 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/20 dark:hover:bg-rose-950/40 rounded-2xl border border-rose-200/50 transition transform active:scale-95 cursor-pointer"
            >
              <GraduationCap className="h-7 w-7 text-rose-500 mb-1" />
              <span className="text-xs font-bold text-rose-700 dark:text-rose-400">Student Demo</span>
            </button>
            <button
              onClick={() => loginDemoUser("teacher")}
              disabled={loading}
              id="demo-teacher"
              className="flex flex-col items-center justify-center p-3.5 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/20 dark:hover:bg-emerald-950/40 rounded-2xl border border-emerald-200/50 transition transform active:scale-95 cursor-pointer"
            >
              <School className="h-7 w-7 text-emerald-500 mb-1" />
              <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">Teacher Demo</span>
            </button>
            <button
              onClick={() => loginDemoUser("admin")}
              disabled={loading}
              id="demo-admin"
              className="flex flex-col items-center justify-center p-3.5 bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/20 dark:hover:bg-amber-950/40 rounded-2xl border border-amber-200/50 transition transform active:scale-95 cursor-pointer"
            >
              <Sparkles className="h-7 w-7 text-amber-500 mb-1" />
              <span className="text-xs font-bold text-amber-700 dark:text-amber-400">Admin Demo</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
