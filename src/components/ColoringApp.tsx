"use client";

import React, { useRef, useState } from 'react';
import SidebarLeft, { ToolType } from './SidebarLeft';
import SidebarRight from './SidebarRight';
import { CanvasArea, CanvasAreaHandle } from './CanvasArea';

export default function ColoringApp() {
  const [activeTool, setActiveTool] = useState<ToolType>('pencil');
  const [currentColor, setCurrentColor] = useState<string>('#ef4444');
  const [brushSize, setBrushSize] = useState<number>(10);

  const canvasRef = useRef<CanvasAreaHandle>(null);

  return (
    <div className="flex w-full h-screen overflow-hidden">
      <SidebarLeft
        activeTool={activeTool}
        setActiveTool={setActiveTool}
        onUndo={() => canvasRef.current?.undo()}
        onRedo={() => canvasRef.current?.redo()}
        onClear={() => canvasRef.current?.clear()}
        onExport={() => canvasRef.current?.exportImage()}
        onImageUpload={(file) => canvasRef.current?.processImage(file)}
      />
      
      <CanvasArea
        ref={canvasRef}
        activeTool={activeTool}
        currentColor={currentColor}
        brushSize={brushSize}
      />

      <SidebarRight
        currentColor={currentColor}
        setCurrentColor={setCurrentColor}
        brushSize={brushSize}
        setBrushSize={setBrushSize}
      />
    </div>
  );
}
