# SupportGenie - Project Documentation

## 1. Project Overview
**SupportGenie** is a premium, AI-powered Customer Support SaaS (Software as a Service) platform. It allows business owners to create, customize, and embed intelligent chatbots on their own websites. Instead of relying on rigid, pre-programmed rules, SupportGenie bots use advanced RAG (Retrieval-Augmented Generation) combined with Google's Gemini AI to answer customer questions using the business's own data (like PDF documents). 

When the AI cannot solve a customer's issue, the system seamlessly escalates the conversation to a real human agent through a live Inbox.

## 2. Core Functionalities

### 🤖 AI Bot Creation & Management
- **Multi-Bot Support**: Users can create multiple distinct chatbots for different websites or use cases.
- **Custom System Instructions**: Business owners can define exactly how the bot should behave, its tone, and its persona.
- **Aesthetic Customization**: Bots can be styled with custom theme colors to match a business's brand identity.

### 📚 Knowledge Base Ingestion (RAG)
- **PDF Uploading**: Owners can upload PDF documents (e.g., product manuals, FAQs, company policies).
- **Automated Embedding**: The backend automatically extracts text from the PDFs, splits it into semantic chunks, and generates vector embeddings using Google's `text-embedding-004` model.
- **Smart Retrieval**: When a customer asks a question, the bot performs a cosine-similarity search against the database, fetches the most relevant document chunks, and feeds them to the Gemini AI to generate a highly accurate, context-aware answer.

### 💼 Real-World SaaS Features
- **Lead Capture System**: Bots can be configured to require an email address before starting a chat. These emails are captured as "Leads" and displayed in the dashboard, allowing businesses to follow up with potential customers.
- **Analytics Dashboard**: A real-time metrics dashboard featuring dynamic graphs (via Recharts) that displays the total number of bots, active conversations, and human handoffs.
- **Premium UI/UX**: The platform utilizes a state-of-the-art "Glassmorphism" design system, powered by Tailwind CSS v4 and Framer Motion, providing smooth animations, frosted-glass panels, and a system-wide Dark/Light mode toggle.

### 👨‍💻 Human Handoff (Live Inbox)
- **Automatic Escalation**: If a user types phrases like "talk to human" or "agent", the bot instantly stops replying automatically.
- **Agent Inbox**: Business owners have access to an Inbox where they can view escalated sessions and reply directly to the customer in real-time.

### 🌐 Embeddable Widget
- **Easy Integration**: Owners are provided with a simple `<script>` tag to paste into any HTML website (like Shopify or WordPress).
- **Floating Chat Bubble**: The script injects a beautifully animated, floating chat widget that connects directly to the SupportGenie backend via API polling.

---

## 3. Technology Stack

### Frontend (Client)
- **Framework**: React.js (via Vite)
- **Routing**: React Router DOM
- **Styling**: Tailwind CSS v4 (with custom `@theme` variables for Glassmorphism)
- **Animations**: Framer Motion
- **Icons & Charts**: Lucide React (Icons), Recharts (Analytics Graphs)
- **State Management**: Zustand (Authentication and Global State)

### Backend (Server)
- **Runtime**: Node.js with Express.js
- **Database**: SQLite (Development)
- **ORM**: Prisma (Database Schema and Migrations)
- **Authentication**: JWT (JSON Web Tokens) & Bcrypt (Password Hashing)
- **AI & ML SDKs**: `@google/generative-ai` (Gemini API for text generation and embeddings)
- **File Processing**: `multer` (File uploads), `pdf-parse` (PDF text extraction)

---

## 4. How the Application Was Created

1. **Phase 1: Foundation & Authentication**
   - The project was bootstrapped using Vite (React) for the frontend and Express for the backend.
   - Prisma was set up with SQLite to create the initial `User`, `Workspace`, and `Bot` schemas.
   - JWT-based authentication was implemented for secure login and registration.

2. **Phase 2: RAG Pipeline & AI Integration**
   - The `rag.js` utility was built to handle AI operations.
   - `pdf-parse` was integrated to extract text from uploaded documents.
   - Google's Gemini SDK was implemented to generate embeddings (converting text to mathematical vectors) and save them to the Prisma database alongside the original text chunks.

3. **Phase 3: The Chat Interface**
   - An embeddable Vanilla JS widget (`widget.js`) was written and hosted on the Express server's public folder.
   - A chat endpoint was created that takes user input, embeds it, compares it against the database (Cosine Similarity), and generates an AI response.

4. **Phase 4: Human Escalation**
   - `ChatSession` and `Message` tables were added to persist chat histories.
   - The backend was updated to flag a session as `status: 'human'` when specific keywords were detected.
   - An `InboxPage` was built on the frontend to allow admins to reply to human-flagged sessions.

5. **Phase 5 & 6: Premium UI Overhaul & Leads**
   - The standard UI was completely ripped out and replaced with a luxury "Glassmorphism" aesthetic using semi-transparent backgrounds and `backdrop-blur`.
   - `Framer Motion` was added to introduce fluid micro-interactions and staggered loading animations.
   - The `Lead` and `QuickPrompt` features were added to solve real-world marketing needs, allowing businesses to collect emails seamlessly.
