require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function run() {
  try {
    const model = genAI.getGenerativeModel({ model: "text-embedding-004" });
    const result = await model.embedContent("test");
    console.log('embed:', result.embedding.values.slice(0,2));
  } catch(e) {
    console.error('embed error', e);
  }
  try {
    const model2 = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const res2 = await model2.generateContent("hello");
    console.log('chat:', res2.response.text());
  } catch(e) {
    console.error('chat error', e);
  }
}
run();
