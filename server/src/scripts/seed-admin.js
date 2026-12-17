import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import { adminSchema } from '../validators/auth.js';
import { User } from '../models/User.js';
import { connectDatabase, disconnectDatabase } from '../config/database.js';
import { startLocalDatabase } from './local-db.js';
import { ensureSampleSpace, seedSamples } from './sampleData.js';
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
    const demo = process.argv.includes('--demo');
    if (demo) await ensureSampleSpace(email);
    let admin = await User.findOne({ role: 'ADMIN' }).select('+passwordHash');
    if (admin) {
      if (
        !demo ||
        admin.email !== email ||
        !admin.isActive ||
        !(await bcrypt.compare(password, admin.passwordHash))
      )
        throw new Error();
    } else {
      admin = await User.create({
        email,
        name: 'OpsDesk Administrator',
        role: 'ADMIN',
        passwordHash: await bcrypt.hash(password, 12),
      });
      console.log('Administrator created.');
    }
    if (demo) {
      await seedSamples(admin);
      console.log(
        'Added 3 fictional members, 5 services and 20 incident reports with history.',
      );
    }
  } catch {
    console.error(
      'Seed failed. Check connectivity, matching admin credentials, email conflicts and existing demo data. No records were deleted.',
    );
    process.exitCode = 1;
  } finally {
    await disconnectDatabase();
    await local?.stop({ doCleanup: false });
  }
}
