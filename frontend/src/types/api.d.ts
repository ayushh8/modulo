/**
 * Type definitions for API responses and requests
 * 
 * Includes:
 * - UploadResponse
 * - QueryRequest
 * - QueryResponse
 * - Source
 * - Message
 * - ChatSession
 */

export interface UploadResponse {
    status: 'success' | 'error';
    chunks_stored?: number;
    images_stored?: number;
    filename?: string;
    error?: string;
}

export interface Source {
    type: 'text' | 'image';
    text?: string;
    path?: string;
    source?: string;
    score?: number;
}

export interface QueryResponse {
    query: string;
    answer: string;
    raw_answer: string;
    sources: Source[];
}
