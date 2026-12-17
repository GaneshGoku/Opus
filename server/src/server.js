import { User } from './models/User.js';
import { Service } from './models/Service.js';
import { Incident } from './models/Incident.js';
import { Activity } from './models/Activity.js';
import { once } from 'node:events';
import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { parseEnv } from './config/env.js';

export async function start(source, stopLocalDb) {
  let config;
  try {
    config = parseEnv(source);
    await connectDatabase(config.MONGODB_URI);
    await Promise.all(
      [User, Service, Incident, Activity].map((model) => model.init()),
    );
    const server = createApp(config).listen(config.PORT, '127.0.0.1');
    await once(server, 'listening');
    console.log(`OpsDesk listening on http://127.0.0.1:${config.PORT}`);
    let stopping = false;
    async function shutdown() {
      if (stopping) return;
      stopping = true;
      const timer = setTimeout(() => server.closeAllConnections(), 5000);
      await new Promise((resolve) => server.close(resolve));
      clearTimeout(timer);
      await disconnectDatabase();
      await stopLocalDb?.();
    }
    process.once('SIGINT', shutdown);
    process.once('SIGTERM', shutdown);
  } catch (error) {
    console.error(
      !config
        ? error.message
        : error.code === 'EADDRINUSE'
          ? 'API port in use'
          : 'Startup failed. Check MongoDB connectivity and configuration.',
    );
    process.exitCode = 1;
    await disconnectDatabase();
    await stopLocalDb?.();
  }
}
