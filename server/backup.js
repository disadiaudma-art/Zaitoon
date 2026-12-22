import 'dotenv/config';
import mongoose from 'mongoose';
import { Writing } from './models.js';
import { uploadWriting, driveEnabled } from './drive.js';

if (!driveEnabled) { console.log('Add the GOOGLE_* values to .env first'); process.exit(1); }
await mongoose.connect(process.env.MONGO_URI);
let n = 0;
for (const w of await Writing.find({ status: 'approved', driveId: null })) {
  w.driveId = await uploadWriting(w);
  await w.save();
  n++; console.log('uploaded:', w.title);
}
console.log(n + ' writings uploaded');
process.exit();