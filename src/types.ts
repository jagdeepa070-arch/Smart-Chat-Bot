export type Subject =
  | "English"
  | "Mathematics"
  | "Science"
  | "Social Science"
  | "Hindi"
  | "Computer Science"
  | "General Knowledge";

export interface VideoResource {
  title: string;
  url: string;
  thumbnail: string;
}

export interface WebResource {
  title: string;
  url: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
}

export interface AssistantResponse {
  answer: string;
  keyPoints: string[];
  example: string;
  practiceQuestions: string[];
  videos: VideoResource[];
  websites: WebResource[];
  quiz: QuizQuestion[];
}

export interface Message {
  id: string;
  sender: "user" | "ai";
  content: string;
  timestamp: string;
  structuredData?: AssistantResponse;
}

export interface UserStats {
  uid: string;
  email: string;
  name: string;
  role: "student" | "teacher" | "admin";
  streak: number;
  lastActiveDate: string;
  xp: number;
  badges: string[];
  createdAt: string;
}

export interface QuestionBankItem {
  id: string;
  subject: string;
  topic: string;
  question: string;
  answer: string;
  keyPoints: string[];
  example: string;
  difficulty: "Easy" | "Medium" | "Hard";
  addedBy: string;
  createdAt?: string;
}

export interface QuizAttempt {
  id: string;
  userId: string;
  subject: string;
  topic: string;
  score: number;
  total: number;
  timestamp: string;
  questions: QuizQuestion[];
  userAnswers: number[];
}
