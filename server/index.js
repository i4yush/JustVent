require('dotenv').config();
const express = require('express');
const cors = require('cors');
const chatRouter = require('./routes/chat');

// --------------- Firebase Admin Init ---------------
try {
  const admin = require('firebase-admin');
  if (!admin.apps.length) {
    const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
    if (serviceAccountJson) {
      const serviceAccount = JSON.parse(serviceAccountJson);
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
      });
      console.log('Firebase Admin initialized ✅');
    } else {
      console.warn('FIREBASE_SERVICE_ACCOUNT_JSON not set — user profiles disabled');
    }
  }
} catch (err) {
  console.error('Firebase Admin init failed:', err.message);
}

const app = express();
const PORT = process.env.PORT || 3001;

// --------------- Rate Limiter ---------------
const RATE_LIMIT_RPM = parseInt(process.env.RATE_LIMIT_RPM, 10) || 30;
const rateLimitMap = new Map(); // Map<ip, { count, resetAt }>

function rateLimiter(req, res, next) {
  const ip = req.ip || req.connection.remoteAddress;
  const now = Date.now();
  let entry = rateLimitMap.get(ip);

  if (!entry || now > entry.resetAt) {
    entry = { count: 1, resetAt: now + 60_000 };
    rateLimitMap.set(ip, entry);
    return next();
  }

  entry.count++;

  if (entry.count > RATE_LIMIT_RPM) {
    const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
    res.set('Retry-After', String(retryAfter));
    return res.status(429).json({
      error: 'Too many requests. Please slow down.',
      code: 'RATE_LIMIT_EXCEEDED'
    });
  }

  return next();
}

// Clean up stale rate-limit entries every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [ip, entry] of rateLimitMap) {
    if (now > entry.resetAt) rateLimitMap.delete(ip);
  }
}, 5 * 60_000);

// --------------- Middleware ---------------
app.use(cors());
app.use(express.json());
app.use(rateLimiter);

// --------------- Routes ---------------

// Root route
app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'JustVent API is running 🫧', endpoint: 'POST /api/chat' });
});

// Health-check route
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

// Mount chat router
app.use('/api', chatRouter);

app.listen(PORT, () => {
  console.log(`JustVent server running on http://localhost:${PORT}`);
});
