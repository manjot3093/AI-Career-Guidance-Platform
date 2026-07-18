# Wayfind — AI Career Guidance Platform

An AI-powered career recommendation and counseling platform for students. Students
build a profile of their skills, academic background, and interests; a scoring engine
matches them against a career catalog; and an AI counselor explains the match and
answers follow-up questions in a persistent chat.

**Stack:** Next.js 14 (App Router) · Node.js / Express · MongoDB (Mongoose) · Tailwind CSS · Anthropic/OpenAI APIs

---

## Project overview

- Built an intelligent career recommendation engine leveraging AI to analyze student
  profiles and suggest personalized career paths based on skills and academic background.
- Integrated a conversational AI chatbot providing real-time career counseling with
  persistent session management and comprehensive user data storage.
- Implemented a secure authentication layer using JWT tokens and designed normalized
  MongoDB schemas supporting rapid data retrieval and multi-user scalability.

---

## System design

### 1. High-level architecture

```
                    ┌────────────────────┐
                    │   Next.js Client    │  (React, Tailwind, JWT in localStorage)
                    │  /app  /components  │
                    └─────────┬──────────┘
                              │ HTTPS (JSON, Bearer token)
                              ▼
                    ┌────────────────────┐
                    │   Express API      │
                    │  helmet, cors,     │
                    │  rate limiting     │
                    └─────────┬──────────┘
              ┌───────────────┼────────────────┐
              ▼               ▼                ▼
     ┌────────────────┐ ┌──────────────┐ ┌──────────────────┐
     │  Auth / JWT     │ │ Recommendation│ │   AI Service      │
     │  middleware     │ │ Engine        │ │ (Anthropic/OpenAI)│
     │  (stateless)    │ │ (deterministic│ │  narration only   │
     └────────┬────────┘ │  scoring)     │ └─────────┬─────────┘
              │           └──────┬───────┘           │
              ▼                  ▼                    ▼
         ┌─────────────────────────────────────────────────┐
         │                MongoDB (Mongoose)                │
         │  users · profiles · careerPaths · chatSessions   │
         └───────────────────────────────────────────────────┘
```

### 2. Why the recommendation engine is split from the AI call

The scoring that decides *which* careers match a student is **deterministic code**,
not an LLM prompt (`services/recommendationEngine.js`). The AI API is only used
afterward, to **narrate** a result that was already computed (`services/aiService.js`).

This separation is deliberate:

| Concern | Deterministic engine | LLM narration |
|---|---|---|
| Correctness of *which* careers match | Source of truth | Never — narrates only |
| Latency / cost | Near-zero, no external call | ~1 API round trip |
| Testability | Pure functions, unit-testable | Non-deterministic, hard to assert on |
| Failure mode | Never fails | If it times out, the ranking is still returned (see `careerController.js`) |

This avoids the classic failure mode of "AI-native" apps where the model quietly
hallucinates a recommendation that doesn't match the user's actual data.

### 3. Data model

- **User** — auth only (email, hashed password, role). Password field is `select: false`
  so it's never accidentally returned by a generic `.find()`.
- **Profile** — 1:1 with User, but a *separate document*. Rationale: profile fields
  (skills, interests) change far more often than auth fields, so splitting them avoids
  rewriting/invalidating auth data on every profile edit, and lets each document be
  indexed and scaled independently.
- **CareerPath** — the catalog the engine scores against. Indexed on `industry` and
  `requiredSkills` so recommendation queries pre-filter with an index instead of
  scanning the whole collection.
- **ChatSession** — messages are **embedded** in the session document rather than a
  separate `messages` collection. One query loads a full conversation with no join.
  Trade-off: MongoDB's 16MB document cap means very long sessions need to be rolled
  over eventually — mitigated with a `MAX_MESSAGES_PER_SESSION` cap that closes a
  session and prompts a new one.

### 4. Authentication & security

- Stateless JWTs (`jsonwebtoken`) — no server-side session store, so the API scales
  horizontally behind a load balancer without sticky sessions.
- Passwords hashed with `bcrypt` (cost factor 12) in a Mongoose `pre('save')` hook —
  hashing lives with the model, not scattered across controllers.
- `helmet` for standard security headers, `cors` locked to `CLIENT_URL`.
- Three-tier rate limiting (`middleware/rateLimiter.js`): a general API limiter, a
  stricter limiter on `/auth/*` (brute-force mitigation), and a separate limiter on
  AI endpoints (cost control, since every call there hits a paid external API).
- Centralized error handler normalizes Mongoose errors (duplicate key, validation,
  bad ObjectId) into a consistent `{ success: false, message }` shape.

### 5. Scalability considerations

- **Stateless API tier** → horizontally scalable (add more Node processes/containers
  behind a load balancer; no sticky sessions needed since auth is JWT-based).
- **Read-heavy CareerPath catalog** → indexed and served via `.lean()` queries to skip
  Mongoose document hydration overhead on read paths.
- **AI calls are the bottleneck** → isolated behind `aiService.js` with a request
  timeout (`AbortController`, 15s) and a hard cap on how much conversation history is
  sent per call (`MAX_HISTORY_MESSAGES`), bounding both latency and token cost as
  conversations grow.
- **Provider-agnostic AI layer** → swapping Anthropic ↔ OpenAI is a one-line env var
  change (`AI_PROVIDER`), with no controller changes, which also derisks vendor
  rate limits/outages.

### 6. Request flow: getting a recommendation

1. Client calls `GET /api/careers/recommendations` with a Bearer JWT.
2. `protect` middleware verifies the JWT and loads `req.user`.
3. `careerController.getRecommendations` loads the user's `Profile`.
4. `recommendationEngine.recommendCareers` pre-filters `CareerPath` by an indexed
   query, then scores each candidate (weighted: 60% required skills, 25% interest/industry
   overlap, 15% nice-to-have skills).
5. `aiService.explainRecommendations` sends the *already-ranked* list to the LLM to
   generate a short natural-language explanation grounded in the real scores.
6. Response returns both the ranked list and the explanation — if the AI call fails,
   the ranked list is still returned (graceful degradation).

---

## Project structure

```
career-guidance-platform/
├── server/
│   ├── src/
│   │   ├── config/db.js                  # MongoDB connection
│   │   ├── models/                       # User, Profile, CareerPath, ChatSession
│   │   ├── middleware/                   # auth (JWT), rate limiting, error handling
│   │   ├── controllers/                  # auth, profile, career, chat
│   │   ├── routes/                       # route wiring per resource
│   │   ├── services/
│   │   │   ├── recommendationEngine.js   # deterministic scoring
│   │   │   └── aiService.js              # Anthropic/OpenAI wrapper
│   │   ├── utils/                        # generateToken, seedCareerPaths
│   │   ├── app.js                        # Express app (middleware + routes)
│   │   └── server.js                     # entry point, graceful shutdown
│   ├── .env.example
│   └── package.json
└── client/
    ├── app/
    │   ├── page.tsx                      # landing page
    │   ├── login/page.tsx
    │   ├── register/page.tsx
    │   ├── dashboard/page.tsx            # profile + recommendations
    │   └── chat/page.tsx                 # counselor chat with session sidebar
    ├── components/                       # Navbar, ProfileForm, CareerCard, ChatWindow
    ├── lib/                              # api.ts (axios+JWT), auth.ts
    └── package.json
```

---

## API reference

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Create account, returns JWT |
| POST | `/api/auth/login` | Public | Authenticate, returns JWT |
| GET | `/api/auth/me` | Private | Current user |
| GET | `/api/profile` | Private | Get own profile |
| PUT | `/api/profile` | Private | Create/update profile |
| GET | `/api/careers` | Private | Browse career catalog |
| GET | `/api/careers/recommendations` | Private | Scored + AI-explained matches |
| GET | `/api/chat/sessions` | Private | List chat sessions |
| GET | `/api/chat/sessions/:id` | Private | Get one session's full history |
| POST | `/api/chat/message` | Private | Send a message (creates session if needed) |

---

## Setup

### Backend

```bash
cd server
npm install
cp .env.example .env      # fill in MONGO_URI, JWT_SECRET, and an AI API key
npm run seed               # populates the CareerPath catalog
npm run dev
```

### Frontend

```bash
cd client
npm install
cp .env.local.example .env.local   # set NEXT_PUBLIC_API_URL if not localhost:5000
npm run dev
```

Visit `http://localhost:3000`.

---

## Notes on the AI integration

- Default provider is Anthropic Claude (`AI_PROVIDER=anthropic`); an OpenAI-compatible
  path is included and toggled with the same env var, so this isn't locked to one vendor.
- The AI is used in exactly two places: (1) narrating career recommendations that were
  already computed deterministically, and (2) the free-form counseling chat. It is never
  the mechanism that decides which careers a student is shown.
