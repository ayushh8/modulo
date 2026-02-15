/**
 * API client configuration and base request helpers
 * - Configure base URL from environment
 * - Set up request/response interceptors
 * - Add authentication headers from Clerk
 * - Handle common error responses
 * 
 * Exports:
 * - uploadFile(file: File) => Promise<UploadResponse>
 * - queryDocuments(query: string) => Promise<QueryResponse>
 */

import type { UploadResponse, QueryResponse } from '../types/api';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://modulo-deployment.onrender.com';

export async function uploadFile(file: File, userId: string): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('user_id', userId);

  const response = await fetch(`${API_BASE_URL}/upload/`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error(`Upload failed: ${response.statusText}`);
  }

  return response.json();
}

export async function queryDocuments(query: string, userId: string): Promise<QueryResponse> {
  const response = await fetch(`${API_BASE_URL}/query/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ query, user_id: userId }),
  });

  if (!response.ok) {
    throw new Error(`Query failed: ${response.statusText}`);
  }

  return response.json();
}

export async function checkUserDocuments(userId: string): Promise<{ has_documents: boolean; count: number }> {
  const response = await fetch(`${API_BASE_URL}/check-documents/${userId}`);
  
  if (!response.ok) {
    throw new Error(`Check documents failed: ${response.statusText}`);
  }
  
  return response.json();
}
