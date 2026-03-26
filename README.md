# forexjournal — Trading Journal (MongoDB + Mongoose)

Full-stack trading journal using MongoDB as the database and Mongoose as the ODM.

---

## Stack
- Frontend: React + Vite + Chart.js → Vercel
- Backend: Node.js + Express → Render
- Database: MongoDB Atlas (free cloud database)
- ODM: Mongoose
- Auth: JWT (Bearer token)

## ORM vs ODM — Why Mongoose here
This version uses an **ODM (Object Document Mapper)** instead of an ORM.
- ORM maps to SQL tables (PostgreSQL, MySQL) → used Prisma in v1
- ODM maps to NoSQL documents (MongoDB) → Mongoose used here
- Mongoose lets you define Schemas and Models that validate and query MongoDB documents

---

## Terminal commands — VS Code

### 1. Get your MongoDB URI (free — MongoDB Atlas)

1. Go to https://mongodb.com/atlas → Sign up free
2. Create a free cluster (M0 — free forever)
3. Click "Connect" → "Drivers" → copy the connection string
4. It looks like: `mongodb+srv://user:password@cluster.mongodb.net/?retryWrites=true&w=majority`
5. Add your database name: `mongodb+srv://user:password@cluster.mongodb.net/trading_journal?retryWrites=true&w=majority`

### 2. Backend setup (Terminal 1)

```bash
cd backend
npm install
copy .env.example .env
```

Edit `.env`:
```
MONGODB_URI="mongodb+srv://user:password@cluster.mongodb.net/trading_journal?retryWrites=true&w=majority"
JWT_SECRET="run: node -e \"console.log(require('crypto').randomBytes(64).toString('hex'))\""
PORT=4000
CLIENT_URL="http://localhost:5173"
```

```bash
# No migration needed! Mongoose creates collections automatically
npm run dev
```

Backend runs at: http://localhost:4000

### 3. Frontend setup (Terminal 2)

```bash
cd frontend
npm install
copy .env.example .env
# VITE_API_URL=http://localhost:4000/api
npm run dev
```

Frontend runs at: http://localhost:5173

---

## Key difference from v1 (Prisma/PostgreSQL)

| Feature | v1 (Prisma ORM) | v2 (Mongoose ODM) |
|---|---|---|
| Database | PostgreSQL | MongoDB |
| Schema file | prisma/schema.prisma | src/models/*.js |
| Migration | npx prisma db push | None — auto |
| Query style | prisma.trade.findMany() | Trade.find() |
| Relations | Foreign keys | ObjectId references |
| Aggregations | Raw SQL / Prisma | MongoDB aggregate pipeline |

---

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/register | — | Create account |
| POST | /api/auth/login | — | Login, returns JWT |
| GET | /api/auth/me | ✓ | Current user |
| GET | /api/trades | ✓ | List trades (paginated) |
| POST | /api/trades | ✓ | Log new trade |
| PUT | /api/trades/:id | ✓ | Edit trade |
| DELETE | /api/trades/:id | ✓ | Delete trade |
| GET | /api/trades/stats | ✓ | Stats + chart data |

---

## Project structure

```
trading-journal-mongo/
├── backend/
│   ├── src/
│   │   ├── models/
│   │   │   ├── User.js        ← Mongoose Schema (ODM)
│   │   │   └── Trade.js       ← Mongoose Schema (ODM)
│   │   ├── controllers/
│   │   │   ├── auth.js        ← User.findOne(), User.create()
│   │   │   └── trades.js      ← Trade.find(), Trade.aggregate()
│   │   ├── middleware/
│   │   │   └── auth.js
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   └── trades.js
│   │   ├── lib/
│   │   │   └── db.js          ← mongoose.connect()
│   │   └── index.js
│   ├── .env.example
│   └── package.json
│
└── frontend/               ← Identical to v1
    └── src/...
```

---

## Deployment

### Backend → Render
- Build command: `npm install`
- Start command: `npm start`
- Env vars: `MONGODB_URI`, `JWT_SECRET`, `PORT=4000`, `CLIENT_URL`

### Frontend → Vercel
- Env var: `VITE_API_URL=https://your-render-app.onrender.com/api`
