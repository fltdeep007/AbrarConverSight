// server/routes/imageRoutes.ts

import express, { Request, Response, Router } from 'express';
import multer, { FileFilterCallback } from 'multer';
import { GoogleGenerativeAI } from '@google/generative-ai';

const router: Router = express.Router();

// Initialize Gemini API
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

// Configure multer for memory storage
const storage = multer.memoryStorage();

const fileFilter = (
  req: Request,
  file: Express.Multer.File,
  cb: FileFilterCallback
): void => {
  if (!file.mimetype.startsWith('image/')) {
    cb(new Error('Only image files are allowed'));
    return;
  }
  cb(null, true);
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: fileFilter
});

// Type definitions
interface GeminiAnalysisResult {
  success: boolean;
  analysis?: string;
  timestamp?: string;
  error?: string;
}

interface UploadResponse {
  success: boolean;
  data?: {
    fileName: string;
    fileSize: number;
    mimeType: string;
    analysis: string;
    timestamp: string;
  };
  error?: string;
}

// Analyze image with Gemini
async function analyzeImageWithGemini(
  imageBuffer: Buffer,
  mimeType: string,
  prompt: string = "Analyze this image in detail"
): Promise<GeminiAnalysisResult> {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const imagePart = {
      inlineData: {
        data: imageBuffer.toString('base64'),
        mimeType: mimeType
      }
    };

    const result = await model.generateContent([prompt, imagePart]);
    const response = await result.response;
    const text = response.text();

    return {
      success: true,
      analysis: text,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error('Gemini API Error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

// Image upload endpoint
router.post('/upload-image', upload.single('image'), async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({
        success: false,
        error: 'No image file provided'
      } as UploadResponse);
      return;
    }

    const prompt = req.body.prompt || "Analyze this image and provide detailed insights";

    // Analyze image with Gemini
    const result = await analyzeImageWithGemini(
      req.file.buffer,
      req.file.mimetype,
      prompt
    );

    if (!result.success) {
      res.status(500).json({
        success: false,
        error: result.error || 'Failed to analyze image'
      } as UploadResponse);
      return;
    }

    res.json({
      success: true,
      data: {
        fileName: req.file.originalname,
        fileSize: req.file.size,
        mimeType: req.file.mimetype,
        analysis: result.analysis!,
        timestamp: result.timestamp!
      }
    } as UploadResponse);

  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to process image'
    } as UploadResponse);
  }
});

// Export the router as default
export default router;