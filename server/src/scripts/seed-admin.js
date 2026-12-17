import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import { adminSchema } from '../validators/auth.js';
import { User } from '../models/User.js';
import { connectDatabase, disconnectDatabase } from '../config/database.js';
import { startLocalDatabase } from './local-db.js';
dotenv.config({ quiet: true });

const credentials = adminSchema.safeParse(process.env);
const uri = process.env.MONGODB_URI;
if (
  process.env.NODE_ENV !== 'development' ||
  (uri && !/^mongodb:\/\/(?:127\.0\.0\.1|localhost):\d+\/opsdesk$/.test(uri)) ||
  !credentials.success
) {
  console.error(
    'Set development mode, ADMIN_EMAIL and ADMIN_PASSWORD. Only a local opsdesk database is allowed.',
  );
  process.exitCode = 1;
} else {
  let local;
  try {
    if (!uri) local = await startLocalDatabase();
    await connectDatabase(uri || local.getUri('opsdesk'));
    await User.init();
    const { ADMIN_EMAIL: email, ADMIN_PASSWORD: password } = credentials.data;
    if (await User.exists({ role: 'ADMIN' })) throw new Error();
    await User.create({
      email,
      name: 'OpsDesk Administrator',
      role: 'ADMIN',
      passwordHash: await bcrypt.hash(password, 12),
    });
    console.log('Administrator created.');
  } catch {
    console.error(
      'Could not create administrator. Check connectivity, existing administrators and duplicate email.',
    );
    process.exitCode = 1;
  } finally {
    await disconnectDatabase();
    await local?.stop({ doCleanup: false });
  }
}
