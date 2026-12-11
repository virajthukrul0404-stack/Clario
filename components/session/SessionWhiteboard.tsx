"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { WhiteboardStroke } from "@/lib/socket";

type SessionWhiteboardProps = {
  strokes?: WhiteboardStroke[];
  isTeacher: boolean;
  isLocked: boolean;
  onToggleLock: () => void;
  onDraw?: (strokes: WhiteboardStroke[]) => void;
  onClear: () => void;
};

function drawStroke(
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  stroke: WhiteboardStroke
) {
  if (stroke.points.length === 0) return;

  ctx.beginPath();
  ctx.strokeStyle = stroke.color;
  ctx.lineWidth = stroke.width;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const first = stroke.points[0];
  ctx.moveTo(first.x * canvas.width, first.y * canvas.height);

  if (stroke.points.length === 1) {
    ctx.lineTo(first.x * canvas.width + 0.01, first.y * canvas.height + 0.01);
  } else {
    for (let i = 1; i < stroke.points.length; i += 1) {
      const pt = stroke.points[i];
      ctx.lineTo(pt.x * canvas.width, pt.y * canvas.height);
    }
  }

  ctx.stroke();
}

export default function SessionWhiteboard({
  strokes = [],
  isTeacher,
  isLocked,
  onToggleLock,
  onDraw,
  onClear,
}: SessionWhiteboardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState("#f5f5f5");
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);
  const activeStrokeRef = useRef<WhiteboardStroke | null>(null);

  const redrawCanvas = useCallback(
    (strokeList: WhiteboardStroke[]) => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (!canvas || !ctx) return;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const stroke of strokeList) {
        drawStroke(ctx, canvas, stroke);
      }
      if (activeStrokeRef.current) {
        drawStroke(ctx, canvas, activeStrokeRef.current);
      }
    },
    []
  );

  // Sync canvas when incoming strokes change
  useEffect(() => {
    redrawCanvas(strokes);
  }, [strokes, redrawCanvas]);

  // Handle Resize cleanly while preserving strokes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const syncSize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0 && (canvas.width !== rect.width || canvas.height !== rect.height)) {
        canvas.width = rect.width;
        canvas.height = rect.height;
        redrawCanvas(strokes);
      }
    };

    syncSize();
    const observer = new ResizeObserver(syncSize);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [strokes, redrawCanvas]);

  const getNormalizedPoint = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;

    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;

    return {
      x: (clientX - rect.left) / rect.width,
      y: (clientY - rect.top) / rect.height,
    };
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isTeacher && isLocked) return;
    e.preventDefault();

    const point = getNormalizedPoint(e);
    if (!point) return;

    setIsDrawing(true);
    lastPosRef.current = point;
    activeStrokeRef.current = {
      id: typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
      points: [point],
      color,
      width: 3,
    };
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing || !lastPosRef.current || !activeStrokeRef.current) return;
    e.preventDefault();

    const point = getNormalizedPoint(e);
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!point || !canvas || !ctx) return;

    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.moveTo(lastPosRef.current.x * canvas.width, lastPosRef.current.y * canvas.height);
    ctx.lineTo(point.x * canvas.width, point.y * canvas.height);
    ctx.stroke();

    activeStrokeRef.current.points.push(point);
    lastPosRef.current = point;
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    lastPosRef.current = null;

    const finishedStroke = activeStrokeRef.current;
    activeStrokeRef.current = null;

    if (finishedStroke && finishedStroke.points.length > 0) {
      onDraw?.([finishedStroke]);
    }
  };

  const handleClear = () => {
    if (!isTeacher && isLocked) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (canvas && ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    activeStrokeRef.current = null;
    onClear();
  };

  return (
    <div className="absolute inset-0 z-20 flex flex-col bg-[#161616] rounded-2xl overflow-hidden shadow-2xl border border-[#2a2a2a]">
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 bg-[rgba(255,255,255,0.08)] backdrop-blur-md px-4 py-2 rounded-full border border-[rgba(255,255,255,0.1)]">
        {isTeacher && (
          <>
            <button
              type="button"
              onClick={onToggleLock}
              className={`px-3 py-1 flex items-center gap-1 text-[11px] font-bold rounded-md uppercase tracking-wider transition-colors ${
                isLocked ? "bg-red-500/20 text-red-500 shadow-[0_0_8px_rgba(239,68,68,0.4)]" : "bg-emerald-500/20 text-emerald-400"
              }`}
            >
              {isLocked ? "Locked" : "Unlocked"}
            </button>
            <div className="w-px h-6 bg-white/20 mx-1" />
          </>
        )}
        <button
          type="button"
          aria-label="White ink"
          onClick={() => setColor("#f5f5f5")}
          className={`w-6 h-6 rounded-full border-2 ${
            color === "#f5f5f5" ? "border-emerald-400" : "border-transparent"
          }`}
          style={{ backgroundColor: "#f5f5f5" }}
        />
        <button
          type="button"
          aria-label="Red ink"
          onClick={() => setColor("#f87171")}
          className={`w-6 h-6 rounded-full border-2 ${
            color === "#f87171" ? "border-emerald-400" : "border-transparent"
          }`}
          style={{ backgroundColor: "#f87171" }}
        />
        <button
          type="button"
          aria-label="Green ink"
          onClick={() => setColor("#4ade80")}
          className={`w-6 h-6 rounded-full border-2 ${
            color === "#4ade80" ? "border-white" : "border-transparent"
          }`}
          style={{ backgroundColor: "#4ade80" }}
        />
        <div className="w-px h-6 bg-white/20 mx-2" />
        <button
          type="button"
          onClick={handleClear}
          disabled={!isTeacher && isLocked}
          className="text-xs font-medium text-white/80 hover:text-white disabled:opacity-40 px-2 py-1"
        >
          Clear All
        </button>
      </div>

      <canvas
        id="whiteboard-canvas"
        ref={canvasRef}
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseOut={stopDrawing}
        onTouchStart={startDrawing}
        onTouchMove={draw}
        onTouchEnd={stopDrawing}
        className="w-full h-full cursor-crosshair touch-none"
      />
    </div>
  );
}
