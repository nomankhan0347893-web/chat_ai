require('dotenv').config();
const https = require('https');

https.get(`https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GOOGLE_API_KEY}`, (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    try {
      const parsed = JSON.parse(data);
      console.log('Models:');
      parsed.models.forEach(m => console.log(m.name, m.supportedGenerationMethods));
    } catch(e) {
      console.error('Failed to parse:', data);
    }
  });
}).on('error', console.error);
