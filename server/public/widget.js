(async function() {
  const botId = window.SupportGenieBotId;
  if (!botId) return console.error('SupportGenie: No bot ID provided.');

  const BASE_URL = 'http://localhost:3001';
  let botConfig = null;
  let chatContainer, messagesContainer;
  let isOpen = false, isChatting = false;
  let sessionId = null;
  let pollInterval = null;
  let lastMessageCount = 0;
  let hasCapturedLead = false;

  try {
    const res = await fetch(`${BASE_URL}/api/widget/bots/${botId}`);
    if (res.ok) botConfig = await res.json();
    else throw new Error('Bot config failed');
  } catch (err) {
    console.error('SupportGenie:', err);
    return;
  }

  const themeColor = botConfig.theme_color || '#3b82f6';
  hasCapturedLead = !botConfig.lead_capture; // If false, pretend we already captured it

  function init() {
    const style = document.createElement('style');
    style.innerHTML = `
      .sg-widget-btn { position: fixed; bottom: 24px; right: 24px; width: 64px; height: 64px; border-radius: 32px; background-color: ${themeColor}; color: white; cursor: pointer; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center; z-index: 999999; transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
      .sg-widget-btn:hover { transform: scale(1.1); }
      .sg-widget-container { position: fixed; bottom: 100px; right: 24px; width: 380px; height: 600px; max-height: calc(100vh - 120px); background: rgba(255, 255, 255, 0.85); backdrop-filter: blur(16px); border: 1px solid rgba(255,255,255,0.5); border-radius: 24px; box-shadow: 0 20px 40px -10px rgba(0,0,0,0.2); display: flex; flex-direction: column; z-index: 999999; opacity: 0; pointer-events: none; transform: translateY(40px) scale(0.95); transition: opacity 0.4s ease, transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275); overflow: hidden; font-family: system-ui, -apple-system, sans-serif; }
      .sg-widget-container.sg-open { opacity: 1; pointer-events: all; transform: translateY(0) scale(1); }
      .sg-header { background: linear-gradient(135deg, ${themeColor}, #000); color: white; padding: 20px; font-weight: bold; display: flex; justify-content: space-between; align-items: center; box-shadow: 0 4px 15px rgba(0,0,0,0.1); }
      .sg-messages { flex: 1; overflow-y: auto; padding: 20px; display: flex; flex-direction: column; gap: 16px; background-color: transparent; }
      .sg-msg { max-width: 85%; padding: 14px 18px; border-radius: 18px; font-size: 15px; line-height: 1.5; word-wrap: break-word; box-shadow: 0 2px 8px rgba(0,0,0,0.05); animation: sg-fade-in 0.3s ease forwards; }
      .sg-msg-user { align-self: flex-end; background-color: ${themeColor}; color: white; border-bottom-right-radius: 4px; }
      .sg-msg-bot, .sg-msg-human { align-self: flex-start; background-color: white; color: #1f2937; border: 1px solid #e5e7eb; border-bottom-left-radius: 4px; }
      .sg-msg-human { border-color: #10b981; border-width: 2px; }
      .sg-input-area { padding: 16px; background: rgba(255,255,255,0.9); border-top: 1px solid rgba(0,0,0,0.05); display: flex; gap: 8px; backdrop-filter: blur(10px); }
      .sg-input { flex: 1; padding: 12px 16px; border: 1px solid #e5e7eb; border-radius: 12px; outline: none; font-size: 15px; background: white; transition: border-color 0.2s; }
      .sg-input:focus { border-color: ${themeColor}; }
      .sg-send-btn { background-color: ${themeColor}; color: white; border: none; border-radius: 12px; padding: 0 20px; cursor: pointer; font-weight: bold; transition: opacity 0.2s; }
      .sg-send-btn:disabled { opacity: 0.5; cursor: not-allowed; }
      .sg-lead-form { display: flex; flex-direction: column; gap: 12px; padding: 20px; background: white; border-radius: 16px; box-shadow: 0 4px 12px rgba(0,0,0,0.05); margin-bottom: 16px; animation: sg-fade-in 0.4s ease forwards; }
      .sg-lead-form input { padding: 12px; border: 1px solid #e5e7eb; border-radius: 8px; font-size: 14px; outline: none; }
      .sg-lead-form button { padding: 12px; background: ${themeColor}; color: white; border: none; border-radius: 8px; font-weight: bold; cursor: pointer; }
      @keyframes sg-fade-in { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
    `;
    document.head.appendChild(style);

    const btn = document.createElement('div');
    btn.className = 'sg-widget-btn';
    btn.innerHTML = `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>`;
    
    chatContainer = document.createElement('div');
    chatContainer.className = 'sg-widget-container';
    chatContainer.innerHTML = `
      <div class="sg-header"><span>${botConfig.name}</span><svg class="sg-close-btn" style="cursor:pointer; opacity: 0.8" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg></div>
      <div class="sg-messages" id="sg-messages"></div>
      <form class="sg-input-area" id="sg-form" style="display: none;">
        <input type="text" class="sg-input" id="sg-input" placeholder="Type a message..." autocomplete="off" />
        <button type="submit" class="sg-send-btn" id="sg-send">Send</button>
      </form>
    `;
    document.body.appendChild(chatContainer);
    document.body.appendChild(btn);

    messagesContainer = document.getElementById('sg-messages');
    
    btn.addEventListener('click', toggleChat);
    chatContainer.querySelector('.sg-close-btn').addEventListener('click', toggleChat);
    document.getElementById('sg-form').addEventListener('submit', handleSend);

    initFlow();
  }

  function initFlow() {
    if (!hasCapturedLead) {
      addMessage(botConfig.welcome_message, 'bot');
      showLeadForm();
    } else {
      addMessage(botConfig.welcome_message, 'bot');
      document.getElementById('sg-form').style.display = 'flex';
    }
  }

  function showLeadForm() {
    const formContainer = document.createElement('form');
    formContainer.className = 'sg-lead-form';
    formContainer.innerHTML = `
      <p style="margin:0; font-size: 14px; color: #4b5563;">Before we start, please enter your email so we can follow up if we get disconnected.</p>
      <input type="email" placeholder="you@example.com" required id="sg-lead-email" />
      <button type="submit">Start Chat</button>
    `;
    messagesContainer.appendChild(formContainer);
    
    formContainer.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('sg-lead-email').value;
      const btn = formContainer.querySelector('button');
      btn.textContent = 'Starting...';
      btn.disabled = true;

      try {
        await fetch(`${BASE_URL}/api/bots/${botId}/leads`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email })
        });
        hasCapturedLead = true;
        formContainer.remove();
        document.getElementById('sg-form').style.display = 'flex';
      } catch (err) {
        btn.textContent = 'Error. Try again.';
        btn.disabled = false;
      }
    });
  }

  function toggleChat() {
    isOpen = !isOpen;
    if (isOpen) {
      chatContainer.classList.add('sg-open');
      if (sessionId && !pollInterval) startPolling();
    } else {
      chatContainer.classList.remove('sg-open');
      stopPolling();
    }
  }

  function addMessage(text, sender) {
    const msg = document.createElement('div');
    msg.className = \`sg-msg sg-msg-\${sender}\`;
    msg.textContent = text;
    messagesContainer.appendChild(msg);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  function renderMessages(messages) {
    messagesContainer.innerHTML = '';
    // Re-add welcome message
    const msg = document.createElement('div');
    msg.className = \`sg-msg sg-msg-bot\`;
    msg.textContent = botConfig.welcome_message;
    messagesContainer.appendChild(msg);

    messages.forEach(m => {
      const el = document.createElement('div');
      el.className = \`sg-msg sg-msg-\${m.sender}\`;
      el.textContent = m.content;
      messagesContainer.appendChild(el);
    });
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  function startPolling() {
    pollInterval = setInterval(async () => {
      try {
        const res = await fetch(\`\${BASE_URL}/api/sessions/\${sessionId}/messages\`);
        const messages = await res.json();
        if (messages.length > lastMessageCount) {
          lastMessageCount = messages.length;
          renderMessages(messages);
        }
      } catch (err) {}
    }, 3000);
  }

  function stopPolling() {
    if (pollInterval) clearInterval(pollInterval);
    pollInterval = null;
  }

  async function handleSend(e) {
    e.preventDefault();
    if (isChatting) return;

    const input = document.getElementById('sg-input');
    const text = input.value.trim();
    if (!text) return;

    input.value = '';
    addMessage(text, 'user');
    lastMessageCount++;
    isChatting = true;
    document.getElementById('sg-send').disabled = true;

    try {
      const res = await fetch(\`\${BASE_URL}/api/bots/\${botId}/chat\`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, session_id: sessionId })
      });
      const data = await res.json();
      
      if (!sessionId && data.session_id) {
        sessionId = data.session_id;
        startPolling();
      }
      
      if (res.ok) {
        const pollRes = await fetch(\`\${BASE_URL}/api/sessions/\${sessionId}/messages\`);
        const messages = await pollRes.json();
        lastMessageCount = messages.length;
        renderMessages(messages);
      }
    } catch (err) {} finally {
      isChatting = false;
      document.getElementById('sg-send').disabled = false;
      input.focus();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
