import { GoogleGenAI, Type } from "@google/genai";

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

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed. Use POST." });
  }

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

    // Use gemini-2.5-flash as requested by the user
    const response = await getGenAI().models.generateContent({
      model: "gemini-2.5-flash",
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
    res.status(200).json(data);
  } catch (err) {
    console.error("Gemini API generation error:", err);
    res.status(500).json({
      error: "Oh no! The learning assistant got a little dizzy. Please try asking your question again!",
      rawError: err instanceof Error ? err.message : String(err)
    });
  }
}
