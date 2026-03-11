import React, { useState } from 'react';
import { Settings2, Sparkles, Loader2, PlusCircle, MinusCircle, MessageSquare, ChevronDown } from 'lucide-react';
import { ModelType } from '../types';

interface Props {
  selectedModel: ModelType;
  setSelectedModel: (model: ModelType) => void;
  onProcessAll: () => void;
  isProcessing: boolean;
  idleCount: number;
  semanticPrompt: string;
  setSemanticPrompt: (prompt: string) => void;
  sam3Mode: 'add' | 'exclude' | null;
  setSam3Mode: (mode: 'add' | 'exclude' | null) => void;
}

const MODELS: { id: ModelType; name: string; desc: string }[] = [
  { id: 'MattePro', name: 'MattePro', desc: 'Professional grade matting' },
  { id: 'Birefnet', name: 'Birefnet', desc: 'High resolution boundary refinement' },
  { id: 'rmbg 2.0', name: 'RMBG 2.0', desc: 'Robust background removal' },
  { id: 'ben', name: 'BEN', desc: 'Background Erasing Network' },
  { id: 'inspyrenty', name: 'Inspyrenet', desc: 'Inspiring matting network' },
  { id: 'sam3', name: 'SAM 3', desc: 'Segment Anything 3 (Interactive)' },
  { id: 'semantic', name: 'Semantic', desc: 'Text-prompt based matting' },
];

export default function RightSidebar({ 
  selectedModel, 
  setSelectedModel, 
  onProcessAll, 
  isProcessing, 
  idleCount,
  semanticPrompt,
  setSemanticPrompt,
  sam3Mode,
  setSam3Mode
}: Props) {
  const [isModelDropdownOpen, setIsModelDropdownOpen] = useState(false);

  const activeModel = MODELS.find(m => m.id === selectedModel);

  return (
    <div className="w-80 flex-shrink-0 border-l border-white/10 bg-[#1a1a1a] flex flex-col z-30">
      {/* Header */}
      <div className="p-5 border-b border-white/10 flex items-center gap-3">
        <Settings2 size={20} className="text-gray-400" />
        <h2 className="font-medium text-gray-200">Tools & Settings</h2>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-8 custom-scrollbar">
        
        {/* Model Switcher */}
        <div className="space-y-3 relative">
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">AI Model</label>
          
          <div className="relative">
            <button 
              onClick={() => setIsModelDropdownOpen(!isModelDropdownOpen)}
              className="w-full flex items-center justify-between p-3 rounded-xl border border-white/10 bg-white/[0.02] hover:bg-white/[0.05] transition-colors text-left"
            >
              <div>
                <div className="font-medium text-gray-200">{activeModel?.name}</div>
                <div className="text-xs text-gray-500 mt-0.5">{activeModel?.desc}</div>
              </div>
              <ChevronDown size={16} className={`text-gray-400 transition-transform ${isModelDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {isModelDropdownOpen && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-[#222] border border-white/10 rounded-xl shadow-xl overflow-hidden z-50">
                {MODELS.map(model => (
                  <button
                    key={model.id}
                    onClick={() => {
                      setSelectedModel(model.id);
                      setIsModelDropdownOpen(false);
                    }}
                    className={`w-full text-left p-3 hover:bg-white/5 transition-colors border-b border-white/5 last:border-0 ${
                      selectedModel === model.id ? 'bg-blue-500/10 text-blue-400' : 'text-gray-300'
                    }`}
                  >
                    <div className="font-medium">{model.name}</div>
                    <div className="text-xs opacity-60 mt-0.5">{model.desc}</div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Model Specific UI */}
        {selectedModel === 'sam3' && (
          <div className="space-y-3 p-4 rounded-xl border border-blue-500/30 bg-blue-500/5">
            <label className="text-xs font-semibold text-blue-400 uppercase tracking-wider">SAM 3 Interactive Controls</label>
            <p className="text-xs text-gray-400 mb-2">Click on the image to add or exclude points.</p>
            <div className="flex gap-2">
              <button 
                onClick={() => setSam3Mode(sam3Mode === 'add' ? null : 'add')}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-colors border ${
                  sam3Mode === 'add' ? 'bg-green-500/20 text-green-400 border-green-500/50' : 'bg-white/5 text-gray-300 border-white/10 hover:bg-white/10'
                }`}
              >
                <PlusCircle size={16} /> Add
              </button>
              <button 
                onClick={() => setSam3Mode(sam3Mode === 'exclude' ? null : 'exclude')}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-colors border ${
                  sam3Mode === 'exclude' ? 'bg-red-500/20 text-red-400 border-red-500/50' : 'bg-white/5 text-gray-300 border-white/10 hover:bg-white/10'
                }`}
              >
                <MinusCircle size={16} /> Exclude
              </button>
            </div>
          </div>
        )}

        {selectedModel === 'semantic' && (
          <div className="space-y-3 p-4 rounded-xl border border-purple-500/30 bg-purple-500/5">
            <label className="text-xs font-semibold text-purple-400 uppercase tracking-wider">Semantic Prompt</label>
            <div className="relative">
              <MessageSquare size={16} className="absolute left-3 top-3 text-gray-500" />
              <input 
                type="text" 
                value={semanticPrompt}
                onChange={(e) => setSemanticPrompt(e.target.value)}
                placeholder="e.g. 'the red car', 'person'"
                className="w-full bg-black/50 border border-white/10 rounded-lg py-2.5 pl-9 pr-3 text-sm text-gray-200 focus:outline-none focus:border-purple-500 transition-colors"
              />
            </div>
          </div>
        )}

        {/* Other Settings */}
        <div className="space-y-3">
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Output Settings</label>
          <div className="p-4 rounded-xl border border-white/5 bg-white/[0.02] flex items-center justify-between">
            <span className="text-sm text-gray-300">Auto-Crop</span>
            <div className="w-10 h-5 bg-blue-500 rounded-full relative cursor-pointer">
              <div className="absolute right-1 top-1 w-3 h-3 bg-white rounded-full" />
            </div>
          </div>
          <div className="p-4 rounded-xl border border-white/5 bg-white/[0.02] flex items-center justify-between">
            <span className="text-sm text-gray-300">Edge Smoothing</span>
            <div className="w-10 h-5 bg-white/20 rounded-full relative cursor-pointer">
              <div className="absolute left-1 top-1 w-3 h-3 bg-white rounded-full" />
            </div>
          </div>
        </div>

      </div>

      {/* Core Action Area */}
      <div className="p-5 border-t border-white/10 bg-[#141414]">
        <button
          onClick={onProcessAll}
          disabled={isProcessing || idleCount === 0}
          className={`w-full py-4 rounded-xl font-medium flex items-center justify-center gap-2 transition-all ${
            isProcessing 
              ? 'bg-blue-500/20 text-blue-400 cursor-not-allowed' 
              : idleCount === 0
                ? 'bg-white/5 text-gray-500 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-500 text-white shadow-[0_0_20px_rgba(37,99,235,0.3)] hover:shadow-[0_0_25px_rgba(37,99,235,0.5)]'
          }`}
        >
          {isProcessing ? (
            <>
              <Loader2 size={20} className="animate-spin" />
              <span>Processing...</span>
            </>
          ) : (
            <>
              <Sparkles size={20} />
              <span>One-Click Matting {idleCount > 0 && `(${idleCount})`}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
