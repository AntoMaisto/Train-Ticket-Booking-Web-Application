// server/db.js
const path = require('path');
const sqlite3 = require('sqlite3');
const bcrypt = require('bcrypt');
const dayjs = require('dayjs');
const { TOTP_SECRET } = require('./constants');

const DB_FILE = path.join(__dirname, 'train.db');

// Apri/crea il DB in server/train.db
const db = new sqlite3.Database(DB_FILE, (err) => {
  if (err) {
    console.error('Open DB error:', err);
  } else {
    console.log('SQLite DB at:', DB_FILE);
  }
});

// Helper promisificati
function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
}
function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}
function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

// Inizializzazione schema + seed richiesti dall’esame
async function init() {
  // FK attive
  await run(`PRAGMA foreign_keys = ON`);

  // Schema
  await run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    hash TEXT NOT NULL,
    requires_2fa INTEGER NOT NULL DEFAULT 0,
    totp_secret TEXT
  )`);

  await run(`CREATE TABLE IF NOT EXISTS reservations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    class TEXT NOT NULL CHECK (class IN ('first','second','economy')),
    created_at TEXT NOT NULL,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
  )`);

  // Un posto è unico per classe+row+col
  await run(`CREATE TABLE IF NOT EXISTS reserved_seats (
    reservation_id INTEGER NOT NULL,
    class TEXT NOT NULL CHECK (class IN ('first','second','economy')),
    row INTEGER NOT NULL,
    col INTEGER NOT NULL,
    PRIMARY KEY (class, row, col),
    FOREIGN KEY(reservation_id) REFERENCES reservations(id) ON DELETE CASCADE
  )`);

  // Seed solo se mancano utenti
  const ucount = await get(`SELECT COUNT(*) AS c FROM users`);
  if ((ucount?.c ?? 0) === 0) {
    // 4 utenti: due con 2FA, due senza
    const users = [
      { username: 'alice', pass: 'pwdalice', requires2fa: 1 },
      { username: 'bob',   pass: 'pwdbob',   requires2fa: 0 },
      { username: 'carol', pass: 'pwdcarol', requires2fa: 1 },
      { username: 'dave',  pass: 'pwddave',  requires2fa: 0 },
    ];

    for (const u of users) {
      const hash = await bcrypt.hash(u.pass, 10);
      await run(
        `INSERT INTO users(username, hash, requires_2fa, totp_secret) VALUES (?,?,?,?)`,
        [u.username, hash, u.requires2fa ? 1 : 0, u.requires2fa ? TOTP_SECRET : null]
      );
    }

    // Recupera id
    const alice = await get(`SELECT id FROM users WHERE username=?`, ['alice']);
    const bob   = await get(`SELECT id FROM users WHERE username=?`, ['bob']);
    const carol = await get(`SELECT id FROM users WHERE username=?`, ['carol']);

    // Helper
    const L = (ch) => ch.charCodeAt(0) - 64; // A->1
    async function seedReservation(user_id, klass, seats /* [[row,col], ...] */) {
      const ts = dayjs().toISOString();
      const r = await run(
        `INSERT INTO reservations(user_id, class, created_at) VALUES (?,?,?)`,
        [user_id, klass, ts]
      );
      for (const [row, col] of seats) {
        await run(
          `INSERT INTO reserved_seats(reservation_id, class, row, col) VALUES (?,?,?,?)`,
          [r.lastID, klass, row, col]
        );
      }
      return r.lastID;
    }

    // Seed richiesto dalla traccia:
    // - alice: 2 prenotazioni nella STESSA classe (economy)
    await seedReservation(alice.id, 'economy', [ [1, L('A')], [1, L('B')], [2, L('A')] ]);
    await seedReservation(alice.id, 'economy', [ [3, L('A')], [3, L('B')] ]);

    // - bob: 2 prenotazioni in DIVERSE classi
    await seedReservation(bob.id, 'first',  [ [1, L('A')], [1, L('B')] ]);
    await seedReservation(bob.id, 'second', [ [1, L('A')], [1, L('B')], [2, L('A')] ]);

    // - carol: 1 prenotazione per OGNI classe
    await seedReservation(carol.id, 'first',   [ [2, L('A')] ]);
    await seedReservation(carol.id, 'second',  [ [3, L('A')], [4, L('B')] ]);
    await seedReservation(carol.id, 'economy', [ [5, L('C')] ]);

    // - dave: nessuna prenotazione
  }
}

module.exports = { db, init, run, get, all };
