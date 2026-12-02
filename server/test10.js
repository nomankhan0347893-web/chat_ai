require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const { generateEmbeddings, cosineSimilarity } = require('./utils/rag');
const prisma = new PrismaClient();

async function run() {
  const message = 'what is CNN';
  const queryEmbeddingResponse = await generateEmbeddings([message]);
  const queryEmbedding = queryEmbeddingResponse[0];

  const sources = await prisma.source.findMany({
    where: { status: 'ready' },
    include: { chunks: true }
  });

  let allChunks = [];
  sources.forEach(s => {
    s.chunks.forEach(c => {
      allChunks.push({ id: c.id, content: c.content, embedding: JSON.parse(c.embedding) });
    });
  });

  const similarities = allChunks.map(c => ({
    content: c.content,
    similarity: cosineSimilarity(queryEmbedding, c.embedding)
  }));

  similarities.sort((a, b) => b.similarity - a.similarity);
  const topChunks = similarities.slice(0, 3).map(c => c.content);

  console.log('Context found:');
  console.log(topChunks.join('\n\n'));
}
run();
