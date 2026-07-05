import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Lazy-initialized Gemini client helper to avoid crashes if API key is missing on startup
let aiClient: GoogleGenAI | null = null;

function getAI(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required. Please set it in Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Ensure clean error response wrapper
const handleApiError = (res: express.Response, error: any) => {
  console.error("API Error:", error);
  res.status(500).json({
    error: error instanceof Error ? error.message : "An unexpected server error occurred",
  });
};

// --- GCSE Tutor Endpoints ---

// 1. Interactive Tutor Chat
app.post("/api/tutor/chat", async (req, res) => {
  try {
    const { messages, subject, topic } = req.body;
    const ai = getAI();

    // Prepare system instructions for GCSE Science & Maths Tutoring persona
    let systemInstruction = 
      "You are 'Tutoro AI', an elite GCSE science and mathematics tutor specialized in AQA, Edexcel, and OCR boards. " +
      "Your tone is encouraging, deeply knowledgeable, patient, and highly structured. " +
      "Explain complex concepts using clear analogies, bold terms, worked examples, and GCSE marking vocabulary (e.g. 'independent variable', 'coefficient'). " +
      "Ensure you write clear formulas on separate lines and structure your explanation in simple readable bullet points. " +
      "If the user asks for a math or science concept, provide a mini worked example. Keep answers clear and engaging, and conclude with a quick practice question to test their understanding.";

    if (subject) {
      systemInstruction += ` The student is currently studying GCSE ${subject}.`;
    }
    if (topic) {
      systemInstruction += ` The current focus topic is ${topic}.`;
    }

    // Convert messages into the structure expected by the Gemini chat API or use generateContent
    // Let's use ai.models.generateContent with the full conversation formatted as prompt text for simplicity and robustness
    const chatPrompt = messages.map((m: any) => {
      const speaker = m.role === "user" ? "Student" : "Tutoro AI";
      return `${speaker}: ${m.content}`;
    }).join("\n") + "\nTutoro AI:";

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: chatPrompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    res.json({ text: response.text });
  } catch (error) {
    handleApiError(res, error);
  }
});

// 2. Generate Interactive GCSE Question (Past-Paper Style)
app.post("/api/tutor/generate-question", async (req, res) => {
  try {
    const { subject, examBoard, tier, topic } = req.body;
    const ai = getAI();

    const prompt = `Generate a realistic GCSE exam question for:
Subject: ${subject || "Combined Science"}
Exam Board: ${examBoard || "AQA"}
Tier: ${tier || "Higher"}
Topic: ${topic || "Random suitable curriculum topic"}

The question MUST look exactly like a real past paper question. It should be either:
- A multiple-choice question (with 4 realistic distractor options)
- Or a short-answer written question worth between 1 and 6 marks.

Include context or a background scenario if appropriate (e.g., 'A student investigated the rate of reaction...', or 'A car travels along a straight road...').`;

    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        id: { type: Type.STRING, description: "A unique short random string ID" },
        topic: { type: Type.STRING, description: "Specific curriculum subtopic" },
        questionText: { type: Type.STRING, description: "The exam question. Be precise, technical, and match exam board style." },
        marks: { type: Type.INTEGER, description: "Marks allocated for this question, e.g. 1, 2, 3, 4, 6." },
        context: { type: Type.STRING, description: "Optional scenario context, experimental setup description, or data table if useful. Leave empty if none." },
        questionType: { type: Type.STRING, description: "Either 'multiple-choice' or 'short-answer'" },
        options: { 
          type: Type.ARRAY, 
          items: { type: Type.STRING },
          description: "List of 4 answer options if multiple-choice. Otherwise leave empty."
        },
        correctOption: { type: Type.STRING, description: "The exact correct option string if multiple-choice. Empty if short-answer." },
        examTips: { type: Type.STRING, description: "Specific advice on what examiners look for in this type of question." },
        sampleAnswer: { type: Type.STRING, description: "A perfect standard exemplary answer to achieve full marks." },
        markScheme: { 
          type: Type.ARRAY, 
          items: { type: Type.STRING },
          description: "Step-by-step marking criteria indicating where marks are awarded (e.g. '1 mark for identifying...')"
        }
      },
      required: ["id", "topic", "questionText", "marks", "questionType", "examTips", "sampleAnswer", "markScheme"]
    };

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema,
        systemInstruction: "You are an expert GCSE Examiner for AQA, Edexcel, and OCR boards, specialized in drafting and editing official past paper questions.",
        temperature: 0.8,
      },
    });

    const questionData = JSON.parse(response.text || "{}");
    res.json(questionData);
  } catch (error) {
    handleApiError(res, error);
  }
});

// 3. Mark and Grade Student Answer
app.post("/api/tutor/grade-answer", async (req, res) => {
  try {
    const { question, userAnswer } = req.body;
    const ai = getAI();

    const prompt = `Grade the student's answer for the following GCSE past-paper question:

QUESTION CONTEXT: ${question.context || "None"}
QUESTION: ${question.questionText}
MARKS ALLOCATED: ${question.marks}
QUESTION TYPE: ${question.questionType}
SAMPLE PERFECT ANSWER: ${question.sampleAnswer}
EXAMINATION MARK SCHEME: 
${question.markScheme.join("\n")}

STUDENT'S SUBMITTED ANSWER:
${userAnswer}

Carefully evaluate the student's answer against the mark scheme. Be fair but accurate to GCSE standards.
Award appropriate marks and determine an equivalent GCSE grade range (e.g., 'Grade 9 equivalence', 'Grade 5 equivalence', etc.) for this answer.
Provide highly constructive feedback that directly references why marks were awarded or missed, and clear advice for improvement.`;

    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        marksAwarded: { type: Type.INTEGER, description: "Marks awarded based on the scheme, from 0 up to max marks available." },
        grade: { type: Type.STRING, description: "GCSE grade equivalency for this answer, e.g. Grade 9, Grade 7, Grade 4, or Grade 2" },
        feedback: { type: Type.STRING, description: "Detailed, encouraging, and critical exam-style feedback explaining exactly where they got marks and how to improve." },
        stepByStepExplanation: { type: Type.STRING, description: "The step-by-step calculation or reasoning showing exactly how the final solution is derived, formatted with clear equations or logic." },
        matchingCriteria: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "List of criteria items from the mark scheme that the student successfully met."
        }
      },
      required: ["marksAwarded", "grade", "feedback", "stepByStepExplanation", "matchingCriteria"]
    };

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema,
        systemInstruction: "You are an official GCSE lead examiner marking students' actual past paper exam scripts. Be strict, detailed, but highly educational.",
        temperature: 0.5,
      },
    });

    const gradingResult = JSON.parse(response.text || "{}");
    res.json(gradingResult);
  } catch (error) {
    handleApiError(res, error);
  }
});

// 4. Generate Personalized GCSE Lesson Plan
app.post("/api/tutor/generate-lesson", async (req, res) => {
  try {
    const { subject, topic, examBoard } = req.body;
    const ai = getAI();

    const prompt = `Create a highly structured, personalized GCSE Lesson Plan / Study Guide:
Subject: ${subject}
Topic: ${topic}
Exam Board: ${examBoard || "AQA"}

The lesson plan must contain complete, dense, educational materials including equations, bullet-pointed summaries, definitions, tips, and common examiner traps. It should also include a 3-question interactive mini-quiz for immediate retrieval practice.`;

    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING, description: "A catchy, clear GCSE Lesson Title" },
        introduction: { type: Type.STRING, description: "A short, engaging intro linking this topic to real world applications." },
        keyTerminology: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              word: { type: Type.STRING, description: "Scientific or mathematical term" },
              definition: { type: Type.STRING, description: "Precise GCSE syllabus definition" }
            },
            required: ["word", "definition"]
          },
          description: "Key words that students must spell and define correctly to get marks."
        },
        coreConcepts: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              explanation: { type: Type.STRING, description: "Dense, easy-to-understand physics, chemistry, biology, or math explanation." },
              formulaOrFact: { type: Type.STRING, description: "Important equation or fundamental law if applicable. Leave blank if none." }
            },
            required: ["title", "explanation"]
          },
          description: "Breakdown of the 2-3 most crucial conceptual building blocks."
        },
        commonMistakes: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              mistake: { type: Type.STRING, description: "What students frequently do wrong in exams" },
              correction: { type: Type.STRING, description: "What they should do instead to save marks" }
            },
            required: ["mistake", "correction"]
          }
        },
        examChecklist: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "Specific command-word behaviors the examiners expect for this topic (e.g. 'State the unit for resistance', 'Describe how the graph curves')."
        },
        workedExample: {
          type: Type.OBJECT,
          properties: {
            question: { type: Type.STRING, description: "A standard 4 to 6 mark past-paper style question" },
            stepByStepSolution: { type: Type.STRING, description: "Clear, step-by-step worked out solution showing formulas, working, and units." },
            examinerNote: { type: Type.STRING, description: "Pro tip from an examiner on how to format this specific answer." }
          },
          required: ["question", "stepByStepSolution", "examinerNote"]
        },
        quizQuestions: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              questionText: { type: Type.STRING },
              questionType: { type: Type.STRING, description: "Either 'multiple-choice' or 'short-answer'" },
              options: { type: Type.ARRAY, items: { type: Type.STRING }, description: "4 options if multiple choice, empty list if short answer." },
              correctAnswer: { type: Type.STRING, description: "The correct choice or acceptable short answer string" },
              explanation: { type: Type.STRING, description: "Why this answer is correct, explaining the underlying physics/chemistry/biology/math theory." }
            },
            required: ["questionText", "questionType", "options", "correctAnswer", "explanation"]
          },
          description: "A 3-question practice quiz to lock in the learning."
        }
      },
      required: ["title", "introduction", "keyTerminology", "coreConcepts", "commonMistakes", "examChecklist", "workedExample", "quizQuestions"]
    };

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema,
        systemInstruction: "You are an ultimate GCSE Syllabus Planner and Material Writer, capable of explaining STEM concepts beautifully with high-impact instructional text.",
        temperature: 0.7,
      },
    });

    const lessonData = JSON.parse(response.text || "{}");
    res.json(lessonData);
  } catch (error) {
    handleApiError(res, error);
  }
});

// 5. OCR Handwriting Recognition for Drawing Canvas / Tablet Work
app.post("/api/tutor/ocr", async (req, res) => {
  try {
    const { imageBase64 } = req.body;
    if (!imageBase64) {
      return res.status(400).json({ error: "No image payload provided" });
    }

    const ai = getAI();

    // Parse the data URI scheme if present (e.g., data:image/png;base64,...)
    const matches = imageBase64.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,(.+)$/);
    let mimeType = "image/png";
    let data = imageBase64;

    if (matches && matches.length === 3) {
      mimeType = matches[1];
      data = matches[2];
    }

    const prompt = 
      "You are an expert OCR and handwriting transcription engine for GCSE scientific and mathematical work.\n" +
      "Examine the handwriting in this image. It contains a student's handwritten answer or calculations for a math or science question.\n" +
      "Accurately transcribe all words, scientific formulas, equations, coefficients, fractions, indices, or calculations written in the image.\n" +
      "If there are formulas, write them clearly using standard symbols (e.g. y = mx + c, E = mc^2, CO2 + H2O -> H2CO3).\n" +
      "Return ONLY the transcribed text. Do NOT add any intros, explanations, markdown code fences, headers, or metadata.\n" +
      "If the drawing is empty or undecipherable, return 'No text detected'.";

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        {
          inlineData: {
            mimeType,
            data
          }
        },
        prompt
      ],
      config: {
        temperature: 0.1,
      }
    });

    res.json({ text: response.text?.trim() || "" });
  } catch (error) {
    handleApiError(res, error);
  }
});

// --- Vite and SPA Fallback Configuration ---

// Vite middleware for development
if (process.env.NODE_ENV !== "production") {
  startViteDevServer();
} else {
  // Production static file server
  const distPath = path.join(process.cwd(), "dist");
  app.use(express.static(distPath));
  
  // SPA routing: send all non-API requests to index.html
  app.get("*", (req, res) => {
    res.sendFile(path.join(distPath, "index.html"));
  });

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running in production on port ${PORT}`);
  });
}

async function startViteDevServer() {
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: "spa",
  });
  
  app.use(vite.middlewares);

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running in development on http://localhost:${PORT}`);
  });
}
