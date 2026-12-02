// test-post.js
const fetch = require('node-fetch');

async function run() {
  try {
    // 1. login to get token
    const resLogin = await fetch('http://localhost:3001/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@test.com', password: 'password' })
    });
    const loginData = await resLogin.json();
    console.log('Login:', loginData);

    // 2. create bot
    const resBot = await fetch('http://localhost:3001/api/bots', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${loginData.token}`
      },
      body: JSON.stringify({
        name: 'Test Bot',
        instructions: 'Test',
        welcome_message: 'Hi',
        theme_color: '#ff0000'
      })
    });
    const botData = await resBot.json();
    console.log('Create Bot:', botData);
    
  } catch(err) {
    console.error(err);
  }
}
run();
