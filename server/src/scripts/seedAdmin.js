import dns from 'node:dns';

dns.setServers(['8.8.8.8', '8.8.4.4']);
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { connectDatabase } from '../config/db.js';
import { User } from '../models/User.js';

const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
  console.error('Set ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD in server/.env.');
  process.exit(1);
}

if (ADMIN_PASSWORD.length < 12) {
  console.error('ADMIN_PASSWORD must contain at least 12 characters.');
  process.exit(1);
}

try {
  await connectDatabase();
  const email = ADMIN_EMAIL.trim().toLowerCase();
  const existing = await User.findOne({ email });

  if (existing) {
    if (existing.role !== 'staff') {
      throw new Error(`The email ${email} is already registered as a student. Choose a different ADMIN_EMAIL.`);
    }
    console.log(`Staff account ${email} already exists. No changes made.`);
  } else {
    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
    await User.create({ name: ADMIN_NAME.trim(), email, passwordHash, role: 'staff' });
    console.log(`Staff account created for ${email}. Keep the credentials private.`);
  }
} catch (error) {
  console.error('Could not seed staff account:', error.message);
  process.exitCode = 1;
} finally {
  const mongoose = await import('mongoose');
  await mongoose.default.connection.close();
}
