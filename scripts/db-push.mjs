import { spawnSync } from 'node:child_process';
import { DATABASE_URL } from '../server/config.js';

const result = spawnSync('npx', ['prisma', 'db', 'push'], {
  stdio: 'inherit',
  shell: process.platform === 'win32',
  env: { ...process.env, DATABASE_URL },
});

process.exit(result.status ?? 1);
