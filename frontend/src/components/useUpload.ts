/**
 * Custom hook for file uploads
 * - Handles file upload to backend API
 * - Manages upload progress state
 * - Provides abort controller
 * - Handles upload errors
 * 
 * Returns:
 * - upload: (file: File) => Promise<UploadResponse>
 * - progress: number
 * - isUploading: boolean
 * - error: Error | null
 * - abort: () => void
 */

// Add your useUpload hook implementation here