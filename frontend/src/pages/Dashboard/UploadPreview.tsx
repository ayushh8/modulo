/**
 * Upload Preview Component
 * - Shows selected file preview
 * - Displays file metadata
 * - Allows file removal
 * 
 * Props:
 * - file: File
 * - onRemove: () => void
 * - progress?: number
 * 
 * Features:
 * - File type icon
 * - Size formatting
 * - Upload progress
 * - Validation status
 */

import { UploadForm } from "./UploadForm";

export const UploadPreview = () => {
    return (
        <div className="max-w-2xl mx-auto p-6">
            <UploadForm onUploadSuccess={(filename) => console.log('Uploaded:', filename)} />
        </div>
    );
};
