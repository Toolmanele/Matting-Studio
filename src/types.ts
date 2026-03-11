export type ImageStatus = 'idle' | 'processing' | 'done';

export interface ImageItem {
  id: string;
  name: string;
  originalUrl: string;
  resultUrl?: string;
  maskUrl?: string;
  status: ImageStatus;
}

export type ViewMode = 'original' | 'result' | 'mask' | 'compare';
export type ModelType = 'MattePro' | 'Birefnet' | 'rmbg 2.0' | 'ben' | 'inspyrenty' | 'sam3' | 'semantic';

export interface Point {
  x: number;
  y: number;
  type: 'add' | 'exclude';
}
