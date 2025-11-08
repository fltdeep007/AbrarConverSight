import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader2, CheckCircle, XCircle, Sparkles, Upload, X, Copy, RefreshCw, Zap, Shield, FileImage } from "lucide-react";

interface AnalysisResult {
  fileName: string;
  fileSize: number;
  mimeType: string;
  analysis: string;
  timestamp: string;
}

const ImageUploader = ({ onImageUpload, currentImage, onRemoveImage }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      onImageUpload(file);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      onImageUpload(file);
    }
  };

  return (
    <div className="space-y-4">
      {!currentImage ? (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`relative border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300 cursor-pointer group hover:border-blue-400 hover:bg-blue-50/50 ${
            isDragging ? 'border-blue-500 bg-blue-50/70 scale-[1.02]' : 'border-gray-300 bg-gray-50/30'
          }`}
        >
          <input
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          <div className="flex flex-col items-center gap-4">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full blur-xl opacity-30 group-hover:opacity-50 transition-opacity"></div>
              <div className="relative bg-gradient-to-br from-blue-500 to-purple-600 p-4 rounded-full">
                <Upload className="h-8 w-8 text-white" />
              </div>
            </div>
            <div className="space-y-2">
              <p className="text-lg font-semibold text-gray-700 group-hover:text-blue-600 transition-colors">
                Drop your image here
              </p>
              <p className="text-sm text-gray-500">
                or click to browse • JPG, PNG, WEBP up to 10MB
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="relative group rounded-2xl overflow-hidden shadow-lg bg-gradient-to-br from-gray-50 to-gray-100 p-4">
          <div className="relative rounded-xl overflow-hidden">
            <img 
              src={currentImage} 
              alt="Preview" 
              className="w-full h-auto max-h-96 object-contain rounded-xl"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          </div>
          <Button
            onClick={onRemoveImage}
            variant="destructive"
            size="sm"
            className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transition-all duration-300 transform group-hover:scale-110 shadow-lg"
          >
            <X className="h-4 w-4 mr-1" />
            Remove
          </Button>
        </div>
      )}
    </div>
  );
};

const Index = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [prompt, setPrompt] = useState("Classify this image and provide detailed information about what you see");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  // Sample result for demonstration
  const sampleResult = {
    fileName: "steel_structure.jpg",
    fileSize: 245000,
    mimeType: "image/jpeg",
    analysis: `This image is a detailed 3D rendering or CAD model view of a multi-story steel structure, likely a part of an industrial building, access tower, or similar construction, set against an outdoor background. Here's a detailed breakdown:

Main Structure (Foreground):

Columns: Prominent vertical support columns are painted a vibrant red. They appear to be I-beams or H-section profiles, extending upwards beyond the visible frame.

Beams: Horizontal support beams are painted a distinct blue. These are also I-beam or H-section profiles. They connect to the red columns via robust, bolted connections, which consist of flat, dark grey/black plates secured with multiple dark bolts (typically four per connection plate).

Stairs: A significant grey/silver staircase ascends from the lower-left towards the upper-right. It features open treads and is supported by inclined stringers. The material appears to be metal, possibly galvanized steel.

Railings: Matching the stairs in color and material, grey/silver tubular railings run along the side of the stairs and what appears to be an intermediate landing or platform on the right.

Landings/Platforms: A flat, grey/silver platform or landing is visible on the right side of the image, supported by the blue horizontal beams. Another implicit landing exists where the stairs begin.

Bracing/Secondary Supports: Diagonal and horizontal bracing elements, painted a bright green, are visible. These connect the blue beams to the red columns, particularly noticeable beneath the landing on the right, providing additional structural stability. Some green elements also appear to be secondary joists or supports for the grey platforms.

Digital Overlays and Annotations:

Measurement: A bright yellow line with two yellow circular markers indicates a measurement. A dark rectangular box attached to this line displays "219.523_in" (indicating a length of 219.523 inches) and coordinates "0.2, 177.3, 129.2" (likely XYZ coordinates). This suggests the image is from a CAD or 3D modeling software where measurements and point data can be displayed.

Verification/ID: On the far right, a horizontal green line with a green dot extends from the blue beam, ending with "a1 ✔". This could indicate an element ID ("a1") that has been verified or a specific point of interest.

Background:

Sky: The background features an overcast or cloudy sky, predominantly grey and white.

Ground: A flat, dark grey surface, resembling asphalt or concrete, forms the ground plane.

Distant Structures: In the middle distance, there are several industrial-looking buildings, appearing somewhat dilapidated or abandoned, with visible windows (some broken) and a muted color palette of browns and greys.

Vegetation: A few trees with green foliage are visible behind the distant buildings on the right side.

Text on Ground: Partially visible and inverted on the ground plane, beneath the stairs, is some stylized text that appears to be "PXYYJ" or similar, possibly a watermark or brand logo from the rendering software.

Overall Impression:

The image presents a clear, almost schematic view of a steel framework. The use of distinct, bold colors (red, blue, green) for different structural components helps to visually differentiate them and is typical of construction planning, BIM (Building Information Modeling), or CAD renderings to convey specific material types, functions, or design phases. The high level of detail, including bolted connections, suggests a focus on engineering or construction specifics. The external background adds context, making the rendered structure appear integrated into a larger environment.`,
    timestamp: new Date().toISOString(),
  };

  const showToast = (title, description, variant = "default") => {
    console.log(`${variant}: ${title} - ${description}`);
  };

  const handleImageUpload = (file) => {
    setSelectedFile(file);
    setResult(null);
    setError(null);
    
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);

    showToast("Image uploaded", `${file.name} is ready to analyze`);
  };

  const handleRemoveImage = () => {
    setSelectedFile(null);
    setPreviewUrl("");
    setResult(null);
    setError(null);
    
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedFile) {
      setError("Please select an image first");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("image", selectedFile);
      formData.append("prompt", prompt);

      const response = await fetch("http://localhost:5000/api/gemini/image", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        const newResult = {
          fileName: selectedFile.name,
          fileSize: selectedFile.size,
          mimeType: selectedFile.type,
          analysis: data.output,
          timestamp: new Date().toISOString(),
        };

        setResult(newResult);
        showToast("Analysis complete!", "Your image has been analyzed successfully");
      } else {
        setError(data.error || "Failed to analyze image");
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Network error occurred";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (result) {
      navigator.clipboard.writeText(result.analysis);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      showToast("Copied!", "Analysis copied to clipboard");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/20">
      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-200/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-200/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
      </div>

      <div className="relative container mx-auto py-12 px-4 max-w-6xl">
        <div className="space-y-8">
          {/* Enhanced Header */}
          <div className="text-center space-y-4">
            <div className="inline-flex items-center gap-3 bg-white/80 backdrop-blur-sm px-6 py-3 rounded-full shadow-lg border border-gray-200/50">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full blur-md opacity-50 animate-pulse"></div>
                <Sparkles className="relative h-8 w-8 text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600" style={{ filter: 'drop-shadow(0 0 8px rgba(59, 130, 246, 0.5))' }} />
              </div>
              <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                Conversight
              </h1>
            </div>
            <p className="text-gray-600 text-xl font-medium">
              Deep Learning Model for Image Classification ✨
            </p>
            <div className="flex items-center justify-center gap-6 text-sm text-gray-500">
              <span className="flex items-center gap-1">
                <Zap className="h-4 w-4 text-yellow-500" />
                Lightning Fast
              </span>
              <span className="flex items-center gap-1">
                <Shield className="h-4 w-4 text-green-500" />
                Secure
              </span>
              <span className="flex items-center gap-1">
                <FileImage className="h-4 w-4 text-blue-500" />
                Multi-format
              </span>
            </div>
          </div>

          {/* Main Card with Glass Effect */}
          <Card className="border-0 shadow-2xl bg-white/90 backdrop-blur-xl overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500"></div>
            
            <CardHeader className="pb-4">
              <CardTitle className="text-3xl bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                Image Analysis Studio
              </CardTitle>
              <CardDescription className="text-base text-gray-600">
                Upload an image and let our Deep Learning model classify it
              </CardDescription>
            </CardHeader>
            
            <CardContent className="space-y-6 p-8">
              {/* Prompt Input with Enhanced Design */}
              <div className="space-y-3">
                <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-purple-500" />
                  Custom Analysis Prompt
                </label>
                <Textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="What would you like to discover about this image?"
                  className="min-h-[120px] resize-none border-2 focus:border-purple-400 rounded-xl text-base transition-all duration-300 focus:shadow-lg focus:shadow-purple-100"
                  disabled={loading}
                />
                <p className="text-xs text-gray-500 flex items-center gap-1">
                  💡 Pro tip: Be specific and creative with your prompts for amazing results
                </p>
              </div>

              {/* Image Uploader */}
              <div className="space-y-4">
                <ImageUploader
                  onImageUpload={handleImageUpload}
                  currentImage={previewUrl}
                  onRemoveImage={handleRemoveImage}
                />

                {/* Enhanced Analyze Button */}
                {selectedFile && !result && (
                  <Button
                    onClick={handleAnalyze}
                    disabled={loading}
                    className="w-full h-14 text-lg font-semibold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 hover:from-blue-700 hover:via-purple-700 hover:to-pink-700 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] rounded-xl"
                    size="lg"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="mr-3 h-6 w-6 animate-spin" />
                        Analyzing Image...
                      </>
                    ) : (
                      <>
                        <Sparkles className="mr-3 h-6 w-6" />
                        Classify Image
                      </>
                    )}
                  </Button>
                )}
              </div>

              {/* Enhanced Error Alert */}
              {error && (
                <Alert variant="destructive" className="border-2 rounded-xl animate-in fade-in slide-in-from-top-2 duration-300">
                  <XCircle className="h-5 w-5" />
                  <AlertTitle className="text-lg font-semibold">Analysis Error</AlertTitle>
                  <AlertDescription className="text-base">{error}</AlertDescription>
                </Alert>
              )}

              {/* Enhanced Success Result */}
              {result && (
                <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <Alert className="border-2 border-green-200 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl shadow-lg">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <AlertTitle className="text-xl font-bold text-green-900 flex items-center gap-2">
                      Analysis Complete! 🎉
                    </AlertTitle>
                    <AlertDescription>
                      <div className="mt-6 space-y-4">
                        {/* Enhanced File Details */}
                        <div className="p-5 bg-white/80 backdrop-blur-sm rounded-xl border-2 border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-300">
                          <h4 className="font-bold text-base mb-3 text-gray-800 flex items-center gap-2">
                            📁 File Information
                          </h4>
                          <div className="grid grid-cols-2 gap-3 text-sm">
                            <div className="space-y-1">
                              <p className="text-gray-500 text-xs uppercase tracking-wide">Name</p>
                              <p className="font-semibold text-gray-800 truncate">{result.fileName}</p>
                            </div>
                            <div className="space-y-1">
                              <p className="text-gray-500 text-xs uppercase tracking-wide">Size</p>
                              <p className="font-semibold text-gray-800">{(result.fileSize / 1024).toFixed(2)} KB</p>
                            </div>
                            <div className="space-y-1">
                              <p className="text-gray-500 text-xs uppercase tracking-wide">Type</p>
                              <p className="font-semibold text-gray-800">{result.mimeType}</p>
                            </div>
                            <div className="space-y-1">
                              <p className="text-gray-500 text-xs uppercase tracking-wide">Analyzed</p>
                              <p className="font-semibold text-gray-800">{new Date(result.timestamp).toLocaleString()}</p>
                            </div>
                          </div>
                        </div>

                        {/* Enhanced Analysis Result */}
                        <div className="p-6 bg-gradient-to-br from-white to-blue-50/30 rounded-xl border-2 border-blue-200 shadow-md">
                          <h4 className="font-bold text-lg mb-4 text-gray-800 flex items-center gap-2">
                            <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg">
                              <Sparkles className="h-5 w-5 text-white" />
                            </div>
                            Classification Result
                          </h4>
                          <div className="prose prose-sm max-w-none">
                            {result.analysis && typeof result.analysis === "object" ? (
  <div className="space-y-6">
    {result.analysis.title && (
      <h2 className="text-2xl font-bold text-gray-900">{result.analysis.title}</h2>
    )}

    {result.analysis.summary && (
      <p className="text-gray-700 text-base">{result.analysis.summary}</p>
    )}

    {Array.isArray(result.analysis.sections) && (
      <div className="space-y-5 mt-4">
        {result.analysis.sections.map((section, idx) => (
          <div key={idx} className="border-l-4 border-blue-400 pl-4">
            <h3 className="font-bold text-lg text-blue-800 mb-1">
              {section.topic}
            </h3>
            <p className="text-gray-700 leading-relaxed">{section.details}</p>
          </div>
        ))}
      </div>
    )}
  </div>
) : (
  <p className="text-base leading-relaxed text-gray-700 whitespace-pre-wrap">
    {result.analysis}
  </p>
)}

                          </div>
                        </div>

                        {/* Enhanced Action Buttons */}
                        <div className="flex gap-3">
                          <Button
                            onClick={handleRemoveImage}
                            variant="outline"
                            className="flex-1 h-12 border-2 hover:border-blue-400 hover:bg-blue-50 transition-all duration-300 rounded-xl font-semibold"
                          >
                            <RefreshCw className="mr-2 h-4 w-4" />
                            Analyze Another
                          </Button>
                          <Button
                            onClick={handleCopy}
                            className="flex-1 h-12 bg-gradient-to-r from-gray-700 to-gray-900 hover:from-gray-800 hover:to-black transition-all duration-300 rounded-xl font-semibold"
                          >
                            {copied ? (
                              <>
                                <CheckCircle className="mr-2 h-4 w-4" />
                                Copied!
                              </>
                            ) : (
                              <>
                                <Copy className="mr-2 h-4 w-4" />
                                Copy Analysis
                              </>
                            )}
                          </Button>
                        </div>
                      </div>
                    </AlertDescription>
                  </Alert>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Enhanced Info Cards */}
          <div className="grid md:grid-cols-3 gap-6">
            <Card className="border-0 shadow-xl bg-gradient-to-br from-blue-50 to-blue-100/50 backdrop-blur-xl hover:shadow-2xl transition-all duration-300 hover:scale-[1.02] group">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2 text-blue-900">
                  <div className="p-2 bg-blue-500 rounded-lg group-hover:scale-110 transition-transform duration-300">
                    <Zap className="h-5 w-5 text-white" />
                  </div>
                  How it Works
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ol className="text-sm text-gray-700 space-y-3">
                  <li className="flex items-start gap-2">
                    <span className="flex-shrink-0 w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs font-bold">1</span>
                    <span>Upload your image via drag & drop or click</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="flex-shrink-0 w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs font-bold">2</span>
                    <span>Customize your analysis prompt</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="flex-shrink-0 w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs font-bold">3</span>
                    <span>Click "Analyze" and wait for magic</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="flex-shrink-0 w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs font-bold">4</span>
                    <span>Get AI-powered insights instantly</span>
                  </li>
                </ol>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-xl bg-gradient-to-br from-purple-50 to-purple-100/50 backdrop-blur-xl hover:shadow-2xl transition-all duration-300 hover:scale-[1.02] group">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2 text-purple-900">
                  <div className="p-2 bg-purple-500 rounded-lg group-hover:scale-110 transition-transform duration-300">
                    <Sparkles className="h-5 w-5 text-white" />
                  </div>
                  Key Features
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="text-sm text-gray-700 space-y-3">
                  <li className="flex items-center gap-2">
                    <span className="text-purple-500">✓</span>
                    <span>Powered by Deep Learning</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-purple-500">✓</span>
                    <span>Custom classification prompts</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-purple-500">✓</span>
                    <span>JPG, PNG, WEBP support</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-purple-500">✓</span>
                    <span>Lightning-fast results</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-xl bg-gradient-to-br from-pink-50 to-pink-100/50 backdrop-blur-xl hover:shadow-2xl transition-all duration-300 hover:scale-[1.02] group">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2 text-pink-900">
                  <div className="p-2 bg-pink-500 rounded-lg group-hover:scale-110 transition-transform duration-300">
                    <Shield className="h-5 w-5 text-white" />
                  </div>
                  Secure & Private
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="text-sm text-gray-700 space-y-3">
                  <li className="flex items-center gap-2">
                    <span className="text-pink-500">🔒</span>
                    <span>Secure image processing</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-pink-500">🔒</span>
                    <span>No data storage</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-pink-500">🔒</span>
                    <span>Privacy-first design</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-pink-500">🔒</span>
                    <span>Encrypted connections</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;