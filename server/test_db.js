const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function run() {
  const sources = await prisma.source.findMany({ include: { chunks: true } });
  console.log(`Found ${sources.length} sources`);
  sources.forEach(s => {
    console.log(`- Source: ${s.filename_or_url} | Status: ${s.status} | Chunks: ${s.chunks.length}`);
  });
}
run();
