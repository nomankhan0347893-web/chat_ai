const { GoogleGenerativeAI } = require('@google/generative-ai');

// We use the older @google/generative-ai SDK format
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);

// Simple text chunker
function chunkText(text, maxChars = 500, overlap = 50) {
  const chunks = [];
  let i = 0;
  while (i < text.length) {
    const end = Math.min(i + maxChars, text.length);
    chunks.push(text.slice(i, end));
    i += maxChars - overlap;
  }
  return chunks;
}

// Generate embeddings for an array of texts
async function generateEmbeddings(texts) {
  const model = genAI.getGenerativeModel({ model: "gemini-embedding-2" });
  const results = [];
  for (const text of texts) {
    const result = await model.embedContent(text);
    results.push(result.embedding.values);
  }
  return results;
}

// Compute cosine similarity between two vectors
function cosineSimilarity(vecA, vecB) {
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

module.exports = {
  chunkText,
  generateEmbeddings,
  cosineSimilarity,
  genAI
};
