import React from 'react';

const PALETTES = [
  {
    name: 'Essential',
    colors: ['#000000', '#ffffff', '#ef4444', '#3b82f6', '#eab308', '#22c55e']
  },
  {
    name: 'Basic',
    colors: ['#f97316', '#a855f7', '#ec4899', '#78350f', '#64748b', '#06b6d4']
  },
  {
    name: 'Pastel',
    colors: ['#fbcfe8', '#bfdbfe', '#a7f3d0', '#e9d5ff', '#fed7aa', '#fef08a']
  }
];

interface SidebarRightProps {
  currentColor: string;
  setCurrentColor: (color: string) => void;
  brushSize: number;
  setBrushSize: (size: number) => void;
}

export default function SidebarRight({
  currentColor,
  setCurrentColor,
  brushSize,
  setBrushSize
}: SidebarRightProps) {
  return (
    <div className="glass-panel w-64 flex flex-col py-6 h-[calc(100vh-48px)] my-6 mr-6 z-10 shrink-0 overflow-y-auto overflow-x-hidden">
      <div className="text-xs font-bold text-slate-400 tracking-widest mb-6 uppercase text-center">Palette</div>
      
      <div className="px-6 flex-1">
        {PALETTES.map((palette, idx) => (
          <div key={palette.name} className="mb-6">
            <div className="text-[11px] font-medium text-slate-400 mb-3 ml-1">{palette.name}</div>
            <div className="grid grid-cols-3 gap-3">
              {palette.colors.map(color => {
                const isSelected = currentColor === color;
                return (
                  <button
                    key={color}
                    onClick={() => setCurrentColor(color)}
                    className={`w-12 h-12 rounded-full cursor-pointer transition-all duration-300 flex items-center justify-center ${isSelected ? 'scale-110 shadow-[0_0_15px_rgba(255,255,255,0.3)] ring-2 ring-white ring-offset-2 ring-offset-[#0f172a]' : 'hover:scale-110 hover:shadow-md'}`}
                    style={{ backgroundColor: color }}
                    title={color}
                  />
                )
              })}
            </div>
            {idx < PALETTES.length - 1 && <div className="w-full h-px bg-white/10 mt-6 mt-6"></div>}
          </div>
        ))}
      </div>

      <div className="mt-auto px-6 w-full pt-6 border-t border-white/10">
        <div className="text-[11px] font-medium text-slate-400 mb-4 flex justify-between">
          <span>Brush Size</span>
          <span className="text-white bg-white/10 px-2 py-0.5 rounded text-[10px]">{brushSize}px</span>
        </div>
        <input 
          type="range" 
          min="1" 
          max="50" 
          value={brushSize}
          onChange={(e) => setBrushSize(parseInt(e.target.value))}
          className="w-full h-2 bg-slate-700/50 rounded-lg appearance-none cursor-pointer accent-violet-500"
        />
        <div className="flex justify-between text-[9px] text-slate-500 mt-2">
          <span>Fine</span>
          <span>Thick</span>
        </div>
      </div>
    </div>
  );
}
