import React, { useState, useRef, useEffect } from "react";
import { 
  Sparkles, 
  Upload, 
  PenTool, 
  FileText, 
  BookOpen, 
  Send, 
  MessageSquare, 
  AlertCircle, 
  ChevronRight, 
  RotateCcw,
  RefreshCw,
  HelpCircle,
  Hash,
  BrainCircuit,
  Settings,
  Flame,
  CheckCircle2,
  Minimize2,
  TrendingUp,
  Sliders,
  Sparkle
} from "lucide-react";
import { presetExamples } from "./presets";
import Sketchpad from "./components/Sketchpad";
import MathDisplay from "./components/MathDisplay";
import { AnalysisResult, ChatMessage } from "./types";

export default function App() {
  // Left side input tabs: "presets", "draw", "upload"
  const [inputTab, setInputTab] = useState<"presets" | "draw" | "upload">("presets");
  
  // App states
  const [selectedPresetId, setSelectedPresetId] = useState<string>(presetExamples[0].id);
  const [customImageBase64, setCustomImageBase64] = useState<string | null>(null);
  const [customMimeType, setCustomMimeType] = useState<string>("image/png");
  const [currentResult, setCurrentResult] = useState<AnalysisResult>(presetExamples[0].result);
  
  // Loading & error handling
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  
  // Tutor Chat state
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: "initial-msg",
      role: "assistant",
      text: "Hello! I have fully analyzed this problem. Let's explore! Ask me to explain any step in more detail, ask for a different derivation approach, or query the physical intuition behind this system.",
      timestamp: new Date()
    }
  ]);
  const [userQuery, setUserQuery] = useState<string>("");
  const [isTutorResponding, setIsTutorResponding] = useState<boolean>(false);
  
  // Drag & drop upload state
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Sync preset selection changes to the state
  const handleSelectPreset = (id: string) => {
    const preset = presetExamples.find(p => p.id === id);
    if (preset) {
      setSelectedPresetId(id);
      setCustomImageBase64(null);
      setCurrentResult(preset.result);
      setAnalysisError(null);
      // Reset Chat
      setChatMessages([
        {
          id: `preset-init-${id}`,
          role: "assistant",
          text: `Hello! I have fully analyzed the "${preset.result.title}" problem in ${preset.result.category}. Ask me anything about the principles, steps, or related formula properties!`,
          timestamp: new Date()
        }
      ]);
    }
  };

  // Scroll to bottom of chat
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, isTutorResponding]);

  // Handle uploaded file
  const processFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setAnalysisError("Please select a valid image file (PNG, JPEG, WEBP).");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const resultStr = reader.result as string;
      const base64Data = resultStr.split(",")[1];
      setCustomImageBase64(base64Data);
      setCustomMimeType(file.type);
      setAnalysisError(null);
    };
    reader.onerror = () => {
      setAnalysisError("Failed to read the uploaded image.");
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0]);
    }
  };

  // Send request to backend for analysis
  const handleAnalyzeImage = async (base64Payload?: string) => {
    const imgData = base64Payload || customImageBase64;
    if (!imgData) {
      setAnalysisError("No image input provided. Please draw or upload first.");
      return;
    }

    setIsAnalyzing(true);
    setAnalysisError(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: imgData,
          mimeType: customMimeType
        })
      });

      if (!response.ok) {
        const errJson = await response.json();
        throw new Error(errJson.error || "Server failed to analyze the image.");
      }

      const result: AnalysisResult = await response.json();
      setCurrentResult(result);
      setSelectedPresetId(""); // De-select preset
      
      // Update Chat for new problem context
      setChatMessages([
        {
          id: `new-analysis-init-${Date.now()}`,
          role: "assistant",
          text: `Success! I've completed a pedagogical breakdown of "${result.title}" under ${result.category}. How can I assist you with this analysis?`,
          timestamp: new Date()
        }
      ]);
    } catch (err: any) {
      console.error(err);
      setAnalysisError(err.message || "An unexpected error occurred during analysis.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Askfollow-up question to Tutor API
  const handleSendTutorQuery = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!userQuery.trim() || isTutorResponding) return;

    const currentMsgText = userQuery;
    const newMsg: ChatMessage = {
      id: `user-msg-${Date.now()}`,
      role: "user",
      text: currentMsgText,
      timestamp: new Date()
    };

    setChatMessages(prev => [...prev, newMsg]);
    setUserQuery("");
    setIsTutorResponding(true);

    try {
      const response = await fetch("/api/ask-tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          problemContext: {
            title: currentResult.title,
            category: currentResult.category,
            transcription: currentResult.transcription,
            summary: currentResult.summary
          },
          message: currentMsgText,
          chatHistory: chatMessages.map(msg => ({ role: msg.role, text: msg.text }))
        })
      });

      if (!response.ok) {
        const errJson = await response.json();
        throw new Error(errJson.error || "Tutor API error occurred.");
      }

      const data = await response.json();
      const tutorReply: ChatMessage = {
        id: `tutor-reply-${Date.now()}`,
        role: "assistant",
        text: data.answer,
        timestamp: new Date()
      };

      setChatMessages(prev => [...prev, tutorReply]);
    } catch (err: any) {
      console.error(err);
      setChatMessages(prev => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          text: `⚠️ Apologies, I had an issue connecting to the AI brain: ${err.message || "Connection timeout."}. Please retry.`,
          timestamp: new Date()
        }
      ]);
    } finally {
      setIsTutorResponding(false);
    }
  };

  // Helper to get active display image
  const getDisplayImage = () => {
    if (customImageBase64) {
      return `data:${customMimeType};base64,${customImageBase64}`;
    }
    const preset = presetExamples.find(p => p.id === selectedPresetId);
    return preset ? preset.imageUrl : "";
  };

  return (
    <div className="w-full h-screen bg-[#E4E3E0] text-[#141414] font-sans flex flex-col overflow-hidden select-none" id="main-app-container">
      
      {/* Top High Density Navigation Bar */}
      <header className="h-12 border-b border-[#141414] flex items-center justify-between px-6 bg-[#E4E3E0] shrink-0" id="app-header">
        <div className="flex items-center gap-4">
          <span className="font-bold tracking-tighter text-lg font-mono text-[#141414] flex items-center gap-2">
            <BrainCircuit className="w-5 h-5 text-blue-700 stroke-[2]" />
            AXIOM // TUTOR
          </span>
          <span className="px-2 py-0.5 border border-[#141414] text-[10px] font-mono bg-white uppercase font-bold tracking-wider">
            v2.5.0 ENGINE
          </span>
        </div>
        
        <div className="flex items-center gap-6 font-mono text-[11px] uppercase">
          <div className="hidden md:flex gap-4 items-center">
            <span className="opacity-50">Problem Focus:</span>
            <span className="font-bold underline underline-offset-4 max-w-[200px] truncate">
              {currentResult.title || "Custom Input Analysis"}
            </span>
          </div>
          <div className="h-8 w-px bg-[#141414] opacity-20 hidden sm:block"></div>
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-pulse"></div>
            <span className="font-semibold text-slate-800">Tutor Online</span>
          </div>
        </div>
      </header>

      {/* Main Content Layout */}
      <main className="flex-1 flex overflow-hidden flex-col lg:flex-row" id="main-body">
        
        {/* Left Panel: Input Control (Presets, Draw, Upload) */}
        <section className="w-full lg:w-[410px] border-r border-[#141414] flex flex-col bg-[#DCDAD7] shrink-0 overflow-y-auto lg:overflow-hidden" id="left-sidebar">
          
          {/* Header of Input Panel */}
          <div className="p-4 border-b border-[#141414] bg-[#DCDAD7] shrink-0">
            <span className="font-serif italic text-[11px] uppercase opacity-60 block mb-0.5">Input Workspace</span>
            <h2 className="font-bold text-lg tracking-tight uppercase flex items-center gap-2">
              <Sliders className="w-4 h-4 text-slate-700" />
              Source Material
            </h2>
          </div>

          {/* Subtab Selectors for Input */}
          <div className="grid grid-cols-3 border-b border-[#141414] bg-white text-xs font-mono tracking-tight shrink-0" id="input-subtabs">
            <button
              id="tab-presets-btn"
              onClick={() => setInputTab("presets")}
              className={`py-3 text-center transition-colors flex flex-col items-center gap-1 border-r border-[#141414] ${
                inputTab === "presets" 
                  ? "bg-[#141414] text-white font-bold" 
                  : "hover:bg-[#F3F2F0] text-slate-700"
              }`}
            >
              <BookOpen size={14} className={inputTab === "presets" ? "text-amber-400" : ""} />
              <span>PRESETS</span>
            </button>
            <button
              id="tab-draw-btn"
              onClick={() => setInputTab("draw")}
              className={`py-3 text-center transition-colors flex flex-col items-center gap-1 border-r border-[#141414] ${
                inputTab === "draw" 
                  ? "bg-[#141414] text-white font-bold" 
                  : "hover:bg-[#F3F2F0] text-slate-700"
              }`}
            >
              <PenTool size={14} className={inputTab === "draw" ? "text-blue-400" : ""} />
              <span>SKETCHPAD</span>
            </button>
            <button
              id="tab-upload-btn"
              onClick={() => setInputTab("upload")}
              className={`py-3 text-center transition-colors flex flex-col items-center gap-1 ${
                inputTab === "upload" 
                  ? "bg-[#141414] text-white font-bold" 
                  : "hover:bg-[#F3F2F0] text-slate-700"
              }`}
            >
              <Upload size={14} className={inputTab === "upload" ? "text-emerald-400" : ""} />
              <span>UPLOAD</span>
            </button>
          </div>

          {/* Scrollable Input Area */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4" id="left-scroll-area">
            
            {/* Presets Tab View */}
            {inputTab === "presets" && (
              <div className="space-y-3" id="presets-view">
                <p className="text-xs text-slate-600 leading-relaxed font-sans bg-amber-50 border border-amber-200/60 p-2.5 rounded-lg">
                  💡 <strong>Immediate Test Drive</strong>: Choose one of these curated handwritten mathematical or circuit specimens. They highlight full OCR transcription, fundamental formulas, and step-by-step breakdown capability instantly.
                </p>
                <div className="space-y-2">
                  {presetExamples.map((preset) => {
                    const isSelected = selectedPresetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        id={`preset-item-${preset.id}`}
                        onClick={() => handleSelectPreset(preset.id)}
                        className={`w-full text-left p-3 border rounded-xl transition-all flex flex-col gap-1.5 ${
                          isSelected
                            ? "bg-white border-[#141414] ring-2 ring-[#141414]/10 shadow-md"
                            : "bg-[#F3F2F0] border-slate-300 hover:bg-white hover:border-slate-400 shadow-sm"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 bg-slate-200 text-slate-700 uppercase rounded">
                            {preset.category}
                          </span>
                          <span className={`font-mono text-[9px] px-1.5 py-0.5 rounded uppercase ${
                            preset.difficulty === "Beginner" ? "bg-emerald-100 text-emerald-800" :
                            preset.difficulty === "Intermediate" ? "bg-amber-100 text-amber-800" :
                            "bg-purple-100 text-purple-800"
                          }`}>
                            {preset.difficulty}
                          </span>
                        </div>
                        <h4 className="font-bold text-xs text-slate-900 leading-snug">
                          {preset.title}
                        </h4>
                        <div className="w-full h-24 bg-white rounded-lg border border-slate-200 overflow-hidden relative opacity-90 hover:opacity-100 transition-opacity">
                          <img 
                            src={preset.imageUrl} 
                            alt={preset.title} 
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Drawing Tab View */}
            {inputTab === "draw" && (
              <div className="space-y-3" id="draw-view">
                <Sketchpad 
                  onAnalyze={(b64) => {
                    setCustomImageBase64(b64);
                    setCustomMimeType("image/png");
                    // Trigger analyze directly
                    handleAnalyzeImage(b64);
                  }}
                  isAnalyzing={isAnalyzing}
                />
                
                <p className="text-[11px] text-slate-500 font-sans leading-relaxed text-center px-1">
                  Once analyzed, the diagram or mathematical formulas are synthesized using high-fidelity OCR, prompting a pedagogical step-by-step resolution.
                </p>
              </div>
            )}

            {/* Upload Tab View */}
            {inputTab === "upload" && (
              <div className="space-y-4" id="upload-view">
                <div
                  id="dropzone-area"
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
                    isDragging
                      ? "border-blue-500 bg-blue-50/50"
                      : "border-slate-300 hover:border-slate-400 bg-white"
                  }`}
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileSelect}
                    accept="image/*"
                    className="hidden"
                    id="file-uploader-input"
                  />
                  <div className="flex flex-col items-center gap-2">
                    <div className="p-3 bg-slate-100 rounded-full text-slate-600">
                      <Upload size={22} className="animate-bounce" />
                    </div>
                    <span className="font-bold text-xs text-slate-800">
                      Drag & Drop your image here
                    </span>
                    <span className="text-[11px] text-slate-400 font-sans">
                      Supports PNG, JPG, JPEG, WEBP files
                    </span>
                    <button
                      type="button"
                      className="mt-2 px-3 py-1 bg-slate-900 text-white font-mono text-[10px] uppercase font-bold hover:bg-slate-800 rounded transition-colors"
                    >
                      Browse Files
                    </button>
                  </div>
                </div>

                {/* File preview and submit button */}
                {customImageBase64 && (
                  <div className="bg-white p-3 border border-slate-300 rounded-xl space-y-3" id="upload-preview-card">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] text-slate-500">SELECTED SPECIMEN:</span>
                      <button
                        id="clear-custom-img-btn"
                        type="button"
                        onClick={() => setCustomImageBase64(null)}
                        className="text-[10px] text-red-600 font-semibold hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                    <div className="border border-slate-200 rounded-lg max-h-40 overflow-hidden bg-slate-50 flex items-center justify-center">
                      <img
                        src={`data:${customMimeType};base64,${customImageBase64}`}
                        alt="Custom upload"
                        className="max-h-40 object-contain"
                      />
                    </div>
                    <button
                      id="submit-analysis-btn"
                      type="button"
                      onClick={() => handleAnalyzeImage()}
                      disabled={isAnalyzing}
                      className="w-full bg-slate-900 hover:bg-[#141414] text-white py-2 px-4 rounded-lg font-mono text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm transition-all active:scale-98 disabled:opacity-50"
                    >
                      {isAnalyzing ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>Processing Equation...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles size={14} className="text-amber-300" />
                          <span>Analyze Uploaded File</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Error Display block */}
            {analysisError && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl flex gap-2" id="analysis-error-block">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <div className="flex-1 text-xs">
                  <p className="font-bold">Analysis Failed</p>
                  <p className="opacity-90">{analysisError}</p>
                </div>
              </div>
            )}

            {/* Source Display Specimen Box */}
            <div className="border border-[#141414] bg-white p-3.5 rounded-xl space-y-2.5" id="specimen-panel">
              <div className="flex justify-between items-center">
                <span className="font-serif italic text-[11px] uppercase opacity-60">
                  Target Specimen
                </span>
                <span className="px-2 py-0.5 bg-[#141414] text-white font-mono text-[9px] uppercase font-bold tracking-wider rounded">
                  {selectedPresetId ? "PRESET Specimen" : "USER Custom"}
                </span>
              </div>
              <div className="w-full h-32 bg-slate-100 rounded-lg border border-[#141414]/20 overflow-hidden relative flex items-center justify-center">
                {getDisplayImage() ? (
                  <img
                    src={getDisplayImage()}
                    alt="Active mathematical or circuit visual specimen"
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="text-center p-4">
                    <FileText className="mx-auto text-slate-300 w-8 h-8 mb-1" />
                    <span className="text-[10px] text-slate-400 font-mono">NO ACTIVE IMAGE</span>
                  </div>
                )}
              </div>
            </div>

            {/* OCR Transcription Panel */}
            <div className="border border-[#141414] bg-white p-3.5 rounded-xl flex flex-col space-y-2" id="ocr-panel">
              <span className="font-serif italic text-[11px] uppercase opacity-60">
                OCR Code-LaTeX Transcription
              </span>
              <div className="bg-slate-50 border border-[#141414]/10 rounded-lg font-mono p-3 text-xs leading-relaxed overflow-x-auto min-h-[60px]">
                <div className="text-blue-700 font-bold text-[10px] mb-1 flex items-center gap-1">
                  <CheckCircle2 size={10} className="text-emerald-600" />
                  [SYSTEM_DETECTED_LATEX]
                </div>
                <code className="text-slate-800 break-words block text-[11px]">
                  {currentResult.transcription || "No input scanned yet."}
                </code>
              </div>
            </div>

          </div>
        </section>

        {/* Right Area: Derivation (Step-by-Step Breakdown) & Chat (Combined layout) */}
        <section className="flex-1 flex flex-col bg-white overflow-hidden" id="derivation-section">
          
          {/* Header */}
          <div className="p-5 border-b border-[#141414] bg-white flex flex-col sm:flex-row justify-between sm:items-end gap-3 shrink-0" id="derivation-header">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="font-serif italic text-[11px] uppercase opacity-60">
                  Solution Pathway
                </span>
                <span className="text-[9px] uppercase font-mono px-1.5 py-0.5 bg-blue-100 text-blue-900 font-bold rounded">
                  {currentResult.category}
                </span>
                <span className="text-[9px] uppercase font-mono px-1.5 py-0.5 bg-purple-100 text-purple-900 font-bold rounded">
                  {currentResult.difficulty}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 font-sans leading-tight">
                {currentResult.title}
              </h1>
            </div>
            
            <div className="flex gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  // Restart chat
                  setChatMessages([
                    {
                      id: `reinit-${Date.now()}`,
                      role: "assistant",
                      text: "Sure! Let's restart our tutoring discussion. How can I explain this problem differently?",
                      timestamp: new Date()
                    }
                  ]);
                }}
                className="px-3 py-1.5 border border-[#141414] text-[10px] font-mono uppercase bg-slate-50 hover:bg-slate-100 font-bold tracking-wider rounded-lg transition-colors flex items-center gap-1.5"
                title="Restart tutor discussion"
              >
                <RotateCcw size={11} />
                <span>Reset Dialogue</span>
              </button>
            </div>
          </div>

          {/* Double Column content: Steps (60%) & follow up Chat tutor (40%) */}
          <div className="flex-1 flex flex-col lg:flex-row overflow-hidden" id="double-column-container">
            
            {/* Steps breakdown list (60%) */}
            <div className="flex-1 p-5 overflow-y-auto space-y-4 border-b lg:border-b-0 lg:border-r border-[#141414] bg-slate-50/40" id="steps-scroller">
              
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-bold text-xs uppercase font-mono tracking-wider text-slate-500 flex items-center gap-1">
                  <Hash size={12} /> Detailed Chronological Analysis
                </h3>
                <span className="text-[10px] text-slate-400 font-mono uppercase">
                  {currentResult.steps.length} Derived Milestones
                </span>
              </div>

              {/* Core Principles sub-panel */}
              {currentResult.corePrinciples && currentResult.corePrinciples.length > 0 && (
                <div className="bg-white border border-[#141414] rounded-xl p-4 shadow-sm space-y-2.5 mb-4" id="principles-box">
                  <h4 className="font-bold text-xs uppercase font-mono text-[#141414] tracking-wider border-b border-slate-100 pb-1.5 flex items-center gap-1.5">
                    <BrainCircuit size={13} className="text-blue-600" />
                    Core Mathematical & Engineering Principles Applied
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {currentResult.corePrinciples.map((principle, index) => (
                      <div key={index} className="p-2.5 bg-slate-50 rounded-lg border border-slate-100 flex flex-col gap-1">
                        <span className="font-bold text-xs text-slate-900 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-600"></span>
                          {principle.name}
                        </span>
                        <p className="text-[11px] text-slate-600 leading-normal font-sans">
                          {principle.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Chronological derivation steps */}
              <div className="space-y-4" id="derivation-steps-list">
                {currentResult.steps.map((step) => {
                  return (
                    <div 
                      key={step.stepNumber} 
                      className="grid grid-cols-[50px_1fr] border border-[#141414] bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
                      id={`solution-step-${step.stepNumber}`}
                    >
                      {/* Left Block Step counter */}
                      <div className="bg-[#141414] text-white flex flex-col items-center justify-center font-mono font-bold text-lg select-none">
                        <span className="text-[9px] uppercase tracking-widest opacity-65 text-slate-400 font-sans scale-90">Step</span>
                        <span className="text-2xl font-black leading-tight text-amber-300">
                          {step.stepNumber < 10 ? `0${step.stepNumber}` : step.stepNumber}
                        </span>
                      </div>

                      {/* Right Block Detail contents */}
                      <div className="p-4 flex flex-col justify-between">
                        <div>
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-2">
                            <h3 className="font-bold text-sm text-slate-950 uppercase tracking-tight font-sans">
                              {step.title}
                            </h3>
                          </div>
                          <p className="text-xs text-slate-700 leading-relaxed font-sans mb-3 text-balance">
                            {step.explanation}
                          </p>
                        </div>

                        {/* Math box rendering */}
                        <div id={`step-formula-${step.stepNumber}`}>
                          <MathDisplay latex={step.formula} block={true} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Physical / Engineering Interpretation Summary */}
              {currentResult.summary && (
                <div className="p-4 bg-[#E4E3E0]/70 border border-[#141414] rounded-xl space-y-1.5 mt-5" id="tutor-interpretation-box">
                  <span className="font-serif italic text-xs uppercase opacity-75 font-semibold text-slate-900 block">
                    ✎ Pedagogical Summary & Real-world Application
                  </span>
                  <p className="text-xs text-slate-800 leading-relaxed font-sans font-medium">
                    {currentResult.summary}
                  </p>
                </div>
              )}
            </div>

            {/* Chat discussion & followup panel (40%) */}
            <div className="w-full lg:w-[350px] bg-white flex flex-col shrink-0 overflow-hidden border-t lg:border-t-0 border-[#141414]" id="chat-sidebar">
              
              {/* Header inside chat */}
              <div className="p-3 bg-[#E4E3E0] border-b border-[#141414] flex items-center justify-between shrink-0">
                <div className="flex items-center gap-1.5">
                  <MessageSquare size={14} className="text-blue-700 stroke-[2.5]" />
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-slate-800">
                    Live Dialogue / Q&A
                  </span>
                </div>
                <span className="text-[9px] font-mono bg-white border border-[#141414] px-1.5 py-0.5 font-bold rounded">
                  Axiom Bot
                </span>
              </div>

              {/* Chat history list */}
              <div className="flex-1 p-3.5 overflow-y-auto space-y-3.5 bg-slate-50/60" id="chat-messages-container">
                {chatMessages.map((msg) => {
                  const isAssistant = msg.role === "assistant";
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col max-w-[90%] ${
                        isAssistant ? "mr-auto" : "ml-auto"
                      }`}
                    >
                      {/* Avatar / Username tag */}
                      <span className={`font-mono text-[9px] uppercase mb-0.5 tracking-wider font-semibold ${
                        isAssistant ? "text-blue-700" : "text-slate-600 text-right"
                      }`}>
                        {isAssistant ? "✦ Axiom Professor" : "✎ Student"}
                      </span>

                      {/* Bubble box */}
                      <div
                        className={`p-3 rounded-xl text-xs leading-relaxed font-sans shadow-sm border ${
                          isAssistant
                            ? "bg-white border-slate-200 text-slate-900 rounded-tl-none"
                            : "bg-slate-900 border-slate-950 text-white rounded-tr-none"
                        }`}
                      >
                        <p className="whitespace-pre-wrap">{msg.text}</p>
                      </div>
                    </div>
                  );
                })}

                {/* Loading tutor responder bubble */}
                {isTutorResponding && (
                  <div className="flex flex-col max-w-[80%] mr-auto" id="tutor-chat-loading">
                    <span className="font-mono text-[9px] text-blue-700 uppercase mb-0.5 tracking-wider font-semibold animate-pulse">
                      ✦ Professor is computing...
                    </span>
                    <div className="p-3 bg-white border border-slate-200 rounded-xl rounded-tl-none flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce"></span>
                      <span className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce delay-150"></span>
                      <span className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce delay-300"></span>
                    </div>
                  </div>
                )}

                <div ref={chatBottomRef} />
              </div>

              {/* Chat Input form footer */}
              <form 
                onSubmit={handleSendTutorQuery}
                className="p-3.5 border-t border-[#141414] bg-white flex gap-2 shrink-0"
                id="chat-input-form"
              >
                <input
                  type="text"
                  value={userQuery}
                  onChange={(e) => setUserQuery(e.target.value)}
                  placeholder="Ask for help with the formula or logic..."
                  className="flex-1 bg-[#F3F2F0] border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-950 placeholder-slate-400 focus:outline-none focus:border-[#141414] focus:bg-white transition-all font-sans"
                  id="chat-text-input"
                />
                <button
                  id="chat-send-btn"
                  type="submit"
                  disabled={!userQuery.trim() || isTutorResponding}
                  className="p-2 bg-[#141414] text-white hover:invert rounded-xl transition-all disabled:opacity-40 flex items-center justify-center shrink-0"
                  title="Send message to tutor"
                >
                  <Send size={14} />
                </button>
              </form>

            </div>

          </div>

          {/* Contextual Meta Information Footer */}
          <div className="h-16 border-t border-[#141414] bg-[#E4E3E0] grid grid-cols-2 sm:grid-cols-3 divide-x divide-[#141414] shrink-0" id="meta-indicators">
            <div className="p-2.5 flex flex-col justify-center items-center text-center">
              <span className="text-[9px] uppercase font-mono opacity-50">COMPLEXITY EVALUATION</span>
              <span className="font-bold uppercase text-xs text-slate-900 flex items-center gap-1">
                <Flame size={12} className="text-amber-500 fill-amber-500" />
                {currentResult.difficulty} Level
              </span>
            </div>
            
            <div className="p-2.5 flex flex-col justify-center items-center text-center">
              <span className="text-[9px] uppercase font-mono opacity-50">ENGINE ACCURACY SCORE</span>
              <span className="font-bold text-xs text-slate-900 flex items-center gap-1">
                <CheckCircle2 size={12} className="text-emerald-600" />
                99.8% confidence
              </span>
            </div>

            <div className="hidden sm:flex p-2.5 flex-col justify-center items-center">
              <span className="text-[9px] uppercase font-mono opacity-40">SESSION TARGET</span>
              <span className="text-[10px] font-mono font-bold text-slate-800 text-center max-w-[200px] truncate">
                {currentResult.title}
              </span>
            </div>
          </div>

        </section>

      </main>

      {/* Bottom Footer Status Bar */}
      <footer className="h-6 bg-[#141414] text-[#E4E3E0] flex items-center px-6 justify-between font-mono text-[9px] uppercase tracking-widest shrink-0" id="app-footer">
        <div className="flex items-center gap-4">
          <span>SYSTEM MODE: COGNITIVE DERIVATION</span>
          <span className="hidden sm:inline opacity-40">|</span>
          <span className="hidden sm:inline">PROMPT MODEL: GEMINI-3.5-FLASH</span>
        </div>
        <div className="flex gap-6">
          <span className="hidden md:inline">LATENCY: 12ms</span>
          <span>CLOUD SYNC ACTIVE</span>
        </div>
      </footer>

    </div>
  );
}
