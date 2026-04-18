import React, { useRef, useImperativeHandle, forwardRef, useEffect, useState } from 'react';
import { ToolType } from './SidebarLeft';
import { floodFill } from '@/utils/floodFill';

export interface CanvasAreaHandle {
  undo: () => void;
  redo: () => void;
  clear: () => void;
  exportImage: () => void;
  processImage: (file: File) => void;
}

interface CanvasAreaProps {
  activeTool: ToolType;
  currentColor: string;
  brushSize: number;
}

const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;

export const CanvasArea = forwardRef<CanvasAreaHandle, CanvasAreaProps>((props, ref) => {
  const coloringCanvasRef = useRef<HTMLCanvasElement>(null);
  const lineArtCanvasRef = useRef<HTMLCanvasElement>(null);

  const [isDrawing, setIsDrawing] = useState(false);
  const [lastPos, setLastPos] = useState<{ x: number, y: number } | null>(null);

  // History for Undo/Redo (storing ImageData to avoid data URL overhead if possible, or data URL for simplicity)
  // We'll store ImageData for performance
  const [history, setHistory] = useState<ImageData[]>([]);
  const [historyStep, setHistoryStep] = useState(-1);

  // Initialize canvas with white background (optional, but good for starting state)
  useEffect(() => {
    const ctx = coloringCanvasRef.current?.getContext('2d');
    if (ctx) {
      // Don't fill with white, keep transparent so it mixes, OR fill with white for clear start
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      saveHistoryState();
    }
  }, []);

  const saveHistoryState = () => {
    const canvas = coloringCanvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const imageData = ctx.getImageData(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    // Drop future history if we are in the middle of undo stack
    const newHistory = history.slice(0, historyStep + 1);
    newHistory.push(imageData);
    
    // Limit history to 20 steps
    if (newHistory.length > 20) {
      newHistory.shift();
    } else {
      setHistoryStep(prev => prev + 1);
    }
    setHistory(newHistory);
  };

  useImperativeHandle(ref, () => ({
    undo: () => {
      if (historyStep > 0) {
        const newStep = historyStep - 1;
        const ctx = coloringCanvasRef.current?.getContext('2d');
        if (ctx && history[newStep]) {
          ctx.putImageData(history[newStep], 0, 0);
          setHistoryStep(newStep);
        }
      }
    },
    redo: () => {
      if (historyStep < history.length - 1) {
        const newStep = historyStep + 1;
        const ctx = coloringCanvasRef.current?.getContext('2d');
        if (ctx && history[newStep]) {
          ctx.putImageData(history[newStep], 0, 0);
          setHistoryStep(newStep);
        }
      }
    },
    clear: () => {
      const ctx = coloringCanvasRef.current?.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        saveHistoryState();
      }
    },
    exportImage: () => {
      // Merge canvases
      const exportCanvas = document.createElement('canvas');
      exportCanvas.width = CANVAS_WIDTH;
      exportCanvas.height = CANVAS_HEIGHT;
      const exCtx = exportCanvas.getContext('2d');
      if (!exCtx) return;

      // Draw coloring layer
      exCtx.drawImage(coloringCanvasRef.current!, 0, 0);
      
      // Draw line art with multiply
      exCtx.globalCompositeOperation = 'multiply';
      exCtx.drawImage(lineArtCanvasRef.current!, 0, 0);

      // Export
      const dataUrl = exportCanvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = 'my-coloring-masterpiece.png';
      link.href = dataUrl;
      link.click();
    },
    processImage: (file: File) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = lineArtCanvasRef.current;
          const ctx = canvas?.getContext('2d');
          if (!canvas || !ctx) return;

          // Clear previous
          ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
          
          // Optionally fill white so sketch mode works elegantly
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

          // Calculate fit
          const scale = Math.min(CANVAS_WIDTH / img.width, CANVAS_HEIGHT / img.height);
          const x = (CANVAS_WIDTH / 2) - (img.width / 2) * scale;
          const y = (CANVAS_HEIGHT / 2) - (img.height / 2) * scale;
          const w = img.width * scale;
          const h = img.height * scale;

          // Step 1: Grayscale
          ctx.filter = 'grayscale(100%)';
          ctx.drawImage(img, x, y, w, h);

          // Step 2: Invert + Blur + Color Dodge
          ctx.globalCompositeOperation = 'color-dodge';
          ctx.filter = 'grayscale(100%) invert(100%) blur(6px)';
          ctx.drawImage(img, x, y, w, h);

          // Reset
          ctx.globalCompositeOperation = 'source-over';
          ctx.filter = 'none';
        };
        img.src = e.target?.result as string;
      };
      reader.readAsDataURL(file);
    }
  }));

  const getCoordinates = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = coloringCanvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    
    // Calculate scaling ratio
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    let clientX, clientY;
    
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }

    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    };
  };

  const handlePointerDown = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    const coords = getCoordinates(e);
    if (!coords) return;

    if (props.activeTool === 'bucket') {
      const colorCtx = coloringCanvasRef.current?.getContext('2d');
      const lineCtx = lineArtCanvasRef.current?.getContext('2d');
      if (colorCtx) {
        // Flood fill respects both line art and previous fills!
        floodFill(
          colorCtx, 
          lineCtx || null, 
          Math.floor(coords.x), 
          Math.floor(coords.y), 
          props.currentColor, 
          CANVAS_WIDTH, 
          CANVAS_HEIGHT
        );
        saveHistoryState();
      }
    } else if (props.activeTool === 'pencil') {
      setIsDrawing(true);
      setLastPos(coords);
      // Draw a dot instantly
      const ctx = coloringCanvasRef.current?.getContext('2d');
      if (ctx) {
        ctx.beginPath();
        ctx.fillStyle = props.currentColor;
        ctx.arc(coords.x, coords.y, props.brushSize / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.closePath();
      }
    }
  };

  const handlePointerMove = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    if (!isDrawing || props.activeTool !== 'pencil' || !lastPos) return;

    const coords = getCoordinates(e);
    if (!coords) return;

    const ctx = coloringCanvasRef.current?.getContext('2d');
    if (ctx) {
      ctx.beginPath();
      ctx.strokeStyle = props.currentColor;
      ctx.lineWidth = props.brushSize;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.moveTo(lastPos.x, lastPos.y);
      ctx.lineTo(coords.x, coords.y);
      ctx.stroke();
      ctx.closePath();
    }
    setLastPos(coords);
  };

  const handlePointerUp = () => {
    if (isDrawing) {
      setIsDrawing(false);
      setLastPos(null);
      saveHistoryState();
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center p-6 touch-none">
      <div 
        className="relative shadow-[0_20px_50px_rgba(0,0,0,0.5)] rounded-lg overflow-hidden border border-white/10 glass max-w-full max-h-full aspect-[4/3] w-full"
        style={{ touchAction: 'none' }}
      >
        {/* Underlay canvas: Coloring layer */}
        <canvas
          ref={coloringCanvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          className="absolute inset-0 w-full h-full cursor-crosshair"
          onMouseDown={handlePointerDown}
          onMouseMove={handlePointerMove}
          onMouseUp={handlePointerUp}
          onMouseLeave={handlePointerUp}
          onTouchStart={handlePointerDown}
          onTouchMove={handlePointerMove}
          onTouchEnd={handlePointerUp}
        />
        {/* Overlay canvas: Line Art Layer */}
        {/* It must NOT capture pointer events so we can draw underneath! */}
        <canvas
          ref={lineArtCanvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          className="absolute inset-0 w-full h-full pointer-events-none"
          style={{ mixBlendMode: 'multiply' }}
        />
      </div>
    </div>
  );
});

CanvasArea.displayName = 'CanvasArea';
