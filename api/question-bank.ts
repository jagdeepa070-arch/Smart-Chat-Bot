import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore, collection, getDocs, addDoc, query, orderBy } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDgr0HXTN2DKQI6b2E_856n85no4rdSF4A",
  authDomain: "impactful-task-phnbb.firebaseapp.com",
  projectId: "impactful-task-phnbb",
  storageBucket: "impactful-task-phnbb.firebasestorage.app",
  messagingSenderId: "17296773374",
  appId: "1:17296773374:web:e41719f2dcfe476ae415af"
};

// Initialize Firebase for serverless environment safely
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app, "ai-studio-8ac793f1-843d-4596-a3a3-b4c61cc95a33");

const staticQuestionBank = [
  {
    id: "qb1",
    subject: "Science",
    topic: "Photosynthesis",
    question: "Why do leaves look green?",
    answer: "Leaves look green because they contain a tiny green pigment called chlorophyll. Chlorophyll acts like a solar panel, capturing sunlight to help the plant make its own food through photosynthesis!",
    keyPoints: [
      "Chlorophyll is the green color inside leaves.",
      "It absorbs sunlight to power food-making.",
      "Plants need sunlight, water, and carbon dioxide to make food."
    ],
    example: "Just like a chef needs heat from a stove to cook food, a leaf needs solar energy from the sun to cook its food!",
    difficulty: "Easy",
    addedBy: "Teacher Anita"
  },
  {
    id: "qb2",
    subject: "Mathematics",
    topic: "Fractions",
    question: "What is an equivalent fraction?",
    answer: "Equivalent fractions are different fractions that name the same amount or value! For example, 1/2, 2/4, and 4/8 all represent exactly the same half of a whole pizza.",
    keyPoints: [
      "Equivalent means equal in value.",
      "You can find them by multiplying or dividing the top and bottom numbers by the same number.",
      "They look different but show the same portion."
    ],
    example: "If you cut a round cake into 2 equal parts and eat 1, you ate 1/2. If your friend cuts it into 4 equal parts and eats 2, they ate 2/4. Both of you ate the exact same amount of cake!",
    difficulty: "Medium",
    addedBy: "Teacher Kumar"
  },
  {
    id: "qb3",
    subject: "English",
    topic: "Nouns & Pronouns",
    question: "What is a Pronoun?",
    answer: "A Pronoun is a word that takes the place of a Noun so we don't have to keep repeating the same name over and over again! Words like 'he', 'she', 'it', 'they', and 'we' are pronouns.",
    keyPoints: [
      "Pronouns replace nouns.",
      "Subject pronouns (he, she, they) do the action.",
      "Object pronouns (him, her, us) receive the action."
    ],
    example: "Instead of saying: 'Rahul went to school because Rahul wanted to meet Rahul's friends', we say: 'Rahul went to school because he wanted to meet his friends.' It sounds much better!",
    difficulty: "Easy",
    addedBy: "Teacher Anita"
  },
  {
    id: "qb4",
    subject: "Social Science",
    topic: "The Globe and Maps",
    question: "What is the Equator?",
    answer: "The Equator is an imaginary line drawn around the middle of the Earth, halfway between the North Pole and the South Pole. It divides the Earth into the Northern Hemisphere and Southern Hemisphere.",
    keyPoints: [
      "The Equator is at 0 degrees latitude.",
      "It represents the widest part of the Earth.",
      "Places near the Equator are usually very warm because they get direct sunlight all year round."
    ],
    example: "Imagine tying a colorful ribbon right around the middle of a basketball. That ribbon is like the Equator dividing the top and bottom halves!",
    difficulty: "Easy",
    addedBy: "Admin Principal"
  },
  {
    id: "qb5",
    subject: "Computer Science",
    topic: "Input and Output Devices",
    question: "What is the difference between an input and output device?",
    answer: "Input devices let you talk to or send orders to the computer (like a Keyboard or Mouse), while Output devices are the ways the computer talks back or shows you results (like a Screen or Speaker)!",
    keyPoints: [
      "Input devices send data in.",
      "Output devices send results out.",
      "Some devices like touchscreens do both!"
    ],
    example: "When you use a microphone to sing a song, the microphone is the INPUT device. When the computer plays your voice out loud through the speakers, the speakers are the OUTPUT device!",
    difficulty: "Easy",
    addedBy: "Teacher Anita"
  }
];

export default async function handler(req: any, res: any) {
  // Enable CORS
  res.setHeader("Access-Control-Allow-Credentials", "true");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS,PATCH,DELETE,POST,PUT");
  res.setHeader(
    "Access-Control-Allow-Headers",
    "X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version"
  );

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  const questionsColRef = collection(db, "question_bank");

  if (req.method === "GET") {
    try {
      // Query added questions from Firestore
      const querySnapshot = await getDocs(questionsColRef);
      const dbQuestions: any[] = [];
      querySnapshot.forEach((docSnap) => {
        const d = docSnap.data();
        dbQuestions.push({
          id: docSnap.id,
          ...d
        });
      });

      // Sort dbQuestions by createdAt desc if available
      dbQuestions.sort((a, b) => {
        const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return bTime - aTime;
      });

      // Merge dynamic Firestore questions with static CBSE questions
      const mergedQuestions = [...dbQuestions, ...staticQuestionBank];
      return res.status(200).json({ questions: mergedQuestions });
    } catch (err) {
      console.error("Error fetching question bank from firestore:", err);
      // Return static fallback if Firestore connection fails
      return res.status(200).json({ questions: staticQuestionBank });
    }
  }

  if (req.method === "POST") {
    const { subject, topic, question, answer, keyPoints, example, difficulty, addedBy } = req.body;
    if (!subject || !topic || !question || !answer) {
      return res.status(400).json({ error: "Subject, topic, question, and answer are required" });
    }

    const newItem = {
      subject,
      topic,
      question,
      answer,
      keyPoints: keyPoints || ["Concept comprehension"],
      example: example || "Standard learning example",
      difficulty: difficulty || "Medium",
      addedBy: addedBy || "Teacher Guest",
      createdAt: new Date().toISOString()
    };

    try {
      const docRef = await addDoc(questionsColRef, newItem);
      return res.status(201).json({
        message: "Question successfully added to bank!",
        item: { id: docRef.id, ...newItem }
      });
    } catch (err) {
      console.error("Error adding question to firestore:", err);
      return res.status(500).json({ error: "Could not persist question to the cloud database." });
    }
  }

  return res.status(405).json({ error: "Method not allowed." });
}
