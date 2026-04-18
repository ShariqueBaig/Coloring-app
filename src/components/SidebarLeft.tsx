import React, { useRef } from 'react';
import { Upload, Pencil, PaintBucket, Undo, Redo, Trash2, Download } from 'lucide-react';

export type ToolType = 'pencil' | 'bucket';

interface SidebarLeftProps {
  activeTool: ToolType;
  setActiveTool: (tool: ToolType) => void;
  onUndo: () => void;
  onRedo: () => void;
  onClear: () => void;
  onExport: () => void;
  onImageUpload: (file: File) => void;
}

export default function SidebarLeft({
  activeTool,
  setActiveTool,
  onUndo,
  onRedo,
  onClear,
  onExport,
  onImageUpload
}: SidebarLeftProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImageUpload(file);
      // Reset input so the same file could be selected again if needed
      e.target.value = '';
    }
  };

  const getBtnClass = (tool: ToolType) => {
    const base = "flex flex-col items-center justify-center p-3 rounded-xl transition-all duration-200 cursor-pointer h-16 w-16 mb-2";
    if (activeTool === tool) {
      return `${base} bg-violet-500/20 text-violet-300 border border-violet-500/50 shadow-[0_0_15px_rgba(139,92,246,0.3)]`;
    }
    return `${base} text-slate-300 hover:bg-white/10 hover:text-white border border-transparent`;
  };

  return (
    <div className="glass-panel w-24 flex flex-col items-center py-6 h-[calc(100vh-48px)] my-6 ml-6 z-10 shrink-0">
      <div className="text-xs font-bold text-slate-400 tracking-widest mb-6 uppercase">Tools</div>
      
      <div className="flex-1 w-full flex flex-col items-center px-4 space-y-2">
        <button className="flex flex-col items-center justify-center p-3 rounded-xl transition-all duration-200 cursor-pointer h-16 w-16 mb-2 text-slate-300 hover:bg-white/10 hover:text-white border border-transparent" onClick={handleUploadClick} title="Upload Image">
          <Upload size={24} className="mb-1" />
          <span className="text-[10px]">Upload</span>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept="image/*" 
            className="hidden" 
          />
        </button>

        <div className="w-12 h-px bg-white/10 my-2"></div>

        <button className={getBtnClass('pencil')} onClick={() => setActiveTool('pencil')} title="Pencil">
          <Pencil size={24} className="mb-1" />
          <span className="text-[10px]">Draw</span>
        </button>

        <button className={getBtnClass('bucket')} onClick={() => setActiveTool('bucket')} title="Paint Bucket">
          <PaintBucket size={24} className="mb-1" />
          <span className="text-[10px]">Fill</span>
        </button>

        <div className="w-12 h-px bg-white/10 my-2"></div>

        <button className="flex flex-col items-center justify-center p-3 rounded-xl transition-all duration-200 cursor-pointer h-16 w-16 mb-2 text-slate-300 hover:bg-white/10 hover:text-white border border-transparent" onClick={onUndo} title="Undo">
          <Undo size={24} className="mb-1" />
          <span className="text-[10px]">Undo</span>
        </button>

        <button className="flex flex-col items-center justify-center p-3 rounded-xl transition-all duration-200 cursor-pointer h-16 w-16 mb-2 text-slate-300 hover:bg-white/10 hover:text-white border border-transparent" onClick={onRedo} title="Redo">
          <Redo size={24} className="mb-1" />
          <span className="text-[10px]">Redo</span>
        </button>

        <button className="flex flex-col items-center justify-center p-3 rounded-xl transition-all duration-200 cursor-pointer h-16 w-16 mb-2 text-slate-300 hover:bg-rose-500/20 hover:text-rose-400 border border-transparent" onClick={onClear} title="Clear">
          <Trash2 size={24} className="mb-1" />
          <span className="text-[10px]">Clear</span>
        </button>
      </div>

      <div className="mt-auto px-4 w-full flex justify-center">
        <button className="flex flex-col items-center justify-center p-3 rounded-xl transition-all duration-200 cursor-pointer h-16 w-16 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white shadow-lg cursor-pointer" onClick={onExport} title="Export">
          <Download size={24} className="mb-1" />
          <span className="text-[10px] font-bold">Export</span>
        </button>
      </div>
    </div>
  );
}
