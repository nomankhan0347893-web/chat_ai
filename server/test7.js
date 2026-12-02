require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);

async function run() {
  try {
    const model = genAI.getGenerativeModel({ model: "embedding-001" });
    const result = await model.embedContent("test");
    console.log('embed:', result.embedding.values.slice(0,2));
  } catch(e) {
    console.error('embed error', e);
  }
}
run();
