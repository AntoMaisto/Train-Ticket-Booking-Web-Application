// server/index.js
'use strict';

const express = require('express');
const cors = require('cors');
const session = require('express-session');
const SQLiteStore = require('connect-sqlite3')(session);
const morgan = require('morgan');

const { init } = require('./db');
const { passport, verifyTotp } = require('./auth');
const { CLASSES, CLASS_LIST } = require('./constants');
const {
  getReservedSeatsForClass,
  getUserReservations,
  createReservationAtomic,
  deleteReservation,
} = require('./dao');

const app = express();

// --- Middlewares base ---
app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(morgan('dev'));

app.use(session({
  secret: 'dev-only-super-secret',     
  resave: false,
  saveUninitialized: false,
  cookie: { sameSite: 'lax' },
  store: new SQLiteStore({ db: 'sessions.sqlite', dir: __dirname }) // file in server/
}));

app.use(passport.initialize());
app.use(passport.session());

// --- Helper auth middleware ---
function isLoggedIn(req, res, next) {
  if (req.isAuthenticated && req.isAuthenticated()) return next();
  return res.status(401).json({ error: 'Not authenticated' });
}

// --- AUTH ---
app.post('/api/sessions', passport.authenticate('local'), (req, res) => {
  // at the login, 2FA for the session is not verified
  req.session.twoFactorVerified = false;
  res.json({
    id: req.user.id,
    username: req.user.username,
    requires2fa: req.user.requires2fa,
    twoFactorVerified: false
  });
});

app.get('/api/sessions/current', (req, res) => {
  if (!req.isAuthenticated || !req.isAuthenticated()) return res.status(401).json({});
  res.json({
    id: req.user.id,
    username: req.user.username,
    requires2fa: req.user.requires2fa,
    twoFactorVerified: !!req.session.twoFactorVerified
  });
});

app.delete('/api/sessions/current', (req, res) => {
  req.logout?.(() => {
    req.session.destroy(() => res.status(204).end());
  });
});

// TOTP verification for the session (necessary to confirm in first class)
app.post('/api/2fa/verify', isLoggedIn, async (req, res) => {
  const { token } = req.body || {};
  if (!token) return res.status(400).json({ error: 'Missing token' });
  try {
    const ok = await verifyTotp(req.user.id, token);
    if (!ok) return res.status(400).json({ error: 'Invalid TOTP' });
    req.session.twoFactorVerified = true;
    res.json({ twoFactorVerified: true });
  } catch (e) {
    res.status(500).json({ error: 'Server error' });
  }
});

// --- PUBLIC: classes and seats (home page) ---
app.get('/api/classes', (req, res) => {
  res.json(CLASSES);
});

app.get('/api/classes/:class/seats', async (req, res) => {
  const klass = req.params.class;
  if (!CLASS_LIST.includes(klass)) return res.status(400).json({ error: 'Invalid class' });
  try {
    const cfg = CLASSES[klass];
    const occ = await getReservedSeatsForClass(klass);
    res.json({ config: cfg, occupied: occ });
  } catch (e) {
    res.status(500).json({ error: 'Server error' });
  }
});

// --- RESERVATIONS (authenticated) ---
app.get('/api/reservations', isLoggedIn, async (req, res) => {
  try {
    const list = await getUserReservations(req.user.id);
    res.json(list);
  } catch (e) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/reservations', isLoggedIn, async (req, res) => {
  const { klass, seats } = req.body || {};
  if (!klass || !Array.isArray(seats)) return res.status(400).json({ error: 'Missing payload' });

  // gate 2FA for first class
  if (klass === 'first' && !req.session.twoFactorVerified) {
    return res.status(403).json({ error: '2FA required to confirm reservations in first class' });
  }

  try {
    const out = await createReservationAtomic(req.user.id, klass, seats);
    if (!out.ok) {
      return res.status(409).json({ error: 'Seats no longer available', conflicts: out.conflicts });
    }
    res.status(201).json({ id: out.id });
  } catch (e) {
    const status = e.status || 500;
    res.status(status).json({ error: e.message || 'Server error' });
  }
});

// Deleting a reservation (authenticated)
app.delete('/api/reservations/:id', isLoggedIn, async (req, res) => {
  const id = Number(req.params.id);
  try {
    const out = await deleteReservation(req.user.id, id);
    if (!out.ok) return res.status(out.status).json({ error: 'Cannot delete reservation' });
    res.status(204).end();
  } catch (e) {
    res.status(500).json({ error: 'Server error' });
  }
});

// --- Start ---
(async () => {
  try {
    await init();
    app.listen(3001, () => console.log('API listening on http://localhost:3001'));
  } catch (e) {
    console.error('Failed to init DB/server:', e);
    process.exit(1);
  }
})();
