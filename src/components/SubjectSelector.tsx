import { Subject } from "../types";
import { SUBJECT_TOPICS, SUBJECT_COLORS, SAMPLE_QUESTIONS } from "../data/curriculum";
import { BookOpen, HelpCircle, Flame, Star, Award, Search, Sparkles } from "lucide-react";

interface SubjectSelectorProps {
  selectedSubject: Subject;
  setSelectedSubject: (subj: Subject) => void;
  selectedTopic: string;
  setSelectedTopic: (topic: string) => void;
  onAskSample: (question: string) => void;
}

export default function SubjectSelector({
  selectedSubject,
  setSelectedSubject,
  selectedTopic,
  setSelectedTopic,
  onAskSample
}: SubjectSelectorProps) {
  const subjects: Subject[] = [
    "Science",
    "Mathematics",
    "English",
    "Social Science",
    "Hindi",
    "Computer Science",
    "General Knowledge"
  ];

  const emojis: Record<Subject, string> = {
    Science: "🌱🔬",
    Mathematics: "🔢📐",
    English: "✍️📚",
    "Social Science": "🌍🗺️",
    Hindi: "🕉️📝",
    "Computer Science": "💻🤖",
    "General Knowledge": "🏆🧠"
  };

  const handleSubjectChange = (subject: Subject) => {
    setSelectedSubject(subject);
    const topics = SUBJECT_TOPICS[subject];
    setSelectedTopic(topics[0]);
  };

  const currentTopics = SUBJECT_TOPICS[selectedSubject];
  const activeColor = SUBJECT_COLORS[selectedSubject];

  return (
    <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-3xl p-5 shadow-sm space-y-5">
      {/* Choose Subject Grid */}
      <div>
        <h2 className="text-base font-extrabold text-gray-800 dark:text-gray-200 mb-3 flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-rose-500" />
          <span>1. Pick your Subject:</span>
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
          {subjects.map((subj) => {
            const colors = SUBJECT_COLORS[subj];
            const isSelected = selectedSubject === subj;
            return (
              <button
                key={subj}
                id={`subject-${subj.replace(/\s+/g, "-")}`}
                onClick={() => handleSubjectChange(subj)}
                className={`flex flex-col items-center justify-center p-3 rounded-2xl border-2 transition text-center cursor-pointer ${
                  isSelected
                    ? "border-rose-400 bg-rose-50/20 dark:bg-rose-950/20 shadow-sm"
                    : "border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-950 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <span className="text-2xl mb-1">{emojis[subj]}</span>
                <span className="text-xs font-extrabold text-gray-800 dark:text-gray-300">
                  {subj}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Choose Topic Drops/Chips */}
        <div className="space-y-2">
          <h2 className="text-base font-extrabold text-gray-800 dark:text-gray-200 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-emerald-500" />
            <span>2. Choose the Topic:</span>
          </h2>
          <div className="relative">
            <select
              id="topic-select"
              value={selectedTopic}
              onChange={(e) => setSelectedTopic(e.target.value)}
              className="w-full text-sm font-bold text-gray-800 dark:text-gray-200 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-2xl px-4 py-3 appearance-none focus:outline-none focus:ring-2 focus:ring-rose-400"
            >
              {currentTopics.map((topic) => (
                <option key={topic} value={topic}>
                  📘 {topic}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-500">
              ▼
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {currentTopics.map((topic) => {
              const isSelected = selectedTopic === topic;
              return (
                <button
                  key={topic}
                  onClick={() => setSelectedTopic(topic)}
                  className={`text-[11px] font-bold px-2.5 py-1 rounded-full transition ${
                    isSelected
                      ? "bg-rose-500 text-white shadow-sm"
                      : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200"
                  }`}
                >
                  {topic}
                </button>
              );
            })}
          </div>
        </div>

        {/* Practice Questions */}
        <div className="space-y-2">
          <h2 className="text-base font-extrabold text-gray-800 dark:text-gray-200 flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-amber-500" />
            <span>Stuck? Try standard questions:</span>
          </h2>
          <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1">
            {SAMPLE_QUESTIONS[selectedSubject].map((q, idx) => (
              <button
                key={idx}
                onClick={() => onAskSample(q)}
                className="w-full text-left text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50/40 dark:bg-indigo-950/20 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 p-2.5 rounded-xl border border-indigo-100/50 dark:border-indigo-900/30 transition flex items-start gap-1.5"
              >
                <span>💡</span>
                <span>{q}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
