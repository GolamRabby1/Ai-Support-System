# 🤖 AI Customer Support System

A production-ready, full-stack AI-powered customer support platform featuring a smart chatbot, admin dashboard, ticket management, and FAQ knowledge base.

---

## ✨ Features

| Feature | Description |
|---|---|
| 💬 AI Chatbot | GPT-powered responses with FAQ knowledge base context |
| 🎫 Auto Ticketing | Creates support tickets automatically when AI can't answer |
| 📊 Admin Dashboard | Analytics, charts, ticket management, chat viewer |
| 📚 FAQ Manager | Full CRUD for the AI's knowledge base |
| 🔐 JWT Auth | Role-based auth (user/admin) with refresh tokens |
| ⚡ Real-time | Socket.io for live updates |
| 📈 Analytics | User stats, conversation trends, ticket analytics |
| 🧪 Tests | Jest unit tests with 80%+ coverage |

---

## 🏗️ Architecture

```
ai-support-system/
├── backend/                    # Node.js + Express API
│   └── src/
│       ├── config/             # DB connection
│       ├── controllers/        # Request handlers (MVC)
│       ├── middleware/         # Auth, error handling, validation
│       ├── models/             # Mongoose schemas
│       ├── routes/             # Express routers
│       ├── services/           # Business logic
│       ├── scripts/            # Seed script
│       ├── tests/              # Jest unit tests
│       └── utils/              # Logger, API response helpers
│
└── frontend/                   # Next.js 14 App Router
    └── src/
        ├── app/                # Pages (App Router)
        │   ├── auth/           # Login, Register
        │   ├── chat/           # User chatbot UI
        │   ├── tickets/        # User ticket list
        │   └── admin/          # Admin pages
        │       ├── dashboard/
        │       ├── tickets/
        │       ├── chats/
        │       └── faqs/
        ├── lib/                # API client, Auth store (Zustand)
        ├── services/           # API service functions
        └── types/              # TypeScript interfaces
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- OpenAI API key

### 1. Clone & Install

```bash
git clone <repo-url>
cd ai-support-system

# Install backend dependencies
cd backend && npm install

# Install frontend dependencies
cd ../frontend && npm install
```

### 2. Configure Environment Variables

**Backend** — copy `.env.example` to `.env`:
```bash
cd backend
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/ai_support
JWT_SECRET=your_super_secret_key_min_32_chars
JWT_EXPIRES_IN=7d
JWT_REFRESH_SECRET=your_refresh_secret_key
JWT_REFRESH_EXPIRES_IN=30d
OPENAI_API_KEY=sk-your-openai-key
OPENAI_MODEL=gpt-3.5-turbo
FRONTEND_URL=http://localhost:3000
```

**Frontend** — copy `.env.local.example` to `.env.local`:
```bash
cd frontend
cp .env.local.example .env.local
```

`.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
```

### 3. Seed the Database

```bash
cd backend
npx ts-node src/scripts/seed.ts
```

This creates:
- **Admin**: `admin@example.com` / `admin123`
- **User**: `user@example.com` / `user123`
- 8 sample FAQs across categories

### 4. Start Development Servers

```bash
# Terminal 1 — Backend
cd backend && npm run dev
# → API running on http://localhost:5000

# Terminal 2 — Frontend
cd frontend && npm run dev
# → UI running on http://localhost:3000
```

---

## 🧪 Running Tests

```bash
cd backend
npm test                    # Run all tests
npm test -- --coverage      # With coverage report
npm test -- --watch         # Watch mode
```

### Test Coverage Targets

| Module | Coverage |
|---|---|
| AuthService | 90%+ |
| ChatService | 85%+ |
| TicketService | 88%+ |
| FAQService | 85%+ |

---

## 📡 API Reference

### Auth
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | — | Register new user |
| POST | `/api/auth/login` | — | Login |
| POST | `/api/auth/refresh` | — | Refresh access token |
| GET | `/api/auth/me` | ✅ | Get current user |
| GET | `/api/auth/users` | Admin | List all users |

### Chat
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/chat/message` | ✅ | Send message, get AI response |
| GET | `/api/chat/conversations` | ✅ | Get user's conversations |
| GET | `/api/chat/conversations/all` | Admin | Get all conversations |
| GET | `/api/chat/conversations/:sessionId` | ✅ | Get specific conversation |
| GET | `/api/chat/conversations/:sessionId/summary` | ✅ | AI-generated summary |
| DELETE | `/api/chat/conversations/:sessionId` | ✅ | Delete conversation |

### Tickets
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/tickets` | ✅ | Create ticket |
| GET | `/api/tickets/my` | ✅ | Get own tickets |
| GET | `/api/tickets` | Admin | Get all tickets (filterable) |
| GET | `/api/tickets/analytics` | Admin | Ticket statistics |
| GET | `/api/tickets/:id` | ✅ | Get single ticket |
| PATCH | `/api/tickets/:id` | Admin | Update status/priority/notes |

### FAQs
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/faqs` | — | List FAQs (search/filter) |
| GET | `/api/faqs/categories` | — | Get all categories |
| GET | `/api/faqs/:id` | — | Get single FAQ |
| POST | `/api/faqs` | Admin | Create FAQ |
| PATCH | `/api/faqs/:id` | Admin | Update FAQ |
| DELETE | `/api/faqs/:id` | Admin | Delete FAQ |
| POST | `/api/faqs/:id/helpful` | — | Mark helpful |

### Analytics
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/analytics/dashboard` | Admin | Full dashboard data |

---

## 🤖 AI Logic

The AI service uses a structured prompt engineering approach:

1. **Knowledge Base**: All active FAQs are injected into the system prompt
2. **Confidence Scoring**: Each response includes a 0–1 confidence score
3. **Fallback Detection**: AI returns structured JSON indicating if it knows the answer
4. **Auto-Ticketing**: If `shouldCreateTicket: true`, a ticket is auto-created
5. **Context Window**: Last 10 messages are included for conversation context
6. **Summarization**: On-demand AI summary of any conversation

### Prompt Structure
```
System: [Role definition] + [FAQ Knowledge Base] + [Rules]
History: [Last 10 messages]
User: [Current message]
```

---

## 🎨 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router), TypeScript, Tailwind CSS |
| State Management | Zustand |
| Charts | Recharts |
| Backend | Node.js, Express.js, TypeScript |
| Database | MongoDB + Mongoose |
| AI | OpenAI GPT-3.5/4 |
| Auth | JWT (access + refresh tokens) |
| Real-time | Socket.io |
| Testing | Jest + ts-jest |
| Logging | Winston |
| Validation | express-validator |

---

## 🔒 Security Features

- JWT access tokens (7 day expiry) + refresh tokens (30 day)
- Password hashing with bcrypt (salt rounds: 12)
- Rate limiting: 100 req/15min per IP
- Input validation on all endpoints
- CORS restricted to frontend URL
- Role-based access control
- Sensitive fields excluded from API responses

---

## 📁 Database Schema

### User
```
name, email, password (hashed), role (user|admin), isActive, lastLogin
```

### Conversation
```
userId, sessionId (unique), title, messages[], totalMessages, summary, ticketId
```

### Message (embedded)
```
role (user|assistant|system), content, timestamp, confidenceScore
```

### Ticket
```
ticketNumber (TKT-XXXXX), userId, subject, message, status, priority, notes[], assignedTo
```

### FAQ
```
question, answer, category, keywords[], isActive, viewCount, helpfulCount, createdBy
```

---

## 🚢 Production Deployment

### Backend (e.g., Railway, Render, DigitalOcean)
```bash
npm run build
npm start
```

### Frontend (e.g., Vercel)
```bash
# Set environment variables in Vercel dashboard
npm run build
```

### MongoDB Atlas
Replace `MONGODB_URI` with your Atlas connection string.

---

## 🗺️ Roadmap

- [ ] Email notifications for ticket updates
- [ ] Multi-language support
- [ ] Voice input for chatbot
- [ ] Webhook integrations (Slack, Discord)
- [ ] Advanced AI confidence tuning
- [ ] Mobile app (React Native)
