import { useState, useRef, useEffect } from "react";
import { Message, AssistantResponse, Subject, QuizQuestion } from "../types";
import { Send, Mic, MicOff, Volume2, VolumeX, AlertCircle, Play, ExternalLink, RefreshCw, Trophy } from "lucide-react";

interface ChatWindowProps {
  messages: Message[];
  loading: boolean;
  onSendMessage: (text: string) => void;
  subject: Subject;
  topic: string;
  onQuizCompleted: (score: number, total: number) => void;
}

export default function ChatWindow({
  messages,
  loading,
  onSendMessage,
  subject,
  topic,
  onQuizCompleted
}: ChatWindowProps) {
  const [inputText, setInputText] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  
  // Track selected quiz answers for each message ID
  // e.g., { [messageId]: { [questionIdx]: selectedOptionIdx } }
  const [quizAnswers, setQuizAnswers] = useState<Record<string, Record<number, number>>>({});
  // Track submitted quiz states for each message ID
  // e.g., { [messageId]: boolean }
  const [quizSubmitted, setQuizSubmitted] = useState<Record<string, boolean>>({});

  const chatEndRef = useRef<HTMLDivElement>(null);
  const speechUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Clean up speech on unmount
  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  // Web Speech API - Speech Recognition
  const startVoiceInput = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice input is not supported in this browser. Please try on Google Chrome or Safari!");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN"; // English with Indian pronunciation support
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsRecording(true);
    };

    recognition.onresult = (event: any) => {
      const speechToText = event.results[0][0].transcript;
      setInputText(speechToText);
    };

    recognition.onerror = (err: any) => {
      console.error("Speech Recognition Error:", err);
      setIsRecording(false);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognition.start();
  };

  // Text to Speech
  const toggleSpeech = (msgId: string, text: string) => {
    if (speakingMsgId === msgId) {
      window.speechSynthesis.cancel();
      setSpeakingMsgId(null);
    } else {
      window.speechSynthesis.cancel();
      
      // Clean up markdown/JSON tags for beautiful voice playback
      const cleanedText = text
        .replace(/[*#`_~]/g, "")
        .replace(/Answer:/gi, "")
        .replace(/Key Points:/gi, ". Key Points are.")
        .replace(/Example:/gi, ". For example.");

      const utterance = new SpeechSynthesisUtterance(cleanedText);
      utterance.lang = "en-IN"; // Child-friendly English tutor accent
      utterance.rate = 0.95; // Slightly slower for kids comprehension

      utterance.onend = () => {
        setSpeakingMsgId(null);
      };

      utterance.onerror = () => {
        setSpeakingMsgId(null);
      };

      speechUtteranceRef.current = utterance;
      setSpeakingMsgId(msgId);
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleSend = () => {
    if (!inputText.trim()) return;
    onSendMessage(inputText);
    setInputText("");
  };

  const selectQuizOption = (msgId: string, qIdx: number, optIdx: number) => {
    if (quizSubmitted[msgId]) return; // Cannot change after submit
    setQuizAnswers((prev) => ({
      ...prev,
      [msgId]: {
        ...(prev[msgId] || {}),
        [qIdx]: optIdx
      }
    }));
  };

  const submitQuizAnswers = (msgId: string, quizQuestions: QuizQuestion[]) => {
    const answers = quizAnswers[msgId] || {};
    let correctCount = 0;

    quizQuestions.forEach((q, idx) => {
      if (answers[idx] === q.correctOptionIndex) {
        correctCount++;
      }
    });

    setQuizSubmitted((prev) => ({
      ...prev,
      [msgId]: true
    }));

    onQuizCompleted(correctCount, quizQuestions.length);
  };

  return (
    <div className="flex flex-col bg-gray-50 dark:bg-gray-950 border border-gray-100 dark:border-gray-800 rounded-3xl h-[650px] overflow-hidden shadow-sm">
      
      {/* Subject & Topic indicator banner */}
      <div className="bg-gradient-to-r from-rose-500 to-indigo-600 px-5 py-3 text-white flex items-center justify-between">
        <div>
          <span className="text-[10px] font-extrabold tracking-widest uppercase bg-white/20 px-2 py-0.5 rounded-full">
            Active Classroom
          </span>
          <h3 className="text-sm font-bold mt-0.5">
            Subject: {subject} <span className="opacity-75">/</span> Topic: {topic}
          </h3>
        </div>
        <div className="flex items-center gap-1.5 text-xs font-bold text-white/90">
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
          <span>Assistant Online</span>
        </div>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-6 space-y-4">
            <span className="text-5xl">🎒🎓✨</span>
            <div>
              <h4 className="text-lg font-extrabold text-gray-800 dark:text-gray-200">
                Welcome to CBSE Grade 5 learning!
              </h4>
              <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm mt-1">
                Select your subject and topic above, then type or voice-record any question!
                We will help you with friendly answers, YouTube learning videos, and fun quizzes!
              </p>
            </div>
          </div>
        ) : (
          messages.map((msg) => {
            const isUser = msg.sender === "user";
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
              >
                {/* Username label */}
                <span className="text-[10px] font-extrabold text-gray-400 dark:text-gray-500 mb-1 px-1.5">
                  {isUser ? "You (Student)" : "Smart Learning Assistant"}
                </span>

                <div className="flex items-start gap-2 max-w-[90%] md:max-w-[75%]">
                  {/* Message Bubble */}
                  <div
                    className={`rounded-3xl px-4 py-3.5 shadow-sm text-sm ${
                      isUser
                        ? "bg-indigo-600 text-white rounded-tr-sm font-bold"
                        : "bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-200 border border-gray-100 dark:border-gray-800 rounded-tl-sm space-y-4"
                    }`}
                  >
                    {isUser ? (
                      <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                    ) : (
                      <div className="space-y-4">
                        {/* Audio / TTS button */}
                        <div className="flex justify-between items-start gap-2 border-b border-gray-100 dark:border-gray-800 pb-2">
                          <span className="text-[10px] font-extrabold text-indigo-500 uppercase tracking-wider">
                            CBSE Explanation
                          </span>
                          <button
                            onClick={() => toggleSpeech(msg.id, msg.structuredData?.answer || msg.content)}
                            className={`p-1.5 rounded-xl transition ${
                              speakingMsgId === msg.id
                                ? "bg-rose-100 text-rose-600 dark:bg-rose-950/30 dark:text-rose-400 animate-pulse"
                                : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400"
                            }`}
                            title="Read Out Loud"
                          >
                            {speakingMsgId === msg.id ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                          </button>
                        </div>

                        {/* Standard Text or Structured Response */}
                        {msg.structuredData ? (
                          <div className="space-y-4">
                            {/* Answer section */}
                            <div>
                              <p className="font-bold text-gray-900 dark:text-white leading-relaxed text-base">
                                {msg.structuredData.answer}
                              </p>
                            </div>

                            {/* Key Points */}
                            {msg.structuredData.keyPoints && msg.structuredData.keyPoints.length > 0 && (
                              <div className="bg-emerald-50/50 dark:bg-emerald-950/10 border border-emerald-100 dark:border-emerald-900/30 p-3.5 rounded-2xl space-y-2">
                                <span className="text-xs font-extrabold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider block">
                                  💡 Key Points to Remember:
                                </span>
                                <ul className="space-y-1.5">
                                  {msg.structuredData.keyPoints.map((pt, i) => (
                                    <li key={i} className="text-xs font-bold text-gray-700 dark:text-gray-300 flex items-start gap-2">
                                      <span className="text-emerald-500 mt-0.5">•</span>
                                      <span>{pt}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            {/* Example */}
                            {msg.structuredData.example && (
                              <div className="bg-amber-50/40 dark:bg-amber-950/10 border border-amber-100/60 dark:border-amber-900/20 p-3.5 rounded-2xl space-y-1">
                                <span className="text-xs font-extrabold text-amber-700 dark:text-amber-400 uppercase tracking-wider block">
                                  🍕 Simple Example:
                                </span>
                                <p className="text-xs font-bold text-gray-700 dark:text-gray-300 leading-relaxed italic">
                                  "{msg.structuredData.example}"
                                </p>
                              </div>
                            )}

                            {/* Practice Questions */}
                            {msg.structuredData.practiceQuestions && msg.structuredData.practiceQuestions.length > 0 && (
                              <div className="space-y-2">
                                <span className="text-xs font-extrabold text-indigo-500 uppercase tracking-wider block">
                                  📝 Practice Yourself:
                                </span>
                                <div className="space-y-1.5">
                                  {msg.structuredData.practiceQuestions.map((pq, i) => (
                                    <div key={i} className="text-xs font-bold text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-950 p-2.5 rounded-xl border border-gray-100 dark:border-gray-800">
                                      {i + 1}. {pq}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Watch & Learn Youtube Section */}
                            {msg.structuredData.videos && msg.structuredData.videos.length > 0 && (
                              <div className="space-y-2 border-t border-gray-100 dark:border-gray-800 pt-3">
                                <span className="text-xs font-extrabold text-rose-500 uppercase tracking-wider block">
                                  🎬 Watch and Learn (Videos):
                                </span>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                  {msg.structuredData.videos.map((vid, i) => (
                                    <a
                                      key={i}
                                      href={vid.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="block group bg-gray-50 dark:bg-gray-950 border border-gray-200/50 dark:border-gray-800 rounded-2xl overflow-hidden hover:shadow-md transition cursor-pointer"
                                    >
                                      <div className="aspect-video bg-gray-200 dark:bg-gray-800 relative">
                                        <img
                                          src={vid.thumbnail}
                                          alt={vid.title}
                                          referrerPolicy="no-referrer"
                                          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                                          onError={(e) => {
                                            // Fallback default placeholder image if thumbnail fails to load
                                            e.currentTarget.src = "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=600&auto=format&fit=crop";
                                          }}
                                        />
                                        <div className="absolute inset-0 bg-black/30 flex items-center justify-center group-hover:bg-black/20 transition">
                                          <div className="p-2.5 bg-rose-600 text-white rounded-full shadow-lg transform group-hover:scale-110 transition duration-300">
                                            <Play className="h-4.5 w-4.5 fill-current" />
                                          </div>
                                        </div>
                                      </div>
                                      <div className="p-2.5">
                                        <p className="text-xs font-bold text-gray-800 dark:text-gray-300 line-clamp-1 group-hover:text-rose-500 transition">
                                          {vid.title}
                                        </p>
                                        <span className="text-[9px] font-extrabold text-rose-500 uppercase tracking-widest mt-0.5 block flex items-center gap-1">
                                          <span>Play on YouTube</span>
                                          <ExternalLink className="h-2.5 w-2.5" />
                                        </span>
                                      </div>
                                    </a>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Additional Websites Section */}
                            {msg.structuredData.websites && msg.structuredData.websites.length > 0 && (
                              <div className="space-y-1.5">
                                <span className="text-xs font-extrabold text-blue-500 uppercase tracking-wider block">
                                  🌐 Useful Web Resources:
                                </span>
                                <div className="flex flex-wrap gap-2">
                                  {msg.structuredData.websites.map((web, i) => (
                                    <a
                                      key={i}
                                      href={web.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-xs font-bold px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 dark:bg-blue-950/20 dark:hover:bg-blue-950/40 rounded-full border border-blue-100 dark:border-blue-900/30 transition flex items-center gap-1 cursor-pointer"
                                    >
                                      <span>{web.title}</span>
                                      <ExternalLink className="h-3 w-3" />
                                    </a>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Test My Understanding Quiz Interactive Block */}
                            {msg.structuredData.quiz && msg.structuredData.quiz.length > 0 && (
                              <div className="border-t border-gray-100 dark:border-gray-800 pt-3 space-y-3">
                                <div className="flex items-center gap-1.5">
                                  <Trophy className="h-4.5 w-4.5 text-amber-500" />
                                  <span className="text-xs font-extrabold text-amber-600 dark:text-amber-400 uppercase tracking-widest block">
                                    Assess Understanding (Interactive Quiz)
                                  </span>
                                </div>

                                <div className="space-y-4">
                                  {msg.structuredData.quiz.map((q, qIdx) => {
                                    const userSelected = quizAnswers[msg.id]?.[qIdx];
                                    const isSubmitted = quizSubmitted[msg.id];
                                    const isCorrect = userSelected === q.correctOptionIndex;

                                    return (
                                      <div key={qIdx} className="bg-gray-50/50 dark:bg-gray-950/40 p-3.5 rounded-2xl border border-gray-200/50 dark:border-gray-800/80 space-y-2.5">
                                        <p className="text-xs font-bold text-gray-800 dark:text-gray-200">
                                          Q{qIdx + 1}: {q.question}
                                        </p>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                          {q.options.map((opt, optIdx) => {
                                            const isThisSelected = userSelected === optIdx;
                                            const isThisCorrect = q.correctOptionIndex === optIdx;

                                            let btnClass = "border-gray-200 dark:border-gray-800 hover:border-gray-300";
                                            if (isThisSelected) {
                                              btnClass = "border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/20 text-indigo-700 dark:text-indigo-400";
                                            }
                                            if (isSubmitted) {
                                              if (isThisCorrect) {
                                                btnClass = "border-emerald-500 bg-emerald-100/40 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 font-extrabold";
                                              } else if (isThisSelected && !isCorrect) {
                                                btnClass = "border-rose-400 bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-400 font-extrabold";
                                              } else {
                                                btnClass = "border-gray-100 dark:border-gray-900 opacity-60";
                                              }
                                            }

                                            return (
                                              <button
                                                key={optIdx}
                                                disabled={isSubmitted}
                                                id={`quiz-${msg.id}-${qIdx}-${optIdx}`}
                                                onClick={() => selectQuizOption(msg.id, qIdx, optIdx)}
                                                className={`text-left text-xs font-bold p-2.5 rounded-xl border-2 transition transform active:scale-95 cursor-pointer ${btnClass}`}
                                              >
                                                {opt}
                                              </button>
                                            );
                                          })}
                                        </div>

                                        {/* Shows explanation after submit */}
                                        {isSubmitted && (
                                          <div className={`p-2.5 rounded-xl text-[11px] font-bold ${
                                            isCorrect
                                              ? "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400"
                                              : "bg-rose-50 dark:bg-rose-950/10 text-rose-700 dark:text-rose-400"
                                          }`}>
                                            <p>
                                              {isCorrect ? "🎉 Excellent job! That is correct!" : `❌ Not quite! The correct answer was: "${q.options[q.correctOptionIndex]}"`}
                                            </p>
                                            <p className="mt-1 opacity-90 font-medium">
                                              Why: {q.explanation}
                                            </p>
                                          </div>
                                        )}
                                      </div>
                                    );
                                  })}

                                  {/* Quiz Submission Button */}
                                  {!quizSubmitted[msg.id] && (
                                    <button
                                      onClick={() => submitQuizAnswers(msg.id, msg.structuredData!.quiz)}
                                      id={`submit-quiz-${msg.id}`}
                                      disabled={
                                        Object.keys(quizAnswers[msg.id] || {}).length < msg.structuredData.quiz.length
                                      }
                                      className="w-full py-2.5 px-4 bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-600 hover:to-rose-600 disabled:opacity-50 text-white font-extrabold rounded-xl text-xs transition active:scale-95 shadow-sm"
                                    >
                                      Submit and Check My Answers! 🎒✨
                                    </button>
                                  )}
                                </div>
                              </div>
                            )}

                          </div>
                        ) : (
                          <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}

        {/* AI Thinking loader */}
        {loading && (
          <div className="flex flex-col items-start">
            <span className="text-[10px] font-extrabold text-gray-400 dark:text-gray-500 mb-1 px-1.5">
              Smart Learning Assistant
            </span>
            <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-3xl rounded-tl-sm px-4 py-3.5 text-sm shadow-sm flex items-center gap-2">
              <RefreshCw className="h-4.5 w-4.5 text-rose-500 animate-spin" />
              <span className="font-bold text-gray-600 dark:text-gray-400 animate-pulse">
                Assistant is thinking and drawing beautiful diagrams...
              </span>
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Text/Voice Input controls */}
      <div className="border-t border-gray-200 dark:border-gray-800 p-3 bg-white dark:bg-gray-900 flex items-center gap-2">
        {/* Mic Icon for Voice Input */}
        <button
          onClick={startVoiceInput}
          className={`p-3 rounded-full transition flex items-center justify-center cursor-pointer ${
            isRecording
              ? "bg-rose-500 text-white animate-pulse"
              : "bg-gray-100 text-gray-500 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400"
          }`}
          title="Speak your question"
        >
          {isRecording ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
        </button>

        {/* Input box */}
        <input
          type="text"
          placeholder={`Ask the assistant about "${topic}"...`}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSend();
          }}
          className="flex-1 px-4 py-3 rounded-2xl bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-800 font-bold placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400"
        />

        {/* Send Button */}
        <button
          onClick={handleSend}
          id="chat-send-button"
          disabled={!inputText.trim()}
          className="p-3 bg-gradient-to-tr from-rose-500 to-indigo-600 hover:from-rose-600 hover:to-indigo-700 disabled:opacity-40 text-white rounded-full transition shadow-md active:scale-95 flex items-center justify-center cursor-pointer"
        >
          <Send className="h-5 w-5" />
        </button>
      </div>

    </div>
  );
}
