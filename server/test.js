const pdf = require('pdf-parse');
console.log('pdf export:', Object.keys(pdf));

const { GoogleGenAI } = require('@google/genai');
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function run() {
  try {
    const res = await ai.models.embedContent({
      model: 'text-embedding-004',
      contents: 'hello world'
    });
    console.log('embedding success:', res);
  } catch (err) {
    console.error('embedding error:', err.message);
  }
}

run();
