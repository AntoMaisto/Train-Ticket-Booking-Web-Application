const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const bcrypt = require('bcrypt');
const speakeasy = require('speakeasy');
const { get } = require('./db');

passport.use(new LocalStrategy(async function verify(username, password, cb) {
  try {
    const user = await get(`SELECT * FROM users WHERE username=?`, [username]);
    if (!user) return cb(null, false, { message: 'Incorrect username or password.' });
    const ok = await bcrypt.compare(password, user.hash);
    if (!ok) return cb(null, false, { message: 'Incorrect username or password.' });
    return cb(null, { id: user.id, username: user.username, requires2fa: !!user.requires_2fa });
  } catch (e) { return cb(e); }
}));

passport.serializeUser((user, cb) => cb(null, user.id));
passport.deserializeUser(async (id, cb) => {
  try {
    const u = await get(`SELECT id, username, requires_2fa FROM users WHERE id=?`, [id]);
    if (!u) return cb(null, false);
    cb(null, { id: u.id, username: u.username, requires2fa: !!u.requires_2fa });
  } catch (e) { cb(e); }
});

async function verifyTotp(userId, token) {
  const u = await get(`SELECT totp_secret FROM users WHERE id=?`, [userId]);
  if (!u || !u.totp_secret) return false;
  return speakeasy.totp.verify({ secret: u.totp_secret, encoding: 'base32', token, window: 1 });
}

module.exports = { passport, verifyTotp };
