
const API_URL = import.meta.env.VITE_API_URL;

export async function analyseProjectRequest(request) {
  const response = await fetch(`${API_URL}/api/analyze`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ request })
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.message || 'The request could not be analysed.'
    );
  }

  return result;
}