import 'dotenv/config';
import { config } from 'dotenv';
import { join } from 'node:path';
import { defineConfig } from 'prisma/config';

config({
  path: [join(process.cwd(), '..', '.env'), join(process.cwd(), '.env')],
});

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'npx tsx prisma/seed.ts',
  },
  datasource: {
    url: process.env.DATABASE_URL,
  },
});

