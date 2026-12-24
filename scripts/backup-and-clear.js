/* eslint-disable @typescript-eslint/no-require-imports */
const fs = require('fs');
const path = require('path');
const { Client } = require('pg');

async function run() {
  const client = new Client({
    connectionString: process.env.DIRECT_URL || process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
  });
  await client.connect();

  // 1. Fetch all records
  const result = await client.query('SELECT * FROM public.enrollment_registrations ORDER BY created_at ASC;');
  const records = result.rows;
  console.log(`Fetched ${records.length} records for backup.`);

  if (records.length === 0) {
    console.log('No records found to backup.');
    await client.end();
    return;
  }

  // 2. Prepare backup directory
  const backupDir = path.join(process.cwd(), 'supabase', 'backups');
  if (!fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir, { recursive: true });
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const jsonPath = path.join(backupDir, `enrollment_registrations_${timestamp}.json`);
  const sqlPath = path.join(backupDir, `enrollment_registrations_${timestamp}.sql`);

  // Save JSON
  fs.writeFileSync(jsonPath, JSON.stringify(records, null, 2), 'utf-8');
  console.log(`Saved JSON backup to: ${jsonPath}`);

  // Save SQL rollback script
  let sqlContent = `-- Rollback / Restore script generated at ${new Date().toISOString()}\n`;
  sqlContent += `-- Total records: ${records.length}\n\n`;

  for (const r of records) {
    const id = `'${r.id}'`;
    const refId = r.reference_id ? `'${r.reference_id.replace(/'/g, "''")}'` : 'NULL';
    const name = `'${r.name.replace(/'/g, "''")}'`;
    const classYear = `'${r.class_year.replace(/'/g, "''")}'`;
    const domainsArr = `ARRAY[${r.domains.map((d) => `'${d.replace(/'/g, "''")}'`).join(', ')}]`;
    const reason = `'${r.reason.replace(/'/g, "''")}'`;
    const status = `'${r.status.replace(/'/g, "''")}'`;
    const notes = r.admin_notes ? `'${r.admin_notes.replace(/'/g, "''")}'` : 'NULL';
    const clientMeta = r.client_meta ? `'${JSON.stringify(r.client_meta).replace(/'/g, "''")}'::jsonb` : 'NULL';
    const createdAt = `'${new Date(r.created_at).toISOString()}'`;
    const updatedAt = `'${new Date(r.updated_at).toISOString()}'`;

    sqlContent += `INSERT INTO public.enrollment_registrations (id, reference_id, name, class_year, domains, reason, status, admin_notes, client_meta, created_at, updated_at)\n`;
    sqlContent += `VALUES (${id}, ${refId}, ${name}, ${classYear}, ${domainsArr}, ${reason}, ${status}, ${notes}, ${clientMeta}, ${createdAt}, ${updatedAt})\n`;
    sqlContent += `ON CONFLICT (id) DO NOTHING;\n\n`;
  }

  fs.writeFileSync(sqlPath, sqlContent, 'utf-8');
  console.log(`Saved SQL rollback script to: ${sqlPath}`);

  // Verify backup files exist and are not empty
  if (!fs.existsSync(jsonPath) || fs.statSync(jsonPath).size === 0) {
    throw new Error('JSON backup failed or is empty!');
  }
  if (!fs.existsSync(sqlPath) || fs.statSync(sqlPath).size === 0) {
    throw new Error('SQL backup failed or is empty!');
  }

  // 3. Delete all registrations
  console.log('Backup successfully verified. Now deleting registrations from database...');
  const deleteResult = await client.query('DELETE FROM public.enrollment_registrations;');
  console.log(`Deleted rows: ${deleteResult.rowCount}`);

  // 4. Verify count in DB
  const verifyResult = await client.query('SELECT COUNT(*) FROM public.enrollment_registrations;');
  const remainingCount = parseInt(verifyResult.rows[0].count, 10);
  console.log(`Verification: Remaining registrations count in DB: ${remainingCount}`);

  if (remainingCount !== 0) {
    throw new Error(`Deletion verification failed! Remaining count is ${remainingCount}`);
  }

  console.log('ALL REGISTRATIONS SUCCESSFULLY DELETED AND BACKED UP.');
  await client.end();
}

run().catch((err) => {
  console.error('Error during backup & delete:', err);
  process.exit(1);
});

