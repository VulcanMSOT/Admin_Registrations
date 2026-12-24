/* eslint-disable @typescript-eslint/no-require-imports */
const fs = require('fs');
const path = require('path');
const { Client } = require('pg');

async function run() {
  const backupDir = path.join(process.cwd(), 'supabase', 'backups');
  if (!fs.existsSync(backupDir)) {
    console.error('No backup directory found.');
    process.exit(1);
  }

  // Find the latest SQL backup file
  const files = fs.readdirSync(backupDir).filter((f) => f.endsWith('.sql'));
  if (files.length === 0) {
    console.error('No SQL backup files found in', backupDir);
    process.exit(1);
  }

  files.sort();
  const latestFile = files[files.length - 1];
  const filePath = path.join(backupDir, latestFile);
  console.log(`Restoring registrations from: ${filePath}`);

  const sql = fs.readFileSync(filePath, 'utf-8');

  const client = new Client({
    connectionString: process.env.DIRECT_URL || process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
  });
  await client.connect();

  await client.query(sql);

  const res = await client.query('SELECT COUNT(*) FROM public.enrollment_registrations;');
  console.log(`Restore completed! Current record count: ${res.rows[0].count}`);

  await client.end();
}

run().catch((err) => {
  console.error('Restore error:', err);
  process.exit(1);
});

