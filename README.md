# 🏏 Krikbuzz Live

### Every ball. Every moment. Every fan.

**Krikbuzz Live** is a real-time cricket match centre built to bring the excitement of a live cricket match into one interactive experience.

When a match is happening, fans don't just want to check the score. They want to follow every delivery, discuss important moments, predict the next over, compete with other fans and get insights about the game.

I built Krikbuzz Live around that idea: bringing live scores, ball-by-ball commentary, predictions, leaderboards, fan chat and AI-powered match assistance together in a single mobile-first application.

The project was developed as part of a hackathon challenge focused on real-time systems, persistent match data, WebSocket communication and practical AI integration.

---

## ✨ Features

### 🏏 Live Match Centre
- Live scoreboard with runs, wickets, overs and run rate.
- Ball-by-ball match updates.
- Match-specific live event streaming.
- Detailed scorecard with batting and bowling information.
- Persistent delivery history.

### ⚡ Real-time Communication
- WebSocket-based live match updates using the `ws` library.
- Match-specific client connections.
- Sequence-number-based delivery tracking.
- Reconnection support with missed-ball replay.
- Buffering of new deliveries while historical data is loading.

### 🎯 Match Predictions
- Predict the runs scored in the upcoming over.
- Three prediction buckets: `0-5`, `6-10` and `11+`.
- Predictions lock once the over starts.
- One prediction per fan per over.
- Points-based prediction system.
- Live leaderboard.

**Scoring system**

| Prediction result | Points |
|---|---:|
| Correct bucket | 10 |
| Adjacent bucket | 3 |
| Incorrect bucket | 0 |

### 💬 Fan Chat
- Match-specific chat.
- Real-time message broadcasting.
- Persistent chat history.
- Rate limiting: 5 messages per 10 seconds.
- Groq-powered AI moderation integration.

### 🤖 Ask the Match
Fans can ask questions about the ongoing match, such as:

- Who is the top scorer?
- What is the current score?
- How many wickets have fallen?
- What is the current run rate?

The backend uses match information to support AI-generated answers. AI availability depends on the configured Groq API and its usage limits.

### 🧠 AI Commentary
- Groq integration for generating match commentary.
- Commentary events are broadcast separately from ball events.
- The live delivery broadcast does not need to wait for commentary generation.

### 🔐 Authentication and Roles
- User registration and login.
- JWT-based authentication.
- Protected backend endpoints.
- Separate fan and admin roles.
- Admin-only match creation and simulation operations.

### 🔄 Always-Live Demo Match
- Automatically initialized demo match with ID `demo`.
- Ball simulation on the backend.
- Automatic score reset after match completion.
- Admin support for creating and simulating matches.

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React.js |
| Build tool | Vite |
| Backend | Node.js |
| API framework | Express.js |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Real-time communication | WebSockets (`ws`) |
| Authentication | JWT |
| AI integration | Groq API |
| HTTP client | Axios |
| Icons | Lucide React |
| Development | Git, GitHub, VS Code, Postman |

---

## 🏗️ System Architecture

Krikbuzz Live uses a client-server architecture.

The frontend communicates with the backend through REST APIs for operations such as authentication, retrieving match information, submitting predictions and sending chat messages.

WebSockets handle real-time match events, allowing connected clients to receive deliveries, commentary and chat updates.

MongoDB provides persistent storage for application data.

```text
                   ┌──────────────────────────┐
                   │       React Client       │
                   │                          │
                   │   Home / Match Listing   │
                   │   User Dashboard         │
                   │   Admin Panel            │
                   │   Live Scoreboard         │
                   │   Ball-by-Ball Feed       │
                   │   Predictions             │
                   │   Leaderboard             │
                   │   Fan Chat                │
                   │   Ask the Match           │
                   └────────────┬─────────────┘
                                │
                         REST API / WebSocket
                                │
                   ┌────────────▼─────────────┐
                   │      Express Server      │
                   │                          │
                   │   Authentication         │
                   │   Match Management       │
                   │   Scorecard              │
                   │   Predictions            │
                   │   Chat & Moderation      │
                   │   Ask the Match          │
                   └───────┬─────────┬────────┘
                           │         │
                   ┌───────▼────┐ ┌──▼────────────┐
                   │ MongoDB    │ │   Groq API    │
                   │            │ │               │
                   │ Users      │ │ AI Commentary │
                   │ Matches    │ │ Match Q&A     │
                   │ Balls      │ │ Moderation    │
                   │ Predictions│ └───────────────┘
                   │ Chat       │
                   └────────────┘
```

### Main backend components

| Component | Responsibility |
|---|---|
| Controllers | Handle API requests and responses |
| Routes | Define API endpoints |
| Models | Define MongoDB data structures |
| Middleware | Authentication, roles and rate limiting |
| Services | Match initialization, simulation and prediction logic |
| Socket layer | Manage WebSocket connections and event broadcasting |

---

## ⚡ How Real-Time Match Updates Work

One of the central engineering challenges in this project is keeping the live match experience synchronized.

A normal HTTP request can retrieve the current score, but it cannot continuously deliver new match events without repeated requests.

For that reason, I implemented a WebSocket layer using the `ws` package.

### 1. Ball generation

The backend simulator generates deliveries and updates the match state.

Each delivery is saved in MongoDB with a sequence number.

### 2. Persistent storage

Every delivery is stored before it is broadcast to connected clients.

This means the database can be used to recover historical deliveries when a fan reconnects.

### 3. WebSocket broadcasting

The WebSocket server maintains a collection of connected clients grouped by match ID.

When a new delivery is generated, the backend broadcasts it to the clients watching that match.

### 4. Reconnection and missed-ball recovery

A disconnected fan should not have to start following the match from the latest delivery.

Krikbuzz uses sequence numbers to identify which deliveries a client has already received.

The WebSocket endpoint is:

```text
/ws?matchId=<id>&since=<seq>
```

For example:

```text
/ws?matchId=demo&since=42
```

This means the client has already received delivery 42.

When it reconnects:

1. The backend validates the match ID and sequence number.
2. The client is registered with a temporary `ready: false` state.
3. MongoDB retrieves deliveries from the current match cycle with a sequence number greater than 42.
4. The historical deliveries are sorted by sequence number.
5. These missed deliveries are sent to the reconnecting client.
6. Deliveries generated while history is loading are temporarily stored in a pending queue.
7. The buffered deliveries are sorted and sent after the historical deliveries.
8. The client transitions to its ready state and receives subsequent live events.

This approach helps prevent deliveries generated during reconnection from being lost.

### 5. Other real-time events

The WebSocket layer also supports:

| Event | Description |
|---|---|
| `ball` | New delivery information |
| `commentary` | AI-generated commentary |
| `chat` | New fan chat message |

The current connection registry is maintained in application memory using a JavaScript `Map`, with connected clients grouped by match ID.

---

## 🗄️ Match Data Model

MongoDB stores individual deliveries rather than relying only on a changing scoreboard.

The Ball model includes:

| Field | Description |
|---|---|
| `matchId` | Associated match |
| `cycleId` | Match simulation cycle |
| `seq` | Increasing delivery sequence number |
| `innings` | Innings number |
| `over` | Over number |
| `ball` | Ball position |
| `batterName` | Batter's name |
| `bowlerName` | Bowler's name |
| `runs` | Runs scored from the delivery |
| `extras` | Extra runs |
| `extraType` | Wide, no-ball, bye, leg-bye or none |
| `totalRuns` | Total runs from the delivery |
| `legal` | Whether the delivery counts as a legal ball |
| `wicket` | Whether a wicket was taken |
| `dismissalType` | Dismissal information |
| `commentary` | Commentary associated with the delivery |

Timestamps are also maintained for delivery records.

### Database indexing

The Ball model defines indexes for:

- Unique match and sequence-number combinations.
- Match, innings and over lookups.

These indexes help retrieve deliveries and organize match history.

The `cycleId` field distinguishes different runs of the demo match, allowing the application to separate current match activity from earlier simulation cycles.

---

## 🎯 Prediction Engine

Predictions add an interactive layer to the live match.

Before an over begins, fans select one of three possible run ranges for the upcoming over.

```text
0-5 runs
6-10 runs
11+ runs
```

### Prediction lifecycle

1. A fan selects a prediction.
2. The frontend sends the innings, over and selected bucket to the backend.
3. The backend validates the match state and prediction.
4. Predictions are rejected if the target over has already started.
5. The prediction is stored in MongoDB.
6. Once the over is completed, the prediction can be evaluated.
7. Points contribute to the leaderboard.

The backend handles validation so that prediction rules are not dependent only on frontend restrictions.

---

## 💬 Fan Chat and Moderation

Fan chat is designed around individual matches.

Authenticated users can send messages, which are processed by the backend before being broadcast.

The chat system includes:

- Match-specific messages.
- MongoDB persistence.
- WebSocket-based message broadcasting.
- Rate limiting of 5 messages per 10 seconds.
- Groq-based moderation integration.

This keeps chat functionality connected to the live match while adding basic protection against spam and abusive content.

---

## 🤖 AI Integration

I integrated Groq to bring AI-assisted functionality into the match experience.

### AI commentary

The application generates commentary using match delivery information.

Commentary is distributed as a separate WebSocket event, so the live ball update and commentary update are handled independently.

### Ask the Match

The Ask the Match feature allows fans to ask questions about the ongoing game.

The backend uses match information to provide context for the AI response.

The feature is designed to answer questions about available match information rather than treating the model as the source of cricket statistics.

### Chat moderation

Groq is also integrated into the chat moderation workflow to help evaluate user messages.

### API availability

AI requests depend on the availability and usage limits of the configured Groq API. When the API reaches its usage limit, AI-powered features may become temporarily unavailable.

The rest of the match application is designed to operate independently of an AI response.

---

## 🔐 Authentication and Access Control

Krikbuzz uses JWT-based authentication.

Users can:

- Create an account.
- Log in.
- Access protected functionality using bearer tokens.

Two application roles are supported:

| Role | Permissions |
|---|---|
| Fan | View matches, submit predictions, use chat and Ask the Match |
| Admin | Administrative match operations and simulation |

The backend uses authentication and role middleware to protect restricted operations.

For example, match creation and simulation endpoints require admin access.

---

## 📡 API Reference

The backend exposes REST endpoints under `/api`.

### Health

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check backend health |

Response:

```json
{
  "status": "ok"
}
```

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/signup` | Register a new user |
| POST | `/api/auth/login` | Log in |

### Matches

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/matches` | Public | Retrieve matches |
| GET | `/api/matches/:id/balls` | Public | Retrieve ball history |
| GET | `/api/matches/:id/scorecard` | Public | Retrieve scorecard |
| POST | `/api/matches` | Admin | Create a match |
| POST | `/api/matches/:id/simulate` | Admin | Start match simulation |
| POST | `/api/matches/:id/ask` | Authenticated | Ask a question about a match |

### Predictions

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/matches/:id/predictions` | Authenticated | Submit a prediction |
| GET | `/api/matches/:id/leaderboard` | Public | Retrieve the leaderboard |

### Fan Chat

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/matches/:id/chat` | Authenticated | Send a chat message |
| GET | `/api/matches/:id/chatHistory` | Public | Retrieve chat history |

The backend also currently exposes prediction and chat route aliases under `/api/prediction` and `/api/chat`.

### WebSocket

```text
/ws?matchId=<id>&since=<seq>
```

WebSocket messages include a `type` field identifying the event, such as `ball`, `commentary` or `chat`.

---

## 🚀 Running Locally

### Prerequisites

- Node.js
- npm
- MongoDB Atlas account or a MongoDB instance
- Groq API key

### 1. Clone the repository

```bash
git clone https://github.com/samriddhi1422/Krickbuzz.git

cd Krickbuzz
```

### 2. Install backend dependencies

From the project root:

```bash
npm install
```

Create a `.env` file in the backend root:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GROQ_API_KEY=your_groq_api_key
```

### 3. Start the backend

```bash
npm run dev
```

The backend connects to MongoDB, initializes the demo match, attaches the WebSocket server and resumes simulators for matches marked as live.

### 4. Install frontend dependencies

Open another terminal:

```bash
cd frontend

npm install
```

Create `frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_WS_URL=ws://localhost:5000/ws
```

### 5. Start the frontend

```bash
npm run dev
```

Open the local URL printed by Vite, usually:

```text
http://localhost:5173
```

Make sure the backend and MongoDB connection are working before testing live match functionality.

**Security:** Never commit `.env` files, API keys, database credentials or JWT secrets to GitHub.

---

## ☁️ Deployment

The application is deployed using:

| Component | Hosting |
|---|---|
| Frontend | Render |
| Backend | Render |
| Database | MongoDB Atlas |

The frontend uses environment variables to communicate with the deployed backend.

Example production configuration:

```env
VITE_API_BASE_URL=https://your-backend-url/api
VITE_WS_URL=wss://your-backend-url/ws
```

The actual deployment URLs should be configured in the hosting dashboard rather than hardcoded into the source code.

---

## 🧪 Testing and Verification

The application has been developed and tested through local development, API testing and manual verification.

Postman has been used to test backend API functionality.

Important areas to verify include:

- User registration and login.
- Protected routes and admin-only operations.
- Match creation and simulation.
- Delivery persistence and sequence numbers.
- Scorecard updates.
- WebSocket connection and event broadcasting.
- Reconnection and missed-ball replay.
- Prediction validation and leaderboard.
- Chat message submission and rate limiting.
- AI integration and API availability.

Real-time performance under 50 simultaneous clients has not yet been established through a dedicated load test. The one-second delivery target remains an important benchmark for further testing.

---

## 📈 Scaling Considerations

A real-time application has different scaling challenges from a conventional CRUD application.

The current implementation uses an in-memory WebSocket client registry. This is suitable for the current single-backend-instance architecture, but it introduces limitations when multiple backend instances are introduced.

If Krikbuzz grows to support a much larger audience, these are the improvements I would prioritize.

| Potential bottleneck | Possible improvement |
|---|---|
| In-memory socket registry | Shared event distribution |
| Multiple backend instances | Redis Pub/Sub |
| High database read volume | Query optimization and caching |
| Large replay histories | Batched replay and pagination |
| AI API rate limits | Queues, caching and controlled request scheduling |
| Heavy leaderboard queries | Precomputed leaderboard scores |
| Large traffic spikes | Load balancing and horizontal scaling |

### What happens at 100,000 fans?

The first challenge would likely be the number of persistent WebSocket connections and the amount of event broadcasting required.

A single backend instance would eventually become a bottleneck.

The next architectural step would be to introduce multiple backend instances and a shared event distribution layer such as Redis Pub/Sub.

This would allow a ball generated by one backend instance to reach fans connected to other instances.

MongoDB would continue to act as the persistent source of match data, while the shared event layer would distribute live updates.

Redis-based multi-instance broadcasting is a future improvement, not part of the current implementation.

---

## 🛣️ Future Improvements

Some improvements I would like to explore next:

- Redis Pub/Sub for multi-instance WebSocket broadcasting.
- Automated integration and unit tests.
- Load testing with 50 or more simultaneous WebSocket clients.
- Improved event ordering during reconnection.
- AI-generated innings summaries with key highlights.
- Push notifications for wickets.
- PWA support with an offline scorecard.
- Voice-based Ask the Match.
- Improved handling of AI API rate limits.

---

## 💡 Engineering Challenges and Learnings

Building Krikbuzz Live has been an opportunity to work through practical full-stack engineering problems.

Some of the most interesting challenges have been:

**1. Maintaining real-time consistency**

A live scoreboard cannot depend on a single client receiving every WebSocket event. Persistent delivery records and sequence numbers provide a way to recover missed information.

**2. Handling reconnections**

A reconnecting client needs historical deliveries as well as events generated while that history is loading. This led to the implementation of a pending event buffer.

**3. Managing match cycles**

The demo match can restart, so historical deliveries and current match activity need to be distinguished using a cycle identifier.

**4. Enforcing prediction rules**

Prediction validation belongs on the backend. Frontend restrictions alone cannot prevent late or invalid submissions.

**5. Integrating AI responsibly**

AI is useful for commentary, match questions and moderation, but it also introduces external API dependencies and usage limits. Match data should remain the source of truth for statistics.

---

## 👩‍💻 Built By

**Krikbuzz Live was developed independently as a hackathon project.**

I worked across the frontend, backend, database design, real-time communication, match simulation, prediction system and AI integrations.

The project helped me understand that building a real-time application is not just about sending updates quickly. It is also about persistence, ordering, recovery, validation and keeping the user experience consistent when things go wrong.

### Repository

[GitHub – Krickbuzz Live](https://krickbuzz-1-5553.onrender.com)

---

*Built with curiosity, persistence, and a love for cricket. 🏏*
