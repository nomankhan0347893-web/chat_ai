# SupportGenie (chat_ai)

AI-powered customer support SaaS platform with RAG-based PDF knowledge ingestion, lead capture, human handoff inbox, and an embeddable chat widget.

Live Demo: https://chatai-orcin-rho.vercel.app

## Features
- Multi-bot management with custom system instructions and theme colors
- PDF knowledge base upload with automated chunking and Gemini vector embeddings
- Lead capture before chat and real-time analytics dashboard
- Automatic human handoff escalation with an agent inbox
- Embeddable floating chat widget via script tag

## Tech Stack
- Frontend: React, Vite, Tailwind CSS v4, Framer Motion, Zustand, Recharts
- Backend: Node.js, Express, Prisma, SQLite, JWT, Bcrypt, Multer, pdf-parse
- AI: Google Gemini API

## Local Setup
1. Install dependencies:
   cd server && npm install
   cd ../client && npm install
2. Configure environment variables in server/.env:
   DATABASE_URL, JWT_SECRET, GEMINI_API_KEY
3. Initialize the database and start the backend:
   cd server && npx prisma db push && npm run dev
4. Start the frontend:
   cd client && npm run dev

## License
See LICENSE for details.
