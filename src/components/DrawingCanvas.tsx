import React, { useRef, useState, useEffect } from "react";
import { 
  Eraser, 
  RotateCcw, 
  Sparkles, 
  Type, 
  PenTool, 
  Loader2, 
  CheckCircle,
  HelpCircle,
  Info
} from "lucide-react";

interface DrawingCanvasProps {
  onTranscribe: (transcribedText: string) => void;
  placeholderText?: string;
}

export default function DrawingCanvas({ onTranscribe, placeholderText }: DrawingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [lineWidth, setLineWidth] = useState(3);
  const [color, setColor] = useState("#1e293b"); // Slate 800
  const [history, setHistory] = useState<string[]>([]);
  const [loadingOcr, setLoadingOcr] = useState(false);
  const [ocrSuccess, setOcrSuccess] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Initialize and scale canvas to container size
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Handle high DPI displays
    const resizeCanvas = () => {
      const container = containerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      
      // Save current content to restore after resize
      const tempImage = canvas.toDataURL();

      // We add a minimum height of 280px to make drawing comfortable on all screen sizes
      canvas.width = rect.width;
      canvas.height = Math.max(rect.height, 280);

      // Reset styling rules
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;

      // Draw background white
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Restore temp content
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0);
      };
      img.src = tempImage;
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    return () => {
      window.removeEventListener("resize", resizeCanvas);
    };
  }, []);

  // Update canvas brush configuration
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
  }, [color, lineWidth]);

  // Push state to undo history
  const saveHistory = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL();
    setHistory(prev => [...prev, dataUrl]);
  };

  // Drawing event handlers using Pointer Events (perfect for drawing pad, mouse, and touchscreen stylus)
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Capture history state before starting stroke
    saveHistory();

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
    canvas.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    setIsDrawing(false);
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.releasePointerCapture(e.pointerId);
    }
  };

  // Clear Canvas back to clean white
  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    saveHistory();
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setOcrSuccess(null);
    setErrorMsg(null);
  };

  // Undo last stroke
  const handleUndo = () => {
    if (history.length === 0) return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const previousStateUrl = history[history.length - 1];
    setHistory(prev => prev.slice(0, prev.length - 1));

    const img = new Image();
    img.onload = () => {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
    };
    img.src = previousStateUrl;
    setOcrSuccess(null);
  };

  // Send canvas drawing for OCR translation
  const handleOcrTranslate = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    setLoadingOcr(true);
    setOcrSuccess(null);
    setErrorMsg(null);

    try {
      const imageBase64 = canvas.toDataURL("image/png");

      const response = await fetch("/api/tutor/ocr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64 })
      });

      if (!response.ok) {
        throw new Error("Handwriting recognition failed. Please try again.");
      }

      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error);
      }

      const text = data.text || "";
      
      if (text.toLowerCase().includes("no text detected")) {
        setErrorMsg("We couldn't detect any legible writing. Write larger and clearer using your stylus or mouse!");
      } else {
        onTranscribe(text);
        setOcrSuccess(text);
      }
    } catch (err: any) {
      console.error("OCR Error:", err);
      setErrorMsg(err.message || "An error occurred during handwriting recognition. Please write clearly and try again.");
    } finally {
      setLoadingOcr(false);
    }
  };

  return (
    <div className="space-y-4" id="drawing-pad-container">
      
      {/* Drawing Toolbar and Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 border-2 border-slate-200 p-3.5 rounded-2xl">
        
        {/* Brush Controls */}
        <div className="flex items-center gap-3.5 flex-wrap">
          <div className="flex items-center gap-1.5">
            <PenTool className="w-4 h-4 text-slate-500" />
            <span className="text-xs font-bold text-slate-700">Stylus Width</span>
          </div>
          <div className="flex items-center gap-2">
            {[2, 3, 5, 8].map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => setLineWidth(w)}
                className={`w-6 h-6 rounded-full border flex items-center justify-center transition-all ${
                  lineWidth === w 
                    ? "bg-indigo-600 text-white font-extrabold border-indigo-600 scale-110 shadow-sm" 
                    : "bg-white hover:bg-slate-100 border-slate-300 text-slate-600 text-[10px]"
                }`}
              >
                {w}
              </button>
            ))}
          </div>

          <div className="w-px h-6 bg-slate-200"></div>

          {/* Color choices */}
          <div className="flex items-center gap-1.5">
            {[
              { hex: "#1e293b", name: "Slate" },
              { hex: "#2563eb", name: "Blue" },
              { hex: "#dc2626", name: "Red" },
              { hex: "#059669", name: "Green" },
            ].map((col) => (
              <button
                key={col.hex}
                type="button"
                onClick={() => setColor(col.hex)}
                className={`w-6 h-6 rounded-full border-2 transition-all ${
                  color === col.hex 
                    ? "ring-2 ring-indigo-500 scale-110 border-white" 
                    : "border-slate-300 hover:scale-105"
                }`}
                style={{ backgroundColor: col.hex }}
                title={col.name}
              ></button>
            ))}
          </div>
        </div>

        {/* Undo/Clear buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleUndo}
            disabled={history.length === 0}
            className="px-3 py-1.5 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 disabled:text-slate-300 rounded-xl text-xs font-bold flex items-center gap-1 transition-all disabled:opacity-50"
            title="Undo last stroke"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Undo</span>
          </button>
          
          <button
            type="button"
            onClick={handleClear}
            className="px-3 py-1.5 bg-white border border-slate-200 hover:border-slate-300 text-rose-600 rounded-xl text-xs font-bold flex items-center gap-1 transition-all"
            title="Clear drawing canvas"
          >
            <Eraser className="w-3.5 h-3.5" />
            <span>Clear Canvas</span>
          </button>
        </div>

      </div>

      {/* Main Drawing Canvas Board Wrapper */}
      <div 
        ref={containerRef}
        className="relative bg-white border-2 border-slate-200 rounded-2xl overflow-hidden shadow-inner cursor-crosshair h-[280px]"
      >
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          className="absolute inset-0 touch-none block"
          style={{ width: "100%", height: "100%" }}
        ></canvas>

        {/* Guide grid background lines (simulates school exercise sheet) */}
        <div className="absolute inset-0 pointer-events-none opacity-5 flex flex-col justify-between p-4">
          <div className="border-b border-slate-900 w-full h-8"></div>
          <div className="border-b border-slate-900 w-full h-8"></div>
          <div className="border-b border-slate-900 w-full h-8"></div>
          <div className="border-b border-slate-900 w-full h-8"></div>
          <div className="border-b border-slate-900 w-full h-8"></div>
          <div className="border-b border-slate-900 w-full h-8"></div>
          <div className="border-b border-slate-900 w-full h-8"></div>
          <div className="border-b border-slate-900 w-full h-8"></div>
        </div>

        {/* Informative placeholder helper */}
        {history.length === 0 && !isDrawing && (
          <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center text-center p-6 bg-slate-500/[0.02]">
            <span className="text-xl">✍️</span>
            <p className="text-xs font-bold text-slate-400 mt-1.5">
              {placeholderText || "Use drawing pad / tablet to write freehand"}
            </p>
            <p className="text-[10px] text-slate-400 max-w-sm mt-0.5 leading-normal font-medium">
              Write equations, science symbols, or text lines. Press the AI button to convert.
            </p>
          </div>
        )}
      </div>

      {/* OCR Call To Action and status displays */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 mt-2">
        <div className="flex-1">
          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-800 text-xs rounded-xl flex items-center gap-2 font-semibold">
              <span className="shrink-0 text-base">⚠️</span>
              <p className="leading-tight">{errorMsg}</p>
            </div>
          )}

          {ocrSuccess && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2 font-semibold">
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
              <p className="leading-tight">
                <strong>AI Transcribed:</strong> "{ocrSuccess}"
              </p>
            </div>
          )}

          {!errorMsg && !ocrSuccess && (
            <div className="text-[11px] text-slate-500 font-semibold flex items-center gap-1">
              <Info className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
              <span>Convert drawings to text using multimodal AI model. Perfect for tablet styluses!</span>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={handleOcrTranslate}
          disabled={loadingOcr}
          className="px-5 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-100 text-white disabled:text-indigo-400 font-extrabold text-xs rounded-xl flex items-center justify-center gap-2 transition-all shadow-md shrink-0 active:scale-98"
          id="btn-ocr-convert"
        >
          {loadingOcr ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Transcribing Handwriting...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Convert to Text (AI OCR)</span>
            </>
          )}
        </button>
      </div>

    </div>
  );
}
