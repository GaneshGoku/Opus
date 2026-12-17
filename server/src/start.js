import dotenv from 'dotenv';
import { start } from './server.js';

dotenv.config({ quiet: true });
await start(process.env);
