require('dotenv').config();
const path = require('path');
const express = require('express');
const session = require('express-session');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const bcrypt = require('bcryptjs');
const db = require('./db');

const app = express();
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: '50kb' }));
app.use(session({
  secret: process.env.SESSION_SECRET || 'dev-secret',
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', maxAge: 1000 * 60 * 60 * 24 * 7 }
}));
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }));
app.use(express.static(path.join(__dirname, 'public')));

// ---------- helpers ----------
const clean = (v, max = 500) => String(v ?? '').trim().slice(0, max);
const isEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
const fail = (res, msg, code = 400) => res.status(code).json({ error: msg });

// ---------- contact ----------
app.post('/api/contact', (req, res) => {
  const name = clean(req.body.name, 100), email = clean(req.body.email, 150);
  const subject = clean(req.body.subject, 200), message = clean(req.body.message, 3000);
  if (!name || !subject || !message) return fail(res, 'Please fill in all fields.');
  if (!isEmail(email)) return fail(res, 'Please enter a valid email.');
  db.prepare('INSERT INTO messages (name,email,subject,message) VALUES (?,?,?,?)')
    .run(name, email, subject, message);
  res.json({ message: 'Thank you! Your message has been sent.' });
});

// ---------- booking ----------
app.post('/api/booking', (req, res) => {
  const b = req.body;
  const name = clean(b.name, 100), email = clean(b.email, 150), mobile = clean(b.mobile, 30);
  const service = clean(b.service, 100), date = clean(b.date, 30), time = clean(b.time, 30);
  const request = clean(b.request, 1000);
  if (!name || !mobile || !service || !date || !time) return fail(res, 'Please fill in all required fields.');
  if (!isEmail(email)) return fail(res, 'Please enter a valid email.');
  db.prepare(`INSERT INTO bookings (name,email,mobile,service,appt_date,appt_time,request,user_id)
              VALUES (?,?,?,?,?,?,?,?)`)
    .run(name, email, mobile, service, date, time, request, req.session.userId || null);
  res.json({ message: 'Your appointment request has been received. We will contact you soon!' });
});

// ---------- newsletter / free consultation ----------
app.post('/api/subscribe', (req, res) => {
  const email = clean(req.body.email, 150);
  if (!isEmail(email)) return fail(res, 'Please enter a valid email.');
  db.prepare('INSERT OR IGNORE INTO subscribers (email) VALUES (?)').run(email);
  res.json({ message: 'Thanks! We will get in touch with you shortly.' });
});

// ---------- auth ----------
app.post('/api/signup', async (req, res) => {
  const name = clean(req.body.name, 100), email = clean(req.body.email, 150).toLowerCase();
  const { password, repeat } = req.body;
  if (!name) return fail(res, 'Name is required.');
  if (!isEmail(email)) return fail(res, 'Please enter a valid email.');
  if (typeof password !== 'string' || password.length < 8) return fail(res, 'Password must be at least 8 characters.');
  if (password !== repeat) return fail(res, 'Passwords do not match.');
  if (db.prepare('SELECT id FROM users WHERE email = ?').get(email)) return fail(res, 'Email already registered.', 409);

  const hash = await bcrypt.hash(password, 12);
  const info = db.prepare('INSERT INTO users (name,email,password_hash) VALUES (?,?,?)').run(name, email, hash);
  req.session.userId = info.lastInsertRowid;
  res.json({ message: 'Account created! You are now signed in.' });
});

app.post('/api/login', async (req, res) => {
  const email = clean(req.body.email, 150).toLowerCase();
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  const ok = user && await bcrypt.compare(String(req.body.password || ''), user.password_hash);
  if (!ok) return fail(res, 'Invalid email or password.', 401);
  req.session.userId = user.id;
  res.json({ message: `Welcome back, ${user.name}!`, redirect: 'index.html' });
});

app.post('/api/logout', (req, res) => req.session.destroy(() => res.json({ message: 'Signed out.' })));

app.get('/api/me', (req, res) => {
  if (!req.session.userId) return fail(res, 'Not signed in.', 401);
  const u = db.prepare('SELECT id,name,email FROM users WHERE id = ?').get(req.session.userId);
  res.json(u);
});

// ---------- admin (view data) ----------
const admin = (req, res, next) =>
  req.get('x-admin-key') === process.env.ADMIN_KEY && process.env.ADMIN_KEY ? next() : fail(res, 'Forbidden', 403);

app.get('/api/admin/bookings', admin, (req, res) =>
  res.json(db.prepare('SELECT * FROM bookings ORDER BY id DESC').all()));
app.get('/api/admin/messages', admin, (req, res) =>
  res.json(db.prepare('SELECT * FROM messages ORDER BY id DESC').all()));
app.get('/api/admin/subscribers', admin, (req, res) =>
  res.json(db.prepare('SELECT * FROM subscribers ORDER BY id DESC').all()));

app.listen(process.env.PORT || 3000, () =>
  console.log(`Server running at http://localhost:${process.env.PORT || 3000}`));