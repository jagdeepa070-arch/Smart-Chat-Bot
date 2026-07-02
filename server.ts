import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize server-side Gemini AI Client lazily to prevent startup crashes when GEMINI_API_KEY is missing
let aiInstance: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required.");
    }
    aiInstance = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiInstance;
}

// Topic-wise Question Bank for CBSE Grade 5 Subjects
// Provides instant high-quality data for children to explore immediately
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

// 1. API route to fetch topic-wise question bank
app.get("/api/question-bank", (req, res) => {
  res.json({ questions: staticQuestionBank });
});

// 2. API route to add new question to question bank (demonstrating interactive Teacher/Admin functionality)
app.post("/api/question-bank", (req, res) => {
  const { subject, topic, question, answer, keyPoints, example, difficulty, addedBy } = req.body;
  if (!subject || !topic || !question || !answer) {
    return res.status(400).json({ error: "Subject, topic, question, and answer are required" });
  }

  const newItem = {
    id: "qb_" + Date.now(),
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

  staticQuestionBank.unshift(newItem);
  res.status(201).json({ message: "Question successfully added to bank!", item: newItem });
});

// 3. API route to ask follow-up questions or new questions
app.post("/api/learn", async (req, res) => {
  const { subject, topic, question, chatHistory } = req.body;

  if (!subject || !topic || !question) {
    return res.status(400).json({ error: "Missing required fields: subject, topic, question." });
  }

  try {
    const historyText = (chatHistory || [])
      .map((msg: { sender: string; content: string }) => `${msg.sender === "user" ? "Student" : "Assistant"}: ${msg.content}`)
      .join("\n");

    const systemInstruction = `You are "CBSE Grade 5 Smart Learning Assistant", a friendly, highly encouraging, and super-smart tutor for CBSE Grade 5 students (10-11 years old).
Follow these guidelines strictly:
1. CBSE Alignment: Keep all explanation strictly aligned with the CBSE Grade 5 curriculum for the subject "${subject}" and the topic "${topic}".
2. Grade-Appropriate Language: Use simple, engaging, child-friendly language. Avoid overly complex technical jargon.
3. Difficult Words: Explain any difficult words inside parentheses, e.g., "precipitation (water falling from the sky as rain or snow)".
4. Structuring: Explain clearly using examples, bullet points, and positive encouraging words.
5. Watch and Learn: Provide 2 actual or highly relevant, standard educational videos from YouTube related to "${topic}". Include their video titles, reliable simulated video IDs or common URLs (e.g. from Khan Academy, CBSE, National Geographic Kids, or Crash Course Kids), and standard YouTube thumbnails matching the video ID (format: https://img.youtube.com/vi/<VIDEO_ID>/0.jpg).
6. Websites: Provide 2 high-quality child-friendly educational websites with titles and URLs (like Khan Academy, Britannica Kids, CBSE Academics, or NatGeo Kids).
7. Quiz: Generate a fun 3-question MCQ quiz for the student to "Test their understanding" based on the answer. Each MCQ must have exactly 4 simple options, a 0-indexed correct option index, and a simple explanation of the correct choice.
8. Encouragement: Always add a highly encouraging warm message to trigger curiosity.

You must reply with a valid JSON object matching the exact schema below. Do not wrap in markdown tags like \`\`\`json. Return only pure JSON.`;

    const userPrompt = `Subject: ${subject}
Topic: ${topic}
Current Student Question: "${question}"

Previous Chat Context (if any):
${historyText}

Please generate the educational materials in JSON.`;

    const response = await getGenAI().models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            answer: {
              type: Type.STRING,
              description: "The main detailed CBSE Grade 5 explanation with parenthesized word definitions."
            },
            keyPoints: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3-4 concise and fun key takeaways."
            },
            example: {
              type: Type.STRING,
              description: "A fun, everyday life example to clarify the topic."
            },
            practiceQuestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3 interactive self-assessment questions for students."
            },
            videos: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  url: { type: Type.STRING },
                  thumbnail: { type: Type.STRING }
                },
                required: ["title", "url", "thumbnail"]
              },
              description: "2 recommended YouTube educational videos. Use reliable video IDs in the URL and standard thumbnails."
            },
            websites: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  url: { type: Type.STRING }
                },
                required: ["title", "url"]
              },
              description: "2 reliable learning websites."
            },
            quiz: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  },
                  correctOptionIndex: { type: Type.INTEGER },
                  explanation: { type: Type.STRING }
                },
                required: ["question", "options", "correctOptionIndex", "explanation"]
              },
              description: "3 simple MCQ assessment questions with option indices 0 to 3."
            }
          },
          required: ["answer", "keyPoints", "example", "practiceQuestions", "videos", "websites", "quiz"]
        }
      }
    });

    const outputText = response.text || "{}";
    const data = JSON.parse(outputText.trim());
    res.json(data);
  } catch (err) {
    console.error("Gemini API generation error:", err);
    res.status(500).json({
      error: "Oh no! The learning assistant got a little dizzy. Please try asking your question again!",
      rawError: err instanceof Error ? err.message : String(err)
    });
  }
});

// Configure Vite integration or static build serving as per framework rules
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
