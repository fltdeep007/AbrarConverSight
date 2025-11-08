// server/index.ts
import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import dotenv from "dotenv";
import multer from "multer";
import fs from "fs";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Initialize  client
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) console.warn("❌ API_KEY not found in .env");
const ai = new GoogleGenAI({ apiKey });

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  credentials: true,
}));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Multer setup for multipart/form-data image uploads
const upload = multer({ dest: "uploads/" });

// Logging middleware
app.use((req: Request, res: Response, next: NextFunction) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

/* -------------------------------------------------------
   🧠 Gemini - Image Understanding Endpoint
------------------------------------------------------- */
app.post("/api/gemini/image", upload.single("image"), async (req: Request, res: Response) => {
  try {
    let base64Image: string | undefined;

    // Case 1: Image uploaded via multipart/form-data
    if (req.file) {
      base64Image = fs.readFileSync(req.file.path, { encoding: "base64" });
      fs.unlinkSync(req.file.path); // clean up uploaded temp file
    }
    // Case 2: Image sent as base64 in JSON body
    else if (req.body.imageBase64) {
      base64Image = req.body.imageBase64;
    }

    if (!base64Image) {
      return res.status(400).json({ success: false, error: "No image provided (use 'image' file or 'imageBase64')." });
    }

    // Optional text prompt
    const prompt = req.body.prompt || "Describe this image.";

   const response = await ai.models.generateContent({
  model: "gemini-2.5-flash",
  contents: [
    {
      inlineData: {
        mimeType: "image/jpeg",
        data: base64Image,
      },
    },
    {
      text: `
        Analyze this image in a **structured format** and return only JSON.
        The JSON should follow this format:
        {
          "title": "Short overall title",
          "summary": "1-2 sentence general summary",
          "sections": [
            {
              "topic": "Topic name (like 'Color Scheme' or 'Main Object')",
              "details": "Full detailed explanation"
            }
          ]
        }

        ⚠️ Important:
        - Return **valid JSON only**, no markdown, no code blocks.
        - Each topic should describe one distinct aspect of the image.
        - If some topics aren't relevant, skip them.

        Prompt: ${prompt}
      `,
    },
  ],
});
//@ts-ignore
const rawText = response.response?.text?.() || response.text || "";

// Try to extract JSON safely
let structuredOutput;
try {
  structuredOutput = JSON.parse(rawText);
} catch (err) {
  const match = rawText.match(/\{[\s\S]*\}/);
  structuredOutput = match ? JSON.parse(match[0]) : { summary: rawText };
}

res.json({ success: true, output: structuredOutput });



  } catch (err: any) {
    console.error("❌ Gemini image error:", err.message);
    res.status(500).json({ success: false, error: err.message || "Internal Gemini error." });
  }
});

/* -------------------------------------------------------
   🩺 Health check endpoint
------------------------------------------------------- */
app.get("/health", (req: Request, res: Response) => {
  res.json({
    status: "OK",
    message: "Server is running",
    geminiConfigured: !!process.env.GEMINI_API_KEY,
    timestamp: new Date().toISOString(),
  });
});

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({ success: false, error: "Route not found" });
});

// Error handler
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error("Error:", err);
  res.status(500).json({ success: false, error: err.message || "Internal server error" });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`✅ API configured: ${!!process.env.GEMINI_API_KEY}`);
});
