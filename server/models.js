import mongoose from 'mongoose';
const { Schema, model } = mongoose;
const ref = (m) => ({ type: Schema.Types.ObjectId, ref: m });

export const User = model('User', new Schema({
  name: { type: String, required: true, trim: true },
  username: {
    type: String, required: true, unique: true, lowercase: true, trim: true,
    match: [/^[a-z0-9._]{3,30}$/, 'Username must be 3 to 30 letters, numbers, dots or underscores']
  },
  password: { type: String, required: true },
  role: { type: String, enum: ['student', 'admin'], default: 'student' },
}, { timestamps: true }));

// Categories (Poems, Essays, ...) are controlled by the admin
export const Category = model('Category', new Schema({ name: { type: String, required: true, unique: true, trim: true } }));

export const Writing = model('Writing', new Schema({
  title: { type: String, required: true, trim: true, maxlength: 150 },
  body: { type: String, required: true, maxlength: 50000 },   // stored as UTF-8: any language works
  language: { type: String, default: 'English', trim: true },
  category: { ...ref('Category'), required: true },
  author: ref('User'),
  authorName: String,
  driveId: String,
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
}, { timestamps: true }));
