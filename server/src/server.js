import dns from 'node:dns';

dns.setServers(['8.8.8.8', '8.8.4.4']);
import 'dotenv/config';
import { createApp } from './app.js';
import { connectDatabase } from './config/db.js';

const port = Number(process.env.PORT || 5000);

try {
  await connectDatabase();
  const app = createApp();
  app.listen(port, () => {
    console.log(`CampusFix API listening on http://localhost:${port}`);
  });
} catch (error) {
  console.error('Unable to start CampusFix API:', error.message);
  process.exit(1);
}
