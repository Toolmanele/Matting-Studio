import React from 'react';
import { Minus, Square, X, Monitor, Globe } from 'lucide-react';

interface Props {
  appMode: 'web' | 'desktop';
  setAppMode: (mode: 'web' | 'desktop') => void;
}

export default function DesktopHeader({ appMode, setAppMode }: Props) {
  if (appMode === 'web') {
    return (
      <div className="absolute top-4 left-4 z-50">
        <button
          onClick={() => setAppMode('desktop')}
          className="flex items-center gap-2 px-3 py-1.5 bg-[#1a1a1a] border border-white/10 rounded-lg text-xs font-medium text-gray-400 hover:text-white hover:bg-white/5 transition-colors shadow-lg"
          title="Switch to Desktop App Mode"
        >
          <Monitor size={14} />
          <span>Desktop Mode</span>
        </button>
      </div>
    );
  }

  return (
    <div className="h-8 w-full bg-[#1a1a1a] border-b border-white/10 flex items-center justify-between px-3 select-none" style={{ WebkitAppRegion: 'drag' } as any}>
      {/* Left side: App Title & Mode Switcher */}
      <div className="flex items-center gap-4" style={{ WebkitAppRegion: 'no-drag' } as any}>
        <div className="flex items-center gap-2 text-gray-300">
          <div className="w-4 h-4 rounded bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-sm">
            <span className="text-[9px] font-bold text-white">AI</span>
          </div>
          <span className="text-xs font-medium tracking-wide">Image Editor Pro</span>
        </div>
        
        <button
          onClick={() => setAppMode('web')}
          className="flex items-center gap-1.5 px-2 py-1 rounded text-[10px] font-medium text-gray-500 hover:text-gray-300 hover:bg-white/5 transition-colors"
          title="Switch to Web App Mode"
        >
          <Globe size={12} />
          <span>Web Mode</span>
        </button>
      </div>

      {/* Right side: Window Controls (Windows style) */}
      <div className="flex items-center h-full -mr-3" style={{ WebkitAppRegion: 'no-drag' } as any}>
        <button className="h-full px-4 text-gray-400 hover:bg-white/10 hover:text-white transition-colors flex items-center justify-center">
          <Minus size={14} />
        </button>
        <button className="h-full px-4 text-gray-400 hover:bg-white/10 hover:text-white transition-colors flex items-center justify-center">
          <Square size={12} />
        </button>
        <button className="h-full px-4 text-gray-400 hover:bg-red-500 hover:text-white transition-colors flex items-center justify-center">
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
