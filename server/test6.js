require('dotenv').config();
const fetch = require('node-fetch');

async function run() {
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GOOGLE_API_KEY}`);
    const data = await res.json();
    const models = data.models.map(m => m.name);
    console.log('Available models:');
    models.forEach(m => console.log(m));
  } catch(e) {
    console.error(e);
  }
}
run();
