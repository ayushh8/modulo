/**
 * Upload service
 * - Handles file uploads to backend
 * - Manages upload progress
 * - Implements chunked upload for large files
 * - Validates file metadata
 * 
 * Exports:
 * - uploadFile(file: File, onProgress?: (progress: number) => void): Promise<UploadResponse>
 * - validateFile(file: File): boolean
 */

import { uploadFile as apiUploadFile } from '../lib/api';
import type { UploadResponse } from '../types/api';

const MAX_FILE_SIZE = 50 * 1024 * 1024;

export function validateFile(file: File): boolean {
  if (file.size > MAX_FILE_SIZE) {
    throw new Error(`File size exceeds ${MAX_FILE_SIZE / (1024 * 1024)}MB limit`);
  }
  
  return true;
}

export async function uploadFile(
  file: File,
  userId: string,
  onProgress?: (progress: number) => void
): Promise<UploadResponse> {
  validateFile(file);
  
  if (onProgress) {
    onProgress(0);
  }
  
  try {
    const result = await apiUploadFile(file, userId);
    
    if (onProgress) {
      onProgress(100);
    }
    
    return result;
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : 'Upload failed');
  }
}
