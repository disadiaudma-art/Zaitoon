import 'dotenv/config';
import path from 'path';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User, Category, Writing } from './models.js';
import { driveEnabled, uploadWriting } from './drive.js';

const app = express();
const allowedOrigins = (process.env.CLIENT_URL || '').split(',').map((origin) => origin.trim()).filter(Boolean);
app.use(cors({ origin: allowedOrigins.length ? allowedOrigins : true }));
app.use(express.json({ limit: '1mb' }));

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const sign = (u) => jwt.sign({ id: u._id, role: u.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
const pub = (u) => ({ id: u._id, name: u.name, username: u.username, role: u.role });
const wrap = (fn) => (req, res, next) => fn(req, res, next).catch((e) => res.status(400).json({ error: e.code === 11000 ? 'That is already taken. Please choose another.' : e.message }));
const auth = (req, res, next) => {
  try { req.user = jwt.verify((req.headers.authorization || '').replace('Bearer ', ''), process.env.JWT_SECRET); next(); }
  catch { res.status(401).json({ error: 'Please sign in first' }); }
};
const adminOnly = (req, res, next) => (req.user.role === 'admin' ? next() : res.status(403).json({ error: 'Admins only' }));
// Copies an approved writing to Drive. A Drive problem never breaks the website.
const backup = async (w) => {
  if (!driveEnabled || !w || w.driveId || w.status !== 'approved') return;
  try { w.driveId = await uploadWriting(w); await w.save(); }
  catch (e) { console.error('Drive upload failed:', e.message); }
};
/* ---------- Auth ---------- */
app.post('/api/auth/register', wrap(async (req, res) => {
  const { name, username, password } = req.body;
  if (!password || password.length < 6) throw new Error('Password needs at least 6 characters');
  const u = await User.create({ name, username, password: await bcrypt.hash(password, 10) });
  res.json({ token: sign(u), user: pub(u) });
}));
app.post('/api/auth/login', wrap(async (req, res) => {
  const u = await User.findOne({ username: (req.body.username || '').trim().toLowerCase() });
  if (!u || !(await bcrypt.compare(req.body.password || '', u.password))) throw new Error('Wrong username or password');
  res.json({ token: sign(u), user: pub(u) });
}));
app.get('/api/auth/me', auth, wrap(async (req, res) => res.json(pub(await User.findById(req.user.id)))));
app.post('/api/auth/change-password', auth, wrap(async (req, res) => {
  const { current, next } = req.body;
  if (!next || next.length < 6) throw new Error('New password needs at least 6 characters');
  const u = await User.findById(req.user.id);
  if (!(await bcrypt.compare(current || '', u.password))) throw new Error('Current password is wrong');
  u.password = await bcrypt.hash(next, 10);
  await u.save();
  res.json({ ok: true });
}));

/* ---------- Categories (admin decides what exists) ---------- */
app.get('/api/categories', wrap(async (_, res) => res.json(await Category.find().sort('name'))));
app.post('/api/categories', auth, adminOnly, wrap(async (req, res) => res.json(await Category.create({ name: req.body.name }))));
app.delete('/api/categories/:id', auth, adminOnly, wrap(async (req, res) => {
  if (await Writing.exists({ category: req.params.id })) throw new Error('This category still has writings');
  await Category.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
}));

/* ---------- Writings ---------- */
app.get('/api/writings', wrap(async (req, res) => {
  const { category, language, q, limit } = req.query;
  const f = { status: 'approved' };
  if (category) f.category = category;
  if (language) f.language = new RegExp('^' + esc(language) + '$', 'i');
  if (q) { const r = new RegExp(esc(q), 'i'); f.$or = [{ title: r }, { body: r }, { authorName: r }]; }
  res.json(await Writing.find(f).populate('category', 'name').sort('-createdAt').limit(+limit || 100));
}));
app.post('/api/writings', auth, wrap(async (req, res) => {
  const { title, body, language, category } = req.body;
  const me = await User.findById(req.user.id);
  const w = await Writing.create({
    title, body, language: language || 'English', category,
    author: me._id, authorName: me.name,
    status: me.role === 'admin' ? 'approved' : 'pending',   // students wait for approval
  });
  backup(w);   // only runs if already approved (admin posts)
  res.json(w);
}));

app.get('/api/admin/pending', auth, adminOnly, wrap(async (_, res) =>
  res.json(await Writing.find({ status: 'pending' }).populate('category', 'name').sort('createdAt'))));
app.patch('/api/writings/:id/status', auth, adminOnly, wrap(async (req, res) => {
  const w = await Writing.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true, runValidators: true });
  backup(w);   // copies to Drive when the admin approves
  res.json(w);
}));
app.delete('/api/writings/:id', auth, wrap(async (req, res) => {
  const w = await Writing.findById(req.params.id);
  if (!w || (req.user.role !== 'admin' && String(w.author) !== req.user.id)) throw new Error('Not allowed');
  await w.deleteOne();
  res.json({ ok: true });
}));

/* ---------- Serve the built React app in production ---------- */
if (process.env.NODE_ENV === 'production') {
  const dist = path.resolve('../client/dist');
  app.use(express.static(dist));
  app.get('*', (_, res) => res.sendFile(path.join(dist, 'index.html')));
}

/* ---------- Start + seed ---------- */
await mongoose.connect(process.env.MONGO_URI);
if (!(await Category.countDocuments())) await Category.insertMany(['Poems', 'Essays', 'Stories', 'Others'].map((name) => ({ name })));
// First start only: creates the admin. A password changed later in the site is never overwritten.
const { ADMIN_USERNAME: e, ADMIN_PASSWORD: p } = process.env;
if (e && p && !(await User.exists({ username: e.toLowerCase() })))
  await User.create({ name: 'Admin', username: e, password: await bcrypt.hash(p, 10), role: 'admin' });
app.listen(process.env.PORT || 5000, () => console.log('Zawraa API ready'));
