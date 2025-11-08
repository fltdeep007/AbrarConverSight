// Backend: Gemini API Integration for Image Processing
// Install required package: npm install @google/generative-ai

const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Gemini API
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

/**
 * Process image with Gemini Vision API
 * @param {Buffer|string} imageData - Image buffer or base64 string
 * @param {string} prompt - Optional prompt for image analysis
 * @returns {Promise<Object>} Analysis results
 */
async function processImageWithGemini(imageData, prompt = "Describe this image in detail") {
  try {
    // Use Gemini Pro Vision model
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    // Convert image to proper format
    let imagePart;
    
    if (Buffer.isBuffer(imageData)) {
      // If it's a buffer, convert to base64
      imagePart = {
        inlineData: {
          data: imageData.toString('base64'),
          mimeType: 'image/jpeg' // Adjust based on actual image type
        }
      };
    } else if (typeof imageData === 'string') {
      // If it's already base64
      imagePart = {
        inlineData: {
          data: imageData,
          mimeType: 'image/jpeg'
        }
      };
    }

    // Generate content with image and text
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
      error: error.message
    };
  }
}

/**
 * Express.js Route Handler Example
 */
const express = require('express');
const multer = require('multer');
const router = express.Router();

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept images only
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Only image files are allowed'), false);
    }
    cb(null, true);
  }
});

// Image upload endpoint
router.post('/api/upload-image', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' });
    }

    // Get optional prompt from request
    const prompt = req.body.prompt || "Analyze this image and provide insights";

    // Process image with Gemini
    const result = await processImageWithGemini(req.file.buffer, prompt);

    if (!result.success) {
      return res.status(500).json({ error: result.error });
    }

    // Return analysis results
    res.json({
      success: true,
      data: {
        fileName: req.file.originalname,
        fileSize: req.file.size,
        mimeType: req.file.mimetype,
        analysis: result.analysis,
        timestamp: result.timestamp
      }
    });

  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Failed to process image' });
  }
});

// Alternative: Process multiple images
router.post('/api/upload-images', upload.array('images', 5), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No image files provided' });
    }

    const prompt = req.body.prompt || "Analyze this image";
    
    // Process all images
    const results = await Promise.all(
      req.files.map(file => processImageWithGemini(file.buffer, prompt))
    );

    res.json({
      success: true,
      results: results.map((result, index) => ({
        fileName: req.files[index].originalname,
        analysis: result.analysis,
        success: result.success
      }))
    });

  } catch (error) {
    console.error('Multiple upload error:', error);
    res.status(500).json({ error: 'Failed to process images' });
  }
});

module.exports = { processImageWithGemini, router };