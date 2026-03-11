import React, { useState, useRef, useEffect } from 'react';
import { Image as ImageIcon, Layers, SplitSquareHorizontal, UploadCloud, Sparkles, ZoomIn, ZoomOut, Maximize } from 'lucide-react';
import { ImageItem, ViewMode, Point } from '../types';

interface Props {
  image: ImageItem | null;
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  onUpload: (files: FileList | File[]) => void;
  onImageClick?: (e: React.MouseEvent<HTMLImageElement>) => void;
  points?: Point[];
  showPoints?: boolean;
}

export default function MainStage({ image, viewMode, setViewMode, onUpload, onImageClick, points = [], showPoints = false }: Props) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [sliderPosition, setSliderPosition] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDraggingSlider, setIsDraggingSlider] = useState(false);

  // Zoom and Pan state
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDraggingImage, setIsDraggingImage] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const imageContainerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  // Reset zoom when image changes
  useEffect(() => {
    handleFit();
  }, [image?.id]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onUpload(e.dataTransfer.files);
    }
  };

  useEffect(() => {
    const handleMouseUp = () => setIsDraggingSlider(false);
    const handleMouseMoveGlobal = (e: MouseEvent) => {
      if (!isDraggingSlider || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
      setSliderPosition((x / rect.width) * 100);
    };

    if (isDraggingSlider) {
      window.addEventListener('mousemove', handleMouseMoveGlobal);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMoveGlobal);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDraggingSlider]);

  // Native wheel event for zooming to prevent default scrolling
  useEffect(() => {
    const container = imageContainerRef.current;
    if (!container) return;

    const handleWheelNative = (e: WheelEvent) => {
      e.preventDefault();
      const zoomFactor = 1.1;
      const direction = e.deltaY < 0 ? 1 : -1;
      const newScale = direction > 0 ? scale * zoomFactor : scale / zoomFactor;
      const clampedScale = Math.min(Math.max(0.1, newScale), 10);

      if (clampedScale !== scale) {
        const rect = container.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;

        const dx = (x - position.x) * (clampedScale / scale - 1);
        const dy = (y - position.y) * (clampedScale / scale - 1);

        setScale(clampedScale);
        setPosition({ x: position.x - dx, y: position.y - dy });
      }
    };

    container.addEventListener('wheel', handleWheelNative, { passive: false });
    return () => {
      container.removeEventListener('wheel', handleWheelNative);
    };
  }, [scale, position]);

  const handleMouseDown = (e: React.MouseEvent) => {
    // Middle click or left click when not in SAM3 mode
    if (e.button === 1 || (e.button === 0 && !showPoints)) {
      e.preventDefault();
      setIsDraggingImage(true);
      dragStart.current = { x: e.clientX - position.x, y: e.clientY - position.y };
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDraggingImage) {
      setPosition({
        x: e.clientX - dragStart.current.x,
        y: e.clientY - dragStart.current.y
      });
    }
  };

  const handleMouseUp = () => {
    setIsDraggingImage(false);
  };

  const handleSliderZoom = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newScale = parseInt(e.target.value) / 100;
    const dx = (0 - position.x) * (newScale / scale - 1);
    const dy = (0 - position.y) * (newScale / scale - 1);
    setScale(newScale);
    setPosition({ x: position.x - dx, y: position.y - dy });
  };

  const handleFit = () => {
    if (imageRef.current && imageContainerRef.current) {
      const container = imageContainerRef.current.getBoundingClientRect();
      const img = imageRef.current;
      
      // We need the natural dimensions of the image to calculate the correct fit scale
      const naturalWidth = img.naturalWidth;
      const naturalHeight = img.naturalHeight;
      
      if (naturalWidth > 0 && naturalHeight > 0) {
        // Calculate scale to fit width and height
        const scaleX = container.width / naturalWidth;
        const scaleY = container.height / naturalHeight;
        
        // Use the smaller scale to ensure the whole image fits in the container
        // Multiply by 0.95 to leave a small margin
        const fitScale = Math.min(scaleX, scaleY) * 0.95;
        
        setScale(fitScale);
        setPosition({ x: 0, y: 0 });
        return;
      }
    }
    
    // Fallback if image isn't loaded yet
    setScale(1);
    setPosition({ x: 0, y: 0 });
  };

  const handle100 = () => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  };

  if (!image) {
    return (
      <div className="flex-1 flex items-center justify-center p-8 bg-[#0a0a0a]">
        <div 
          className={`w-full max-w-2xl aspect-video rounded-3xl border-2 border-dashed flex flex-col items-center justify-center transition-colors cursor-pointer ${
            isDragging ? 'border-blue-500 bg-blue-500/10' : 'border-white/20 hover:border-white/40 hover:bg-white/5'
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <UploadCloud size={48} className="text-gray-400 mb-4" />
          <h3 className="text-xl font-medium text-gray-200 mb-2">Drag and drop upload</h3>
          <p className="text-gray-500">or click to browse files</p>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={(e) => e.target.files && onUpload(e.target.files)} 
            className="hidden" 
            multiple 
            accept="image/*" 
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-[#0a0a0a] relative overflow-hidden">
      {/* Image Display Area */}
      <div 
        className="flex-1 relative flex items-center justify-center p-8 overflow-hidden"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        {/* Checkerboard background for transparency */}
        <div 
          ref={imageContainerRef}
          className="absolute inset-8 rounded-lg overflow-hidden bg-checkerboard flex items-center justify-center"
        >
          <div 
            className="absolute flex items-center justify-center origin-center"
            style={{ 
              transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
              cursor: isDraggingImage ? 'grabbing' : (showPoints ? 'crosshair' : 'grab')
            }}
          >
            {viewMode === 'original' && (
              <div className="relative inline-block flex items-center justify-center">
                <img 
                  ref={imageRef}
                  src={image.originalUrl} 
                  alt="Original" 
                  className="pointer-events-auto"
                  style={{ maxWidth: 'none', maxHeight: 'none' }}
                  onClick={onImageClick}
                  onLoad={handleFit}
                  draggable={false}
                />
                {showPoints && points.map((p, i) => (
                  <div 
                    key={i}
                    className={`absolute w-4 h-4 -ml-2 -mt-2 rounded-full border-2 border-white shadow-md pointer-events-none ${
                      p.type === 'add' ? 'bg-green-500' : 'bg-red-500'
                    }`}
                    style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%` }}
                  />
                ))}
              </div>
            )}

            {viewMode === 'result' && (
              <img 
                ref={imageRef}
                src={image.resultUrl || image.originalUrl} 
                alt="Result" 
                className={`pointer-events-auto ${image.status !== 'done' ? 'opacity-50' : ''}`} 
                style={{ 
                  maxWidth: 'none', 
                  maxHeight: 'none',
                  ...(image.status === 'done' ? { filter: 'drop-shadow(0 0 10px rgba(0,0,0,0.5))' } : {})
                }}
                onLoad={handleFit}
                draggable={false}
              />
            )}

            {viewMode === 'mask' && (
              <img 
                ref={imageRef}
                src={image.maskUrl || image.originalUrl} 
                alt="Mask" 
                className="pointer-events-auto grayscale contrast-200 brightness-150" 
                style={{ maxWidth: 'none', maxHeight: 'none' }}
                onLoad={handleFit}
                draggable={false}
              />
            )}

            {viewMode === 'compare' && (
              <div ref={containerRef} className="relative flex items-center justify-center select-none" style={{ width: imageRef.current?.naturalWidth, height: imageRef.current?.naturalHeight }}>
                <img ref={imageRef} src={image.resultUrl || image.originalUrl} alt="Result" className="absolute pointer-events-auto" style={{ maxWidth: 'none', maxHeight: 'none' }} onLoad={handleFit} draggable={false} />
                
                <div 
                  className="absolute inset-0 overflow-hidden flex items-center justify-center"
                  style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
                >
                  <img src={image.originalUrl} alt="Original" className="absolute pointer-events-auto" style={{ maxWidth: 'none', maxHeight: 'none' }} draggable={false} />
                </div>

                {/* Slider Handle */}
                <div 
                  className="absolute top-0 bottom-0 w-1 bg-white cursor-ew-resize flex items-center justify-center"
                  style={{ left: `${sliderPosition}%`, transform: 'translateX(-50%)' }}
                  onMouseDown={(e) => { e.stopPropagation(); setIsDraggingSlider(true); }}
                >
                  <div className="w-6 h-6 bg-white rounded-full shadow-lg flex items-center justify-center">
                    <div className="w-4 h-4 rounded-full bg-blue-500" />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Processing Overlay */}
          {image.status === 'processing' && (
            <div className="absolute inset-0 bg-black/20 z-10 overflow-hidden pointer-events-none">
              <div className="absolute top-0 bottom-0 w-1/3 bg-gradient-to-r from-transparent via-blue-400/30 to-transparent animate-scan-fast" />
            </div>
          )}
        </div>
      </div>

      {/* Bottom View Controls */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 bg-[#1a1a1a]/80 backdrop-blur-md p-1.5 rounded-2xl border border-white/10 shadow-2xl flex items-center gap-1 z-20">
        
        {/* Zoom Controls */}
        <div className="flex items-center gap-2 px-3 border-r border-white/10 mr-1">
          <button onClick={handleFit} className="text-xs font-medium text-gray-400 hover:text-white px-2 py-1 rounded hover:bg-white/10 transition-colors" title="Fit to screen">Fit</button>
          <button onClick={handle100} className="text-xs font-medium text-gray-400 hover:text-white px-2 py-1 rounded hover:bg-white/10 transition-colors" title="Actual size">100%</button>
          
          <div className="flex items-center gap-2 ml-2">
            <span className="text-xs font-mono text-gray-400 w-10 text-right">{Math.round(scale * 100)}%</span>
            <input 
              type="range" 
              min="10" 
              max="500" 
              value={scale * 100} 
              onChange={handleSliderZoom}
              className="w-24 accent-blue-500"
            />
          </div>
        </div>

        <ControlButton 
          active={viewMode === 'original'} 
          onClick={() => setViewMode('original')}
          icon={<ImageIcon size={18} />}
          label="Original"
        />
        <ControlButton 
          active={viewMode === 'result'} 
          onClick={() => setViewMode('result')}
          icon={<Sparkles size={18} />}
          label="Result"
          disabled={image.status !== 'done'}
        />
        <ControlButton 
          active={viewMode === 'mask'} 
          onClick={() => setViewMode('mask')}
          icon={<Layers size={18} />}
          label="Mask"
          disabled={image.status !== 'done'}
        />
        <div className="w-px h-6 bg-white/10 mx-1" />
        <ControlButton 
          active={viewMode === 'compare'} 
          onClick={() => setViewMode('compare')}
          icon={<SplitSquareHorizontal size={18} />}
          label="Compare"
          disabled={image.status !== 'done'}
        />
      </div>
    </div>
  );
}

function ControlButton({ active, onClick, icon, label, disabled = false }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string, disabled?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
        disabled ? 'opacity-40 cursor-not-allowed' :
        active ? 'bg-white text-black shadow-sm' : 'text-gray-400 hover:text-white hover:bg-white/10'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}
