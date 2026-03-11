import { ImageItem, ModelType, Point } from '../types';

// Mock API delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export interface ProcessImageParams {
  image: ImageItem;
  model: ModelType;
  points?: Point[]; // For SAM3
  prompt?: string;  // For Semantic
}

export interface ProcessImageResult {
  resultUrl: string;
  maskUrl: string;
}

/**
 * Encapsulated API service for image matting operations.
 * Replace the mock implementations with actual backend calls.
 */
export const api = {
  /**
   * Process a single image with the selected model and parameters.
   */
  async processImage(params: ProcessImageParams): Promise<ProcessImageResult> {
    console.log(`[API] Processing image ${params.image.name} with model ${params.model}`);
    if (params.model === 'sam3') {
      console.log(`[API] SAM3 Points:`, params.points);
    }
    if (params.model === 'semantic') {
      console.log(`[API] Semantic Prompt:`, params.prompt);
    }

    // Mock network delay (1.5s to 3s)
    await delay(1500 + Math.random() * 1500);

    // Mock response: simply returning the original image as the result for now
    // In a real app, this would return the URL of the processed image from the server
    return {
      resultUrl: params.image.originalUrl,
      maskUrl: params.image.originalUrl,
    };
  },

  /**
   * Example of how a batch process might look if the backend supports it.
   */
  async processBatch(images: ImageItem[], model: ModelType): Promise<Record<string, ProcessImageResult>> {
    console.log(`[API] Batch processing ${images.length} images with model ${model}`);
    await delay(3000);
    
    const results: Record<string, ProcessImageResult> = {};
    for (const img of images) {
      results[img.id] = {
        resultUrl: img.originalUrl,
        maskUrl: img.originalUrl,
      };
    }
    return results;
  }
};
