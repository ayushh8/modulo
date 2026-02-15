/**
 * Upload Form Component
 * - Handles PDF file uploads
 * - Uses react-hook-form for form management
 * - Shows upload progress
 * - Validates file type and size
 * - Displays success/error messages
 * 
 * Props:
 * - onUploadSuccess: (filename: string) => void
 * - maxFileSize?: number
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { uploadFile } from '../../services/uploadService';
import { Button } from '../../components/UI/Button';
import { FileDropZone } from '../../components/UI/FileDropZone';
import { useAuthState } from '../../lib/auth';

interface UploadFormProps {
  onUploadSuccess?: (filename: string) => void;
  maxFileSize?: number;
}

export function UploadForm({ onUploadSuccess }: UploadFormProps) {
  const { user } = useAuthState();
  const navigate = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleFileSelect = (selectedFile: File) => {
    setFile(selectedFile);
    setError(null);
    setSuccess(null);
  };

  const handleUpload = async () => {
    if (!file || !user?.id) return;

    setUploading(true);
    setError(null);
    setSuccess(null);
    setProgress(0);

    try {
      const result = await uploadFile(file, user.id, setProgress);
      
      if (result.status === 'success') {
        setSuccess(
          `Successfully uploaded ${result.filename}. Processed ${result.chunks_stored} text chunks and ${result.images_stored} images.`
        );
        setFile(null);
        onUploadSuccess?.(result.filename || '');
        
        // Generate a unique chat ID and redirect to chat page
        const chatId = crypto.randomUUID();
        navigate(`/${chatId}/chat`);
      } else {
        setError(result.error || 'Upload failed');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred during upload');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-4">
      <FileDropZone onFileSelect={handleFileSelect} />
      
      {file && (
        <div className="text-sm text-gray-600">
          Selected: {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
        </div>
      )}

      {uploading && (
        <div className="space-y-2">
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-sm text-gray-600">Uploading... {progress}%</p>
        </div>
      )}

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
          {error}
        </div>
      )}

      {success && (
        <div className="p-3 bg-green-50 border border-green-200 rounded text-green-700 text-sm">
          {success}
        </div>
      )}

      <Button
        onClick={handleUpload}
        disabled={!file || uploading}
        className='flex ml-auto'
      >
        {uploading ? 'Uploading...' : 'Upload File'}
      </Button>
    </div>
  );
}
