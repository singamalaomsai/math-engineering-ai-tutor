import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Increase payload limit for base64 image uploads
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ limit: "15mb", extended: true }));

// Lazy-initialized GoogleGenAI client (Server-Side only) to prevent crashes on startup if key is missing
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    throw new Error("GEMINI_API_KEY environment variable is missing. Please add it via the Secrets panel in AI Studio.");
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// 1. Analyze handwritten math / engineering diagram API endpoint
app.post("/api/analyze", async (req, res) => {
  try {
    const { imageBase64, mimeType } = req.body;

    if (!imageBase64) {
      return res.status(400).json({ error: "Missing image data" });
    }

    const ai = getAiClient();

    const imagePart = {
      inlineData: {
        mimeType: mimeType || "image/png",
        data: imageBase64,
      },
    };

    const promptText = {
      text: "Analyze this image of a handwritten math equation, matrix, or engineering diagram. " +
        "Perform a rigorous step-by-step pedagogical breakdown. Transcribe it correctly into clean formatting. " +
        "Explain the core principles and each intermediate step thoroughly. Return the structured response " +
        "conforming exactly to the response schema.",
    };

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: { parts: [imagePart, promptText] },
      config: {
        systemInstruction: "You are an elite Math, Physics, and Engineering professor and tutor. " +
          "Your goal is to explain handwritten equations, matrices, or system diagrams with immaculate clarity. " +
          "Do not skip steps. Detail the principles, formulas, and logical transitions. " +
          "In the transcription and steps formulas, use standard LaTeX notation or well-formatted clear math expressions. " +
          "Ensure your explanations are encouraging, engaging, and deeply educational.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: {
              type: Type.STRING,
              description: "A concise, elegant title identifying the problem or diagram (e.g., 'Euler-Lagrange Equation', 'Kirchhoff's Voltage Law in RLC Circuit', '3x3 Matrix Determinant Calculation').",
            },
            category: {
              type: Type.STRING,
              description: "The primary subject field, e.g., 'Calculus', 'Algebra', 'Linear Algebra', 'Physics', 'Electrical Engineering', 'Mechanical Engineering', 'Structural Analysis'.",
            },
            difficulty: {
              type: Type.STRING,
              description: "Estimated complexity level: 'Beginner', 'Intermediate', 'Advanced'.",
            },
            transcription: {
              type: Type.STRING,
              description: "An exact, clean LaTeX transcription or readable math text representation of the main equation, matrix, or diagram labels in the image.",
            },
            corePrinciples: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: {
                    type: Type.STRING,
                    description: "Name of the key law, rule, or principle (e.g., 'Integration by Parts', 'Gauss-Jordan Elimination', 'Ohm's Law').",
                  },
                  description: {
                    type: Type.STRING,
                    description: "An explanation of how this principle governs or applies to solving this specific problem.",
                  },
                },
                required: ["name", "description"],
              },
              description: "Major mathematical or engineering principles underlying this problem.",
            },
            steps: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  stepNumber: {
                    type: Type.INTEGER,
                  },
                  title: {
                    type: Type.STRING,
                    description: "Short title summarizing this particular step (e.g., 'Isolate the differential term', 'Set up the auxiliary equation').",
                  },
                  formula: {
                    type: Type.STRING,
                    description: "The mathematical formula, equation, or matrix state at this intermediate step. Use clean LaTeX formatting (e.g. '\\int e^x dx = e^x + C' or similar) or clear algebraic text.",
                  },
                  explanation: {
                    type: Type.STRING,
                    description: "Pedagogical explanation of what is happening in this step, why we do it, and what rules are applied.",
                  },
                },
                required: ["stepNumber", "title", "formula", "explanation"],
              },
              description: "Chronological list of solution steps or component breakdowns.",
            },
            summary: {
              type: Type.STRING,
              description: "A final summary discussing the solution's physical significance, checks, or common engineering applications.",
            },
          },
          required: ["title", "category", "difficulty", "transcription", "corePrinciples", "steps", "summary"],
        },
      },
    });

    const responseText = response.text;
    if (!responseText) {
      return res.status(500).json({ error: "Empty response from Gemini API" });
    }

    const parsedResult = JSON.parse(responseText.trim());
    return res.json(parsedResult);
  } catch (error: any) {
    console.error("Analysis Error:", error);
    return res.status(500).json({
      error: "Failed to analyze image: " + (error.message || error.toString())
    });
  }
});

// 2. Chat / Q&A follow-up with the Tutor API endpoint
app.post("/api/ask-tutor", async (req, res) => {
  try {
    const { problemContext, message, chatHistory } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Missing message" });
    }

    const ai = getAiClient();

    // Prepare previous conversation history format for generateContent
    // Each turn should be formatted as { role: "user" | "model", parts: [{ text: string }] }
    const contents: any[] = [];

    // System instruction sets the persona. We also prepend the problem context to the first user message.
    const systemPrompt = "You are an encouraging, expert Math, Physics, and Engineering tutor. " +
      "You are helping a student understand a specific math equation or engineering problem. " +
      "Answer their question clearly, and keep it pedagogically sound. " +
      "CRITICAL REQUIREMENT FOR FORMULAS: Whenever you present or explain any mathematical formula, equation, system diagram variable, or matrix, " +
      "you MUST package and present them inside clean visual layout blocks that mimic 'image-like cards'. " +
      "Use bold headers and solid blockquote ASCII grids to separate them cleanly. For example:\n" +
      "**FORMULA CARD: [Formula Name/Title]**\n" +
      "> ┌────────────────────────────────────────┐\n" +
      "> │  [Formula/Equation/Matrix Expression]  │\n" +
      "> └────────────────────────────────────────┘\n\n" +
      "Maintain all of your existing advanced abilities: reading uploaded problem screenshots, stating core principles, " +
      "and solving math step-by-step with continuous, unskipped intermediate logic.";

    // Context message explaining what the current problem is
    const contextPrompt = `We are studying this problem:
Title: ${problemContext.title}
Category: ${problemContext.category}
Transcription of problem: ${problemContext.transcription}
Summary of solution: ${problemContext.summary}

Please reference this context to answer the student's questions.`;

    // Construct full contents array for the request
    // We add the context as a prime setup, then previous history, then the latest user question.
    contents.push({
      role: "user",
      parts: [{ text: contextPrompt + "\n\nLet's start our tutoring session. Ask me anything about this problem!" }]
    });

    contents.push({
      role: "model",
      parts: [{ text: `Hello! I have fully analyzed the ${problemContext.title} in ${problemContext.category}. Let's dive in! I'm here to explain the derivation, help with intermediate algebra, explain physical intuition, or address any part of the step-by-step solution. What would you like to explore first?` }]
    });

    // Append chat history
    if (chatHistory && Array.isArray(chatHistory)) {
      chatHistory.forEach((msg: { role: "user" | "assistant"; text: string }) => {
        contents.push({
          role: msg.role === "assistant" ? "model" : "user",
          parts: [{ text: msg.text }]
        });
      });
    }

    // Append the final latest user question
    contents.push({
      role: "user",
      parts: [{ text: message }]
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: systemPrompt,
      },
    });

    const answer = response.text;
    return res.json({ answer });
  } catch (error: any) {
    console.error("Chat Error:", error);
    return res.status(500).json({
      error: "Failed to communicate with tutor: " + (error.message || error.toString())
    });
  }
});

// Vite Middleware integration for dev/prod environments
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
