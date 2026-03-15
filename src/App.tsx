import React, { useState } from 'react';
import LeftSidebar from './components/LeftSidebar';
import MainStage from './components/MainStage';
import RightSidebar from './components/RightSidebar';
import DesktopHeader from './components/DesktopHeader';
import { ImageItem, ViewMode, ModelType, Point } from './types';
import { api } from './services/api';

export default function App() {
  const [appMode, setAppMode] = useState<'web' | 'desktop'>('web');
  const [images, setImages] = useState<ImageItem[]>([]);
  const [selectedImageId, setSelectedImageId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('original');
  const [selectedModel, setSelectedModel] = useState<ModelType>('MattePro');
  
  // Model specific state
  const [semanticPrompt, setSemanticPrompt] = useState('');
  const [sam3Mode, setSam3Mode] = useState<'add' | 'exclude' | null>(null);
  const [sam3Points, setSam3Points] = useState<Record<string, Point[]>>({});

  const handleUploadFiles = (files: FileList | File[]) => {
    const newImages: ImageItem[] = Array.from(files).map(file => ({
      id: Math.random().toString(36).substring(7),
      name: file.name,
      originalUrl: URL.createObjectURL(file),
      status: 'idle',
    }));
    
    setImages(prev => [...prev, ...newImages]);
    if (!selectedImageId && newImages.length > 0) {
      setSelectedImageId(newImages[0].id);
    }
  };

  const handleProcessAll = async () => {
    const idleImages = images.filter(img => img.status === 'idle');
    if (idleImages.length === 0) return;

    // Mark all as processing
    setImages(prev => prev.map(img => img.status === 'idle' ? { ...img, status: 'processing' } : img));

    // Process one by one using the API service
    for (const img of idleImages) {
      try {
        const result = await api.processImage({
          image: img,
          model: selectedModel,
          points: sam3Points[img.id] || [],
          prompt: semanticPrompt,
        });

        setImages(prev => prev.map(p => p.id === img.id ? {
          ...p,
          status: 'done',
          resultUrl: result.resultUrl,
          maskUrl: result.maskUrl,
        } : p));
      } catch (error) {
        console.error(`Failed to process image ${img.id}:`, error);
        setImages(prev => prev.map(p => p.id === img.id ? { ...p, status: 'idle' } : p));
      }
    }
  };

  const handleRenameImage = (id: string, newName: string) => {
    setImages(prev => prev.map(img => img.id === id ? { ...img, name: newName } : img));
  };

  const handleProcessSingle = async (id: string) => {
    const img = images.find(i => i.id === id);
    if (!img || img.status === 'processing') return;

    setImages(prev => prev.map(p => p.id === id ? { ...p, status: 'processing' } : p));

    try {
      const result = await api.processImage({
        image: img,
        model: selectedModel,
        points: sam3Points[id] || [],
        prompt: semanticPrompt,
      });

      setImages(prev => prev.map(p => p.id === id ? {
        ...p,
        status: 'done',
        resultUrl: result.resultUrl,
        maskUrl: result.maskUrl,
      } : p));
    } catch (error) {
      console.error(`Failed to process image ${id}:`, error);
      setImages(prev => prev.map(p => p.id === id ? { ...p, status: 'idle' } : p));
    }
  };

  const handleImageClick = (e: React.MouseEvent<HTMLImageElement>) => {
    if (selectedModel !== 'sam3' || !sam3Mode || !selectedImageId) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;

    setSam3Points(prev => ({
      ...prev,
      [selectedImageId]: [
        ...(prev[selectedImageId] || []),
        { x, y, type: sam3Mode }
      ]
    }));
  };

  const selectedImage = images.find(img => img.id === selectedImageId) || null;
  const currentPoints = selectedImageId ? (sam3Points[selectedImageId] || []) : [];

  return (
    <div className="flex flex-col h-screen w-full bg-[#141414] text-gray-100 overflow-hidden font-sans">
      {appMode === 'desktop' && (
        <DesktopHeader appMode={appMode} setAppMode={setAppMode} />
      )}
      <div className="flex flex-1 overflow-hidden">
        <LeftSidebar 
          images={images} 
          selectedImageId={selectedImageId}
          onSelect={setSelectedImageId}
          onUpload={handleUploadFiles}
          setImages={setImages}
          onRename={handleRenameImage}
          onProcessSingle={handleProcessSingle}
          appMode={appMode}
          setAppMode={setAppMode}
        />
        <MainStage 
          image={selectedImage}
          viewMode={viewMode}
          setViewMode={setViewMode}
          onUpload={handleUploadFiles}
          onImageClick={handleImageClick}
          points={currentPoints}
          showPoints={selectedModel === 'sam3'}
        />
        <RightSidebar 
          selectedModel={selectedModel}
          setSelectedModel={setSelectedModel}
          onProcessAll={handleProcessAll}
          isProcessing={images.some(img => img.status === 'processing')}
          idleCount={images.filter(img => img.status === 'idle').length}
          semanticPrompt={semanticPrompt}
          setSemanticPrompt={setSemanticPrompt}
          sam3Mode={sam3Mode}
          setSam3Mode={setSam3Mode}
        />
      </div>
    </div>
  );
}
