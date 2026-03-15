import React, { useRef, useState, useEffect } from 'react';
import { Upload, FolderUp, Trash2, Edit2, Sparkles, Monitor, Globe } from 'lucide-react';
import { ImageItem } from '../types';

interface Props {
  images: ImageItem[];
  selectedImageId: string | null;
  onSelect: (id: string) => void;
  onUpload: (files: FileList | File[]) => void;
  setImages: React.Dispatch<React.SetStateAction<ImageItem[]>>;
  onRename: (id: string, newName: string) => void;
  onProcessSingle: (id: string) => void;
  appMode: 'web' | 'desktop';
  setAppMode: (mode: 'web' | 'desktop') => void;
}

export default function LeftSidebar({ images, selectedImageId, onSelect, onUpload, setImages, onRename, onProcessSingle, appMode, setAppMode }: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);
  const [contextMenu, setContextMenu] = useState<{ x: number, y: number, imageId: string } | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  useEffect(() => {
    const handleClickOutside = () => setContextMenu(null);
    window.addEventListener('click', handleClickOutside);
    return () => window.removeEventListener('click', handleClickOutside);
  }, []);

  const handleContextMenu = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY, imageId: id });
  };

  const handleRenameSubmit = (id: string) => {
    if (editName.trim()) {
      onRename(id, editName.trim());
    }
    setEditingId(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onUpload(e.target.files);
    }
    e.target.value = '';
  };

  const removeImage = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setImages(prev => prev.filter(img => img.id !== id));
  };

  return (
    <div className="w-72 flex-shrink-0 border-r border-white/10 bg-[#1a1a1a] flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-white/10 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-200">Images</h2>
          <button
            onClick={() => setAppMode(appMode === 'web' ? 'desktop' : 'web')}
            className="flex items-center gap-1.5 px-2 py-1 rounded-md text-[10px] font-medium text-gray-400 hover:text-white hover:bg-white/10 transition-colors border border-white/5"
            title={appMode === 'web' ? 'Switch to Desktop Mode' : 'Switch to Web Mode'}
          >
            {appMode === 'web' ? <Monitor size={12} /> : <Globe size={12} />}
            <span>{appMode === 'web' ? 'Desktop App' : 'Web App'}</span>
          </button>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg border border-white/10 hover:bg-white/5 transition-colors text-sm font-medium"
          >
            <Upload size={16} />
            <span>Image</span>
          </button>
          <button 
            onClick={() => folderInputRef.current?.click()}
            className="flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg border border-white/10 hover:bg-white/5 transition-colors text-sm font-medium"
          >
            <FolderUp size={16} />
            <span>Folder</span>
          </button>
        </div>
        
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          className="hidden" 
          multiple 
          accept="image/*" 
        />
        <input 
          type="file" 
          ref={folderInputRef} 
          onChange={handleFileChange} 
          className="hidden" 
          // @ts-ignore
          webkitdirectory="true" 
          directory="true" 
        />
      </div>

      {/* List Area */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3 custom-scrollbar">
        {images.length === 0 ? (
          <div className="h-full flex items-center justify-center text-gray-500 text-sm">
            No images uploaded
          </div>
        ) : (
          images.map(img => (
            <div 
              key={img.id}
              onClick={() => onSelect(img.id)}
              onContextMenu={(e) => handleContextMenu(e, img.id)}
              className={`relative group cursor-pointer rounded-xl overflow-hidden border transition-all duration-200 ${
                selectedImageId === img.id ? 'border-blue-500 ring-1 ring-blue-500' : 'border-white/10 hover:border-white/30'
              }`}
            >
              {/* Image Content */}
              <div className="aspect-video bg-[#0f0f0f] relative flex items-center justify-center overflow-hidden bg-checkerboard">
                {img.status === 'done' ? (
                  <img src={img.resultUrl || img.originalUrl} alt="Result" className="w-full h-full object-contain drop-shadow-md" />
                ) : (
                  <img src={img.originalUrl} alt={img.name} className="w-full h-full object-contain" />
                )}

                {/* Processing Overlay */}
                {img.status === 'processing' && (
                  <div className="absolute inset-0 bg-black/40">
                    <div className="absolute top-0 bottom-0 w-1/2 bg-gradient-to-r from-transparent via-blue-500/50 to-transparent animate-scan" />
                  </div>
                )}
              </div>

              {/* Delete Button */}
              <button 
                onClick={(e) => removeImage(e, img.id)}
                className="absolute top-2 right-2 p-1.5 bg-black/60 rounded-md text-gray-300 hover:text-red-400 hover:bg-black/80 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Trash2 size={14} />
              </button>

              {/* Status Indicator */}
              <div className="absolute bottom-2 left-2 right-2 flex justify-between items-center">
                {editingId === img.id ? (
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    onBlur={() => handleRenameSubmit(img.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleRenameSubmit(img.id);
                      if (e.key === 'Escape') setEditingId(null);
                    }}
                    onClick={(e) => e.stopPropagation()}
                    autoFocus
                    className="text-xs font-medium px-2 py-1 bg-black/80 rounded-md w-full text-white outline-none border border-blue-500 mr-2"
                  />
                ) : (
                  <span 
                    className="text-xs font-medium px-2 py-1 bg-black/60 rounded-md truncate max-w-[70%]"
                    onDoubleClick={(e) => {
                      e.stopPropagation();
                      setEditingId(img.id);
                      setEditName(img.name);
                    }}
                  >
                    {img.name}
                  </span>
                )}
                {img.status === 'done' && editingId !== img.id && (
                  <span className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.8)]" />
                )}
                {img.status === 'processing' && editingId !== img.id && (
                  <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse shadow-[0_0_8px_rgba(59,130,246,0.8)]" />
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Context Menu */}
      {contextMenu && (
        <div 
          className="fixed z-50 w-36 bg-[#222] border border-white/10 rounded-lg shadow-xl py-1 overflow-hidden"
          style={{ top: contextMenu.y, left: contextMenu.x }}
        >
          <button
            onClick={(e) => {
              e.stopPropagation();
              const img = images.find(i => i.id === contextMenu.imageId);
              if (img) {
                setEditingId(img.id);
                setEditName(img.name);
              }
              setContextMenu(null);
            }}
            className="w-full text-left px-3 py-2 text-sm text-gray-200 hover:bg-white/10 flex items-center gap-2"
          >
            <Edit2 size={14} /> 重命名
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onProcessSingle(contextMenu.imageId);
              setContextMenu(null);
            }}
            className="w-full text-left px-3 py-2 text-sm text-blue-400 hover:bg-white/10 flex items-center gap-2"
          >
            <Sparkles size={14} /> 抠图
          </button>
        </div>
      )}
    </div>
  );
}
