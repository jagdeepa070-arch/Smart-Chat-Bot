import { useState, useEffect } from "react";
import { QuestionBankItem, Subject } from "../types";
import { SUBJECT_TOPICS } from "../data/curriculum";
import { Search, Plus, Sparkles, BookOpen, User, BookOpenCheck, CheckCircle2, AlertCircle } from "lucide-react";

interface QuestionBankProps {
  userRole: "student" | "teacher" | "admin";
  userName: string;
}

export default function QuestionBank({ userRole, userName }: QuestionBankProps) {
  const [questions, setQuestions] = useState<QuestionBankItem[]>([]);
  const [search, setSearch] = useState("");
  const [selectedSubject, setSelectedSubject] = useState<Subject | "All">("All");
  
  // New Question Form state (for Teachers/Admins)
  const [showAddForm, setShowAddForm] = useState(false);
  const [formSubject, setFormSubject] = useState<Subject>("Science");
  const [formTopic, setFormTopic] = useState("");
  const [formQuestion, setFormQuestion] = useState("");
  const [formAnswer, setFormAnswer] = useState("");
  const [formKeyPoints, setFormKeyPoints] = useState("");
  const [formExample, setFormExample] = useState("");
  const [formDifficulty, setFormDifficulty] = useState<"Easy" | "Medium" | "Hard">("Easy");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const fetchQuestionBank = async () => {
    try {
      const res = await fetch("/api/question-bank");
      const data = await res.json();
      if (data.questions) {
        setQuestions(data.questions);
      }
    } catch (err) {
      console.error("Error loading question bank: ", err);
    }
  };

  useEffect(() => {
    fetchQuestionBank();
  }, []);

  // Set default topic on subject change
  useEffect(() => {
    const topics = SUBJECT_TOPICS[formSubject];
    if (topics && topics.length > 0) {
      setFormTopic(topics[0]);
    }
  }, [formSubject]);

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formQuestion.trim() || !formAnswer.trim()) {
      setErrorMessage("Please fill in both the Question and Answer fields!");
      return;
    }

    setSubmitting(true);
    setErrorMessage("");
    setMessage("");

    const keyPointsArray = formKeyPoints
      ? formKeyPoints.split(",").map((p) => p.trim()).filter(Boolean)
      : ["Concept clarity"];

    try {
      const res = await fetch("/api/question-bank", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: formSubject,
          topic: formTopic,
          question: formQuestion,
          answer: formAnswer,
          keyPoints: keyPointsArray,
          example: formExample,
          difficulty: formDifficulty,
          addedBy: userName || "Teacher Guest"
        })
      });

      if (res.ok) {
        setMessage("🎉 Splendid! Your new question was successfully added to the CBSE Grade 5 bank!");
        // Reset form
        setFormQuestion("");
        setFormAnswer("");
        setFormKeyPoints("");
        setFormExample("");
        // Reload questions
        await fetchQuestionBank();
        setTimeout(() => {
          setShowAddForm(false);
          setMessage("");
        }, 2500);
      } else {
        setErrorMessage("Failed to add question. Please double-check inputs!");
      }
    } catch (err) {
      console.error(err);
      setErrorMessage("Oops! Connection failed. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const filteredQuestions = questions.filter((q) => {
    const matchesSubject = selectedSubject === "All" || q.subject === selectedSubject;
    const matchesSearch =
      q.question.toLowerCase().includes(search.toLowerCase()) ||
      q.answer.toLowerCase().includes(search.toLowerCase()) ||
      q.topic.toLowerCase().includes(search.toLowerCase());
    return matchesSubject && matchesSearch;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
            <BookOpenCheck className="h-7 w-7 text-emerald-500" />
            <span>CBSE Grade 5 Question Bank</span>
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Topic-wise curriculum helper questions reviewed by CBSE educators.
          </p>
        </div>

        {/* Form toggler for Teachers/Admins */}
        {(userRole === "teacher" || userRole === "admin") && (
          <button
            onClick={() => {
              setErrorMessage("");
              setMessage("");
              setShowAddForm(!showAddForm);
            }}
            id="toggle-add-question-form"
            className="flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-extrabold px-4 py-2.5 rounded-2xl shadow-md transition transform active:scale-95 cursor-pointer text-sm"
          >
            <Plus className="h-4.5 w-4.5" />
            <span>Add New CBSE Question</span>
          </button>
        )}
      </div>

      {/* Add New Question Form Overlay/Section */}
      {showAddForm && (
        <div className="bg-gradient-to-br from-emerald-50/50 via-white to-teal-50/50 dark:from-gray-900 dark:to-gray-900 border-2 border-emerald-100 dark:border-emerald-950/80 p-5 rounded-3xl shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-base font-extrabold text-emerald-800 dark:text-emerald-400 flex items-center gap-1.5">
              <Sparkles className="h-5 w-5 animate-pulse" />
              <span>Contribute to CBSE Grade 5 Database</span>
            </h2>
            <button
              onClick={() => setShowAddForm(false)}
              className="text-xs font-bold text-gray-400 hover:text-gray-600"
            >
              Cancel
            </button>
          </div>

          {message && (
            <div className="p-3 bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 rounded-xl text-xs font-bold flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{message}</span>
            </div>
          )}

          {errorMessage && (
            <div className="p-3 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 rounded-xl text-xs font-bold flex items-center gap-1.5">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleAddQuestion} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-extrabold uppercase text-gray-400 dark:text-gray-500 mb-1">
                Subject
              </label>
              <select
                value={formSubject}
                onChange={(e) => setFormSubject(e.target.value as Subject)}
                className="w-full text-xs font-bold text-gray-800 dark:text-gray-200 bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl px-3 py-2"
              >
                <option value="Science">Science</option>
                <option value="Mathematics">Mathematics</option>
                <option value="English">English</option>
                <option value="Social Science">Social Science</option>
                <option value="Hindi">Hindi</option>
                <option value="Computer Science">Computer Science</option>
                <option value="General Knowledge">General Knowledge</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase text-gray-400 dark:text-gray-500 mb-1">
                Topic
              </label>
              <select
                value={formTopic}
                onChange={(e) => setFormTopic(e.target.value)}
                className="w-full text-xs font-bold text-gray-800 dark:text-gray-200 bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl px-3 py-2"
              >
                {SUBJECT_TOPICS[formSubject]?.map((topic) => (
                  <option key={topic} value={topic}>
                    {topic}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-extrabold uppercase text-gray-400 dark:text-gray-500 mb-1">
                Curriculum Question
              </label>
              <input
                type="text"
                placeholder="e.g. How does the liver help our stomach digest food?"
                value={formQuestion}
                onChange={(e) => setFormQuestion(e.target.value)}
                className="w-full text-xs font-bold text-gray-800 dark:text-gray-200 bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl px-3 py-2"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-extrabold uppercase text-gray-400 dark:text-gray-500 mb-1">
                Simple Answer (Suitable for 10-11 year olds)
              </label>
              <textarea
                placeholder="Provide a clear, age-appropriate, simple answer."
                value={formAnswer}
                onChange={(e) => setFormAnswer(e.target.value)}
                rows={3}
                className="w-full text-xs font-bold text-gray-800 dark:text-gray-200 bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase text-gray-400 dark:text-gray-500 mb-1">
                Key Points (Comma separated)
              </label>
              <input
                type="text"
                placeholder="point 1, point 2, point 3"
                value={formKeyPoints}
                onChange={(e) => setFormKeyPoints(e.target.value)}
                className="w-full text-xs font-bold text-gray-800 dark:text-gray-200 bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase text-gray-400 dark:text-gray-500 mb-1">
                Everyday Life Example
              </label>
              <input
                type="text"
                placeholder="e.g. Just like a garbage filter..."
                value={formExample}
                onChange={(e) => setFormExample(e.target.value)}
                className="w-full text-xs font-bold text-gray-800 dark:text-gray-200 bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase text-gray-400 dark:text-gray-500 mb-1">
                Difficulty Level
              </label>
              <select
                value={formDifficulty}
                onChange={(e) => setFormDifficulty(e.target.value as "Easy" | "Medium" | "Hard")}
                className="w-full text-xs font-bold text-gray-800 dark:text-gray-200 bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl px-3 py-2"
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                disabled={submitting}
                id="submit-question-button"
                className="w-full py-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-extrabold rounded-xl text-xs shadow-sm transition transform active:scale-95"
              >
                {submitting ? "Adding..." : "Publish to Question Bank! 🚀"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="flex-1 relative">
          <input
            type="text"
            placeholder="Search questions, topics, or explanations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-900 dark:text-white rounded-2xl font-bold text-xs focus:outline-none focus:ring-2 focus:ring-rose-400"
          />
          <Search className="absolute left-3.5 top-3.5 text-gray-400 h-4.5 w-4.5" />
        </div>

        <select
          value={selectedSubject}
          onChange={(e) => setSelectedSubject(e.target.value as any)}
          className="px-4 py-2.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-900 dark:text-white rounded-2xl font-bold text-xs focus:outline-none"
        >
          <option value="All">All Subjects</option>
          <option value="Science">Science</option>
          <option value="Mathematics">Mathematics</option>
          <option value="English">English</option>
          <option value="Social Science">Social Science</option>
          <option value="Hindi">Hindi</option>
          <option value="Computer Science">Computer Science</option>
          <option value="General Knowledge">General Knowledge</option>
        </select>
      </div>

      {/* Search results list */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredQuestions.length === 0 ? (
          <div className="col-span-2 text-center py-10 text-gray-500">
            No matching CBSE questions found. Adjust filters or try searching for another topic!
          </div>
        ) : (
          filteredQuestions.map((q) => (
            <div
              key={q.id}
              className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-5 rounded-3xl shadow-sm space-y-3 relative overflow-hidden"
            >
              <div className="flex justify-between items-start gap-2">
                <span className="text-[10px] font-extrabold tracking-widest uppercase bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400 px-2 py-0.5 rounded-full">
                  {q.subject}
                </span>
                <span className={`text-[10px] font-extrabold tracking-widest uppercase px-2 py-0.5 rounded-full ${
                  q.difficulty === "Easy"
                    ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400"
                    : q.difficulty === "Medium"
                    ? "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400"
                    : "bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400"
                }`}>
                  {q.difficulty}
                </span>
              </div>

              <div>
                <span className="block text-[10px] text-gray-400 dark:text-gray-500 font-bold uppercase tracking-wider">
                  Topic: {q.topic}
                </span>
                <h3 className="font-extrabold text-sm text-gray-900 dark:text-white mt-0.5">
                  Q: {q.question}
                </h3>
              </div>

              <div className="p-3.5 bg-gray-50 dark:bg-gray-950 rounded-2xl border border-gray-100 dark:border-gray-800/60">
                <span className="block text-[9px] font-extrabold text-indigo-500 uppercase tracking-widest mb-1">
                  Answer:
                </span>
                <p className="text-xs text-gray-700 dark:text-gray-300 font-bold leading-relaxed">
                  {q.answer}
                </p>
              </div>

              {q.example && (
                <div className="p-3 bg-amber-50/20 dark:bg-amber-950/10 rounded-2xl border border-amber-100/50 dark:border-amber-900/10">
                  <span className="block text-[9px] font-extrabold text-amber-600 dark:text-amber-400 uppercase tracking-widest mb-0.5">
                    Example:
                  </span>
                  <p className="text-xs italic text-gray-600 dark:text-gray-400 font-medium leading-relaxed">
                    "{q.example}"
                  </p>
                </div>
              )}

              <div className="flex justify-between items-center text-[10px] font-semibold text-gray-400 dark:text-gray-500 border-t border-gray-50 dark:border-gray-800 pt-2">
                <div className="flex items-center gap-1">
                  <User className="h-3 w-3" />
                  <span>Added by: {q.addedBy}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
