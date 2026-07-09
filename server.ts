import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json({ limit: "10mb" }));

// Lazy initializer for Google Gen AI
let aiClient: GoogleGenAI | null = null;

function getAIClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is not configured. Please add it via the Secrets panel in the AI Studio settings.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// API Routes
// 1. Analyze Resume and provide ATS Score, Improvements, and Missing Skills
app.post("/api/analyze-resume", async (req, res) => {
  try {
    const { resumeData } = req.body;
    if (!resumeData) {
      return res.status(400).json({ error: "Missing resume data" });
    }

    const ai = getAIClient();

    const systemPrompt = `You are an expert ATS (Applicant Tracking System) parser and elite Technical HR Recruiter.
Your job is to analyze a fresher's resume details and calculate an accurate ATS compliance score (out of 100), identify precisely 5 actionable improvements, list missing critical keywords/skills for their target role, and offer polished suggestions.

Target Role is: ${resumeData.targetRole || "Software Engineer"}

Analyze the provided resume against these criteria:
1. Formatting & ATS-friendliness (no tables, standard sections).
2. Use of strong action verbs (e.g., "Designed", "Engineered", "Optimized" vs "helped in", "worked on").
3. Inclusion of impact, metrics, and technologies.
4. Completeness of critical sections (Objective, Education, Skills, Projects, Internship, Certifications, Hobbies, etc.).
5. Keyword match for the role:
   - Software Engineer: Algorithms, Data Structures, Git, Testing, System Design basics.
   - Python Developer: Django/Flask, Pandas/NumPy, Scripting, REST APIs, OOPs.
   - Java Developer: Spring Boot, Spring MVC, OOPs, Hibernate, Maven, Collections.
   - Full Stack Developer: Front-end (React/HTML/CSS), Back-end (Node/Express/Python/Java), Database (SQL/NoSQL), REST APIs, Deployment.

Resume JSON data to analyze:
${JSON.stringify(resumeData, null, 2)}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: "Analyze the resume and return a structured feedback report.",
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: {
              type: Type.INTEGER,
              description: "ATS score from 20 to 100. Be critical and professional, typical freshers without polished action words should score 50-70. If very good, 80-95."
            },
            improvements: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Exactly 5 constructive, highly specific improvements based on this actual resume. Highlight grammar, action words, or missing context in specific lines."
            },
            missingSkills: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Technical skills, frameworks, or tools relevant to the target role that are missing or should be added to boost chances."
            },
            projectSuggestions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  original: { type: Type.STRING, description: "Title of the project or original sentence." },
                  suggested: { type: Type.STRING, description: "ATS-optimized bullet points using strong action verbs, specific tech stack tools, and metrics if possible." }
                },
                required: ["original", "suggested"]
              },
              description: "List of actionable wording rewrites for 1-2 of their projects."
            },
            objectiveSuggestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Exactly 3 distinct, high-impact career objective statements tailored for freshers looking for the chosen target role."
            }
          },
          required: ["score", "improvements", "missingSkills", "projectSuggestions", "objectiveSuggestions"]
        }
      }
    });

    const resultText = response.text || "{}";
    const data = JSON.parse(resultText);
    res.json(data);
  } catch (error: any) {
    console.error("Error in /api/analyze-resume:", error);
    res.status(500).json({ error: error.message || "An internal error occurred during analysis." });
  }
});

// 2. Polish arbitrary text (Project/Internship bullets) into high-impact ATS bullet points
app.post("/api/polish-text", async (req, res) => {
  try {
    const { text, context, role } = req.body;
    if (!text) {
      return res.status(400).json({ error: "Missing text to polish" });
    }

    const ai = getAIClient();

    const systemPrompt = `You are an expert ATS writer. Take the following raw sentence describing a software engineering project or internship task, and rewrite it into 3 alternative high-impact, professional ATS-friendly bullet points.
Rules:
1. Start with a strong, distinctive action verb (e.g. "Spearheaded", "Architected", "Engineered", "Optimized", "Formulated").
2. Include technical context, tools used, and a simulated but highly realistic metric of performance or scale (e.g., 'boosting efficiency by 25%', 'cutting latency by 40ms', 'increasing code coverage to 92%') if not already present.
3. Keep it brief, professional, and ATS-optimized (no tables, no columns, standard text format).
4. Do not use generic placeholders like [technology X], fill it with realistic software tech relevant to their context (e.g., React, Express, Python, SQL, Git).

Target Role: ${role || "Software Engineer"}
Context of sentence: ${context || "Project description"}
Sentence: "${text}"`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: "Generate 3 high-impact alternative bullets.",
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "Exactly 3 polished bullet point alternatives."
        }
      }
    });

    const resultText = response.text || "[]";
    const alternatives = JSON.parse(resultText);
    res.json({ alternatives });
  } catch (error: any) {
    console.error("Error in /api/polish-text:", error);
    res.status(500).json({ error: error.message || "Failed to polish text" });
  }
});

// 3. Generate high-impact objective statements based on targeted skills
app.post("/api/generate-objective", async (req, res) => {
  try {
    const { role, skills } = req.body;
    const ai = getAIClient();

    const systemPrompt = `You are an HR recruiter. Write 3 highly tailored, modern, and compelling career objective statements for a fresher graduate's resume.
The objectives must be ATS-friendly, target the role of "${role || "Software Engineer"}", and make elegant use of some of these skills/keywords if provided: "${skills || "general coding"}".
Keep them around 2-3 sentences each, sounding ambitious yet realistic for a fresher graduate. No generic boilerplate. Do not include placeholders.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: "Generate 3 career objective statements.",
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "Exactly 3 tailored objective options."
        }
      }
    });

    const resultText = response.text || "[]";
    const objectives = JSON.parse(resultText);
    res.json({ objectives });
  } catch (error: any) {
    console.error("Error in /api/generate-objective:", error);
    res.status(500).json({ error: error.message || "Failed to generate objectives" });
  }
});

// Vite Middleware for dev or serving static files in production
async function bootstrap() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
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

bootstrap();
