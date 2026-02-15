const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://modulo-deployment.onrender.com';

export async function POST(req: Request) {
  const { query, userId }: { query: string; userId: string } = await req.json();

  const response = await fetch(`${API_BASE_URL}/query/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ 
      query, 
      user_id: userId 
    }),
  });

  if (!response.ok) {
    throw new Error(`Backend query failed: ${response.statusText}`);
  }

  return response;
}