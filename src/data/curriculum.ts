import { Subject } from "../types";

export const SUBJECT_TOPICS: Record<Subject, string[]> = {
  English: [
    "Nouns & Pronouns",
    "Verbs & Tenses",
    "Prepositions & Conjunctions",
    "Adjectives & Adverbs",
    "Story Reading: Flying Together",
    "Poem study: The Ice-cream Man"
  ],
  Mathematics: [
    "Large Numbers & Place Value",
    "Fractions & Decimals",
    "Shapes and Angles",
    "Factors and Multiples",
    "Area and Perimeter",
    "Smart Charts & Data Handling"
  ],
  Science: [
    "Photosynthesis & Plant Life",
    "Super Senses in Animals",
    "Seeds & Dispersal",
    "Experiments with Water (Float/Sink)",
    "Digestion & Nutrition",
    "Space, Stars & Satellites"
  ],
  "Social Science": [
    "The Globe (Latitude & Longitude)",
    "Map Reading and Directions",
    "Weather vs Climate",
    "The Indian Freedom Struggle",
    "Natural Disasters & Safety",
    "Organs of the Indian Government"
  ],
  Hindi: [
    "संज्ञा और सर्वनाम (Nouns & Pronouns)",
    "क्रिया और विशेषण (Verbs & Adjectives)",
    "विलोम और पर्यायवाची शब्द (Opposites & Synonyms)",
    "राख की रस्सी (Chapter Study)",
    "फसलों के त्योहार (Indian Festivals)"
  ],
  "Computer Science": [
    "Input and Output Devices",
    "Generations of Computers",
    "Working of CPU & Memory",
    "Intro to MS Word & Excel",
    "Safe Internet Rules for Kids",
    "Scratch Block Coding"
  ],
  "General Knowledge": [
    "Incredible India (Monuments & States)",
    "Space Research & ISRO",
    "Sports, Athletes & Trophies",
    "Famous Inventions & Inventors",
    "Oceans & Major Rivers",
    "Our Environment & Conservation"
  ]
};

export const SUBJECT_COLORS: Record<Subject, { primary: string; light: string; bg: string; iconBg: string }> = {
  English: {
    primary: "#6366f1", // Indigo
    light: "#e0e7ff",
    bg: "from-indigo-50 to-purple-50",
    iconBg: "bg-indigo-100 text-indigo-700"
  },
  Mathematics: {
    primary: "#f43f5e", // Rose
    light: "#ffe4e6",
    bg: "from-rose-50 to-pink-50",
    iconBg: "bg-rose-100 text-rose-700"
  },
  Science: {
    primary: "#10b981", // Emerald
    light: "#d1fae5",
    bg: "from-emerald-50 to-teal-50",
    iconBg: "bg-emerald-100 text-emerald-700"
  },
  "Social Science": {
    primary: "#f59e0b", // Amber
    light: "#fef3c7",
    bg: "from-amber-50 to-orange-50",
    iconBg: "bg-amber-100 text-amber-700"
  },
  Hindi: {
    primary: "#8b5cf6", // Violet
    light: "#ede9fe",
    bg: "from-violet-50 to-fuchsia-50",
    iconBg: "bg-violet-100 text-violet-700"
  },
  "Computer Science": {
    primary: "#0ea5e9", // Sky
    light: "#e0f2fe",
    bg: "from-sky-50 to-blue-50",
    iconBg: "bg-sky-100 text-sky-700"
  },
  "General Knowledge": {
    primary: "#ec4899", // Pink
    light: "#fce7f3",
    bg: "from-pink-50 to-rose-50",
    iconBg: "bg-pink-100 text-pink-700"
  }
};

export const SAMPLE_QUESTIONS: Record<Subject, string[]> = {
  English: [
    "What is the difference between a noun and a pronoun?",
    "Give me 5 examples of action verbs with sentences.",
    "Explain prepositions with simple drawings or word-examples.",
    "What is the moral of the story 'Flying Together'?"
  ],
  Mathematics: [
    "How do we compare place value in 5-digit and 6-digit numbers?",
    "What is an equivalent fraction of 3/5?",
    "What is the difference between an acute angle and an obtuse angle?",
    "Find the perimeter of a rectangle with length 8cm and width 5cm."
  ],
  Science: [
    "How do plants prepare food using photosynthesis?",
    "What are the super senses of ants and dogs?",
    "Why does oil float on water while iron nails sink?",
    "What is the role of saliva in digestion?"
  ],
  "Social Science": [
    "What is the difference between latitudes and longitudes?",
    "Explain why mountain areas have cold weather while plains are warm.",
    "Who was Mahatma Gandhi and what was his role in the freedom struggle?",
    "What are the three main organs of the Indian Government?"
  ],
  Hindi: [
    "संज्ञा किसे कहते हैं और इसके कितने भेद होते हैं?",
    "सर्वनाम का प्रयोग हम भाषा में क्यों करते हैं?",
    "सूरज और हवा के पर्यायवाची शब्द क्या हैं?",
    "'राख की रस्सी' कहानी से हमें क्या सीख मिलती है?"
  ],
  "Computer Science": [
    "Explain keyboard and mouse with their input functions.",
    "What is computer RAM and why is it called temporary memory?",
    "Give me 3 important rules to be safe when playing games online.",
    "What is Scratch coding and how do we make a sprite move?"
  ],
  "General Knowledge": [
    "Where is the Taj Mahal located and who built it?",
    "What is ISRO and what does it do in space?",
    "Which is the longest river in India?",
    "Why are trees called the green lungs of our planet?"
  ]
};

export const ACHIEVEMENT_BADGES = [
  {
    id: "badge_first_step",
    name: "First Step",
    description: "Asked your first smart question!",
    icon: "🚀",
    xpRequired: 10
  },
  {
    id: "badge_math_wizard",
    name: "Math Wizard",
    description: "Successfully scored 3/3 in a Mathematics quiz!",
    icon: "🔢",
    xpRequired: 50
  },
  {
    id: "badge_science_star",
    name: "Science Star",
    description: "Explored a Plants or Animals Science topic!",
    icon: "🌱",
    xpRequired: 100
  },
  {
    id: "badge_streak_3",
    name: "3-Day Champ",
    description: "Maintained a 3-day active study streak!",
    icon: "🔥",
    xpRequired: 150
  },
  {
    id: "badge_knowledge_master",
    name: "Knowledge Master",
    description: "Reached level 3 (300 XP total) on the scoreboard!",
    icon: "🏆",
    xpRequired: 300
  }
];
