const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
require('dotenv').config();

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'secret';

app.use(cors());
app.use(express.json());
app.use(express.static('public')); // For widget.js

// Auth Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (token == null) return res.sendStatus(401);

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// Routes
// 1. Auth: Register
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Check if user exists
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) return res.status(400).json({ error: 'User already exists' });

    // Hash password
    const password_hash = await bcrypt.hash(password, 10);

    // Create user, workspace, and assign as owner/admin
    const user = await prisma.user.create({
      data: {
        email,
        password_hash,
        workspaces: {
          create: {
            name: `${email.split('@')[0]}'s Workspace`,
          }
        }
      },
      include: {
        workspaces: true
      }
    });

    const workspace = user.workspaces[0];

    // Create WorkspaceMember
    await prisma.workspaceMember.create({
      data: {
        workspace_id: workspace.id,
        user_id: user.id,
        role: 'admin'
      }
    });

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET);
    res.json({ token, user: { id: user.id, email: user.email } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 2. Auth: Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    
    if (!user) return res.status(400).json({ error: 'Invalid credentials' });
    
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) return res.status(400).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET);
    res.json({ token, user: { id: user.id, email: user.email } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 3. Auth: Me
app.get('/api/auth/me', authenticateToken, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { id: true, email: true, created_at: true }
    });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 4. Bots: List
app.get('/api/bots', authenticateToken, async (req, res) => {
  try {
    // Find workspaces this user belongs to
    const memberships = await prisma.workspaceMember.findMany({
      where: { user_id: req.user.id },
      select: { workspace_id: true }
    });
    const workspaceIds = memberships.map(m => m.workspace_id);

    const bots = await prisma.bot.findMany({
      where: { workspace_id: { in: workspaceIds } }
    });
    res.json(bots);
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 5. Bots: Create
app.post('/api/bots', authenticateToken, async (req, res) => {
  try {
    // Default to first workspace for simplicity in Phase 1
    const memberships = await prisma.workspaceMember.findMany({
      where: { user_id: req.user.id }
    });
    if (memberships.length === 0) return res.status(400).json({ error: 'No workspace found' });
    
    const workspace_id = memberships[0].workspace_id;
    const { name, instructions, welcome_message, theme_color } = req.body;

    const bot = await prisma.bot.create({
      data: {
        workspace_id,
        name,
        instructions: instructions || '',
        welcome_message: welcome_message || 'Hello! How can I help you today?',
        theme_color: theme_color || '#000000'
      }
    });

    res.json(bot);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 6. Bots: Update
app.put('/api/bots/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Verify ownership
    const botToUpdate = await prisma.bot.findUnique({ where: { id } });
    if (!botToUpdate) return res.status(404).json({ error: 'Bot not found' });
    const membership = await prisma.workspaceMember.findUnique({
      where: { workspace_id_user_id: { workspace_id: botToUpdate.workspace_id, user_id: req.user.id } }
    });
    if (!membership) return res.status(403).json({ error: 'Access denied' });

    const { name, instructions, welcome_message, theme_color, lead_capture } = req.body;
    const updatedBot = await prisma.bot.update({
      where: { id },
      data: { name, instructions, welcome_message, theme_color, lead_capture }
    });

    res.json(updatedBot);
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 6.5. Bots: Get Single Bot
app.get('/api/bots/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const bot = await prisma.bot.findUnique({ where: { id } });
    if (!bot) return res.status(404).json({ error: 'Bot not found' });
    
    // Verify ownership
    const membership = await prisma.workspaceMember.findUnique({
      where: { workspace_id_user_id: { workspace_id: bot.workspace_id, user_id: req.user.id } }
    });
    if (!membership) return res.status(403).json({ error: 'Access denied' });

    res.json(bot);
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 6.6. Bots: Get Leads
app.get('/api/bots/:id/leads', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const bot = await prisma.bot.findUnique({ where: { id } });
    if (!bot) return res.status(404).json({ error: 'Bot not found' });
    
    // Verify ownership
    const membership = await prisma.workspaceMember.findUnique({
      where: { workspace_id_user_id: { workspace_id: bot.workspace_id, user_id: req.user.id } }
    });
    if (!membership) return res.status(403).json({ error: 'Access denied' });

    const leads = await prisma.lead.findMany({
      where: { bot_id: id },
      orderBy: { created_at: 'desc' }
    });

    res.json(leads);
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 6.7. Widget: Submit Lead
app.post('/api/bots/:id/leads', async (req, res) => {
  try {
    const { id } = req.params;
    const { email } = req.body;
    
    const bot = await prisma.bot.findUnique({ where: { id } });
    if (!bot) return res.status(404).json({ error: 'Bot not found' });

    const lead = await prisma.lead.create({
      data: {
        bot_id: id,
        email
      }
    });

    res.json(lead);
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 6.8 Widget: Get Bot Config (Public)
app.get('/api/widget/bots/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const bot = await prisma.bot.findUnique({ 
      where: { id },
      select: { name: true, theme_color: true, welcome_message: true, lead_capture: true }
    });
    if (!bot) return res.status(404).json({ error: 'Bot not found' });
    res.json(bot);
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 7. Bots: Delete
app.delete('/api/bots/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const bot = await prisma.bot.findUnique({ where: { id } });
    if (!bot) return res.status(404).json({ error: 'Bot not found' });

    // Verify ownership
    const membership = await prisma.workspaceMember.findUnique({
      where: { workspace_id_user_id: { workspace_id: bot.workspace_id, user_id: req.user.id } }
    });
    if (!membership) return res.status(403).json({ error: 'Access denied' });

    await prisma.bot.delete({ where: { id } });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

const multer = require('multer');
const pdf = require('pdf-parse');
const { chunkText, generateEmbeddings, cosineSimilarity, genAI } = require('./utils/rag');

const upload = multer({ dest: process.env.VERCEL ? '/tmp/uploads/' : 'uploads/' });

// 8. Sources: Upload & Ingest
app.post('/api/bots/:id/sources', authenticateToken, upload.single('file'), async (req, res) => {
  try {
    const { id: bot_id } = req.params;
    const file = req.file;
    if (!file) return res.status(400).json({ error: 'No file uploaded' });

    // Ensure bot ownership
    const bot = await prisma.bot.findUnique({ where: { id: bot_id } });
    if (!bot) return res.status(404).json({ error: 'Bot not found' });
    const membership = await prisma.workspaceMember.findUnique({
      where: { workspace_id_user_id: { workspace_id: bot.workspace_id, user_id: req.user.id } }
    });
    if (!membership) return res.status(403).json({ error: 'Access denied' });

    // Read PDF
    const fs = require('fs');
    const dataBuffer = fs.readFileSync(file.path);
    const data = await pdf(dataBuffer);
    const text = data.text;

    // Create Source record
    const source = await prisma.source.create({
      data: {
        bot_id,
        filename_or_url: file.originalname,
        raw_text: text,
        type: 'pdf',
        status: 'processing'
      }
    });

    // Chunk & Embed
    const chunks = chunkText(text, 500, 50);
    const embeddings = await generateEmbeddings(chunks);

    // Save Chunks to SQLite
    for (let i = 0; i < chunks.length; i++) {
      await prisma.chunk.create({
        data: {
          source_id: source.id,
          content: chunks[i],
          embedding: JSON.stringify(embeddings[i]),
          token_count: chunks[i].length // Rough estimate
        }
      });
    }

    // Update Status
    await prisma.source.update({
      where: { id: source.id },
      data: { status: 'ready' }
    });

    // Cleanup file
    fs.unlinkSync(file.path);

    res.json(source);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error during ingestion' });
  }
});

// 9. Chat: Talk to Bot (RAG)
app.post('/api/bots/:id/chat', async (req, res) => {
  try {
    const { id: bot_id } = req.params;
    const { message, session_id } = req.body;

    const bot = await prisma.bot.findUnique({ where: { id: bot_id } });
    if (!bot) return res.status(404).json({ error: 'Bot not found' });

    let currentSessionId = session_id;
    let session;
    if (!currentSessionId) {
      session = await prisma.chatSession.create({
        data: { bot_id }
      });
      currentSessionId = session.id;
    } else {
      session = await prisma.chatSession.findUnique({ where: { id: currentSessionId } });
    }

    if (!session) return res.status(404).json({ error: 'Session not found' });

    // Save user message immediately
    await prisma.message.create({
      data: { session_id: currentSessionId, sender: 'user', content: message }
    });

    // Check if session needs human (simple keyword check)
    if (message.toLowerCase().includes('talk to human') || message.toLowerCase().includes('agent')) {
      await prisma.chatSession.update({
        where: { id: currentSessionId },
        data: { status: 'human' }
      });
      
      const reply = "I've escalated this to a human agent. They will reply to you shortly.";
      await prisma.message.create({
        data: { session_id: currentSessionId, sender: 'bot', content: reply }
      });
      
      return res.json({ reply, session_id: currentSessionId, status: 'human' });
    }

    // If human is handling it, bot shouldn't reply automatically
    if (session.status === 'human') {
      return res.json({ reply: '...', session_id: currentSessionId, status: 'human' });
    }

    // 1. Embed user message
    const [messageEmbedding] = await generateEmbeddings([message]);

    // 2. Fetch all chunks
    const sources = await prisma.source.findMany({
      where: { bot_id, status: 'ready' },
      include: { chunks: true }
    });
    
    let allChunks = [];
    sources.forEach(s => {
      s.chunks.forEach(c => {
        allChunks.push({ id: c.id, content: c.content, embedding: JSON.parse(c.embedding) });
      });
    });

    // 3. Compute similarities
    const scoredChunks = allChunks.map(c => ({
      ...c,
      score: cosineSimilarity(messageEmbedding, c.embedding)
    }));

    // 4. Get Top 4 chunks
    scoredChunks.sort((a, b) => b.score - a.score);
    const topChunks = scoredChunks.slice(0, 4);
    const contextText = topChunks.map(c => c.content).join('\n\n---\n\n');

    // 5. Generate Response
    const prompt = `
      You are an AI assistant. Follow these instructions: ${bot.instructions}
      Answer the user's question based ONLY on the following context. If you don't know the answer based on the context, say so.
      Context:
      ${contextText}
      
      User's Question: ${message}
    `;

    const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });
    const response = await model.generateContent(prompt);
    const reply = response.response.text();

    // Save Bot Reply
    await prisma.message.create({
      data: {
        session_id: currentSessionId,
        sender: 'bot',
        content: reply,
        cited_chunk_ids: JSON.stringify(topChunks.map(c => c.id))
      }
    });

    res.json({ reply, session_id: currentSessionId, sources: topChunks.map(c => c.id) });

  } catch (err) {
    console.error(err);
    if (err.status === 429) {
      return res.status(429).json({ error: 'Google AI is currently receiving too many requests. Please wait 15 seconds and try again.' });
    }
    res.status(500).json({ error: 'Internal server error during chat' });
  }
});

// 11. Inbox: Get Sessions
app.get('/api/bots/:id/sessions', authenticateToken, async (req, res) => {
  try {
    const { id: bot_id } = req.params;
    const sessions = await prisma.chatSession.findMany({
      where: { bot_id },
      include: {
        messages: {
          orderBy: { created_at: 'asc' }
        }
      },
      orderBy: { created_at: 'desc' }
    });
    res.json(sessions);
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 12. Inbox: Reply to Session (Human)
app.post('/api/sessions/:session_id/reply', authenticateToken, async (req, res) => {
  try {
    const { session_id } = req.params;
    const { content } = req.body;
    
    // Ensure session is marked as human
    await prisma.chatSession.update({
      where: { id: session_id },
      data: { status: 'human' }
    });

    const message = await prisma.message.create({
      data: {
        session_id,
        sender: 'human',
        content
      }
    });

    res.json(message);
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 13. Chat: Poll Messages (for Widget)
app.get('/api/sessions/:session_id/messages', async (req, res) => {
  try {
    const { session_id } = req.params;
    const messages = await prisma.message.findMany({
      where: { session_id },
      orderBy: { created_at: 'asc' }
    });
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 10. Sources: List
app.get('/api/bots/:id/sources', authenticateToken, async (req, res) => {
  try {
    const { id: bot_id } = req.params;
    const sources = await prisma.source.findMany({
      where: { bot_id },
      select: { id: true, filename_or_url: true, status: true, created_at: true, type: true }
    });
    res.json(sources);
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 14. Metrics: Dashboard Stats
app.get('/api/metrics', authenticateToken, async (req, res) => {
  try {
    const memberships = await prisma.workspaceMember.findMany({
      where: { user_id: req.user.id }
    });
    const workspaceIds = memberships.map(m => m.workspace_id);

    const bots = await prisma.bot.findMany({
      where: { workspace_id: { in: workspaceIds } },
      select: { id: true }
    });
    const botIds = bots.map(b => b.id);

    const totalBots = botIds.length;
    const totalSessions = await prisma.chatSession.count({
      where: { bot_id: { in: botIds } }
    });
    const humanHandoffs = await prisma.chatSession.count({
      where: { bot_id: { in: botIds }, status: 'human' }
    });

    res.json({ totalBots, totalSessions, humanHandoffs });
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
