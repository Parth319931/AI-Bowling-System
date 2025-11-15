/**
 * API module for communicating with the Flask backend.
 */

const API_BASE_URL = 'http://localhost:9000';

/**
 * Analyzes a file (video or keypoint CSV) by uploading it to the backend.
 * 
 * @param {File} file - The file to analyze (video or CSV)
 * @returns {Promise<Object>} The analysis results from the backend
 * @throws {Error} If the request fails
 */
export async function analyzeFile(file) {
  if (!file) {
    throw new Error('No file provided');
  }

  // Create FormData with the file
  const formData = new FormData();
  formData.append('file', file);

  try {
    const response = await fetch(`${API_BASE_URL}/analyze`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    if (error instanceof TypeError) {
      // Network error (e.g., backend not running)
      throw new Error('Failed to connect to backend. Make sure the Flask server is running on http://localhost:9000');
    }
    throw error;
  }
}

/**
 * Health check endpoint to verify backend is running.
 * 
 * @returns {Promise<Object>} Status object with "status": "ok"
 */
export async function checkHealth() {
  try {
    const response = await fetch(`${API_BASE_URL}/health`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    throw new Error('Backend health check failed. Make sure the Flask server is running.');
  }
}


