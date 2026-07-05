import React, { useRef, useState, useEffect } from 'react';
import { Trash2, PenTool, Eraser, Sparkles, Check } from 'lucide-react';

interface SketchpadProps {
  onAnalyze: (base64Image: string) => void;
  isAnalyzing: boolean;
}

export default function Sketchpad({ onAnalyze, isAnalyzing }: SketchpadProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [tool, setTool] = useState<'pen' | 'eraser'>('pen');
  const [brushSize, setBrushSize] = useState(3);
  const [hasDrawn, setHasDrawn] = useState(false);

  // Initialize and handle resize of canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const resizeCanvas = () => {
      // Keep a temporary copy of canvas contents to avoid losing drawing on resize
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = canvas.width;
      tempCanvas.height = canvas.height;
      const tempCtx = tempCanvas.getContext('2d');
      if (tempCtx) tempCtx.drawImage(canvas, 0, 0);

      const width = container.clientWidth;
      const height = 260; // fixed height

      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Fill canvas with white background
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);

        // Restore content
        ctx.drawImage(tempCanvas, 0, 0);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
      }
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
    };
  }, []);

  // Set default context settings
  const getContext = () => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    return ctx;
  };

  // Coordinates helper taking scale into account
  const getCoordinates = (e: any) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();

    let clientX = 0;
    let clientY = 0;

    if (e.touches && e.touches.length > 0) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    // Map screen coordinates directly to canvas pixel coordinate space
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    return { x, y };
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    const ctx = getContext();
    if (!ctx) return;

    const { x, y } = getCoordinates(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
    setHasDrawn(true);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    e.preventDefault();

    const ctx = getContext();
    if (!ctx) return;

    const { x, y } = getCoordinates(e);

    ctx.lineWidth = brushSize;
    if (tool === 'eraser') {
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = brushSize * 4; // bigger eraser
    } else {
      ctx.strokeStyle = '#0F172A'; // dark slate
    }

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
  };

  const handleSubmit = () => {
    const canvas = canvasRef.current;
    if (!canvas || !hasDrawn) return;

    // Convert to base64 PNG
    const dataUrl = canvas.toDataURL('image/png');
    // Extract base64 part
    const base64String = dataUrl.replace(/^data:image\/png;base64,/, '');
    onAnalyze(base64String);
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden" id="sketchpad-container">
      {/* Sketchpad Controls */}
      <div className="flex items-center justify-between p-3 border-b border-slate-100 bg-slate-50/50" id="sketchpad-header">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse"></span>
          <span className="font-sans text-xs font-semibold text-slate-700 tracking-wide uppercase">
            Handwriting Sketchpad
          </span>
        </div>
        
        <div className="flex items-center gap-1.5">
          {/* Tool selectors */}
          <button
            id="tool-pen-btn"
            type="button"
            onClick={() => setTool('pen')}
            className={`p-1.5 rounded-lg transition-all ${
              tool === 'pen'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-500 hover:bg-slate-100'
            }`}
            title="Pen Tool"
          >
            <PenTool size={16} />
          </button>
          
          <button
            id="tool-eraser-btn"
            type="button"
            onClick={() => setTool('eraser')}
            className={`p-1.5 rounded-lg transition-all ${
              tool === 'eraser'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-500 hover:bg-slate-100'
            }`}
            title="Eraser Tool"
          >
            <Eraser size={16} />
          </button>

          <div className="h-4 w-px bg-slate-200 mx-1"></div>

          {/* Stroke weight indicator */}
          <div className="flex items-center gap-1.5 bg-slate-100/80 px-2 py-1 rounded-lg">
            <span className="text-[10px] text-slate-500 font-sans">Size:</span>
            <input
              id="brush-size-slider"
              type="range"
              min="2"
              max="10"
              value={brushSize}
              onChange={(e) => setBrushSize(parseInt(e.target.value))}
              className="w-12 h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-slate-900"
            />
          </div>

          <div className="h-4 w-px bg-slate-200 mx-1"></div>

          {/* Reset button */}
          <button
            id="clear-sketchpad-btn"
            type="button"
            onClick={clearCanvas}
            className="flex items-center gap-1 px-2.5 py-1 text-xs font-sans text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100"
          >
            <Trash2 size={13} />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* Canvas Box */}
      <div 
        ref={containerRef} 
        className="relative bg-slate-50 flex-grow" 
        style={{ height: '260px' }}
        id="canvas-stage"
      >
        {/* Graph background overlay inside canvas wrapper */}
        <div className="absolute inset-0 pointer-events-none opacity-5 flex flex-col justify-between p-4">
          <div className="text-[10px] font-mono select-none">y = f(x)</div>
          <div className="text-[10px] font-mono select-none text-right">dx/dt</div>
        </div>

        <canvas
          ref={canvasRef}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          className="absolute inset-0 w-full h-full cursor-crosshair touch-none"
        />

        {!hasDrawn && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none" id="canvas-placeholder">
            <p className="font-sans text-xs text-slate-400 text-center px-4 leading-relaxed">
              Use your mouse, trackpad, or finger to write equations or draw diagrams here.<br />
              <span className="text-[11px] text-slate-300">Or use the upload section to load an image.</span>
            </p>
          </div>
        )}
      </div>

      {/* Submit Button */}
      <div className="p-3 border-t border-slate-100 bg-slate-50/50 flex justify-end" id="sketchpad-footer">
        <button
          id="analyze-drawing-btn"
          type="button"
          onClick={handleSubmit}
          disabled={!hasDrawn || isAnalyzing}
          className={`flex items-center gap-2 px-4 py-2 font-sans text-xs font-semibold rounded-lg shadow-sm transition-all ${
            hasDrawn && !isAnalyzing
              ? 'bg-blue-600 text-white hover:bg-blue-700 active:scale-95'
              : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
          }`}
        >
          {isAnalyzing ? (
            <>
              <span className="w-3.5 h-3.5 border-2 border-slate-400 border-t-slate-700 rounded-full animate-spin"></span>
              <span>Analyzing sketch...</span>
            </>
          ) : (
            <>
              <Sparkles size={14} className="text-amber-300" />
              <span>Analyze Handwriting</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
