require('dotenv').config();
const { GoogleGenAI } = require('@google/genai');
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function run() {
  try {
    const res = await ai.models.embedContent({
      model: 'embedding-001',
      contents: 'hello'
    });
    console.log('embedding-001 success');
  } catch (err) {
    console.error('embedding-001 error:', err.message);
  }

  try {
    const res = await ai.models.embedContent({
      model: 'text-embedding-004',
      contents: 'hello'
    });
    console.log('text-embedding-004 success');
  } catch (err) {
    console.error('text-embedding-004 error:', err.message);
  }
}

run();
