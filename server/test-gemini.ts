import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";
dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) throw new Error("❌ GEMINI_API_KEY not found in .env");

const genAI = new GoogleGenerativeAI(apiKey);

async function test() {
  // Use a supported model name
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-pro" });
  const result = await model.generateContent("Hello Gemini! Tell me a fun fact.");
  console.log("✅ Response:", result.response.text());
}

test().catch(console.error);