import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import bcrypt from 'bcryptjs';
import { runMigrations } from '../src/db/migrations.js';
import { db } from '../src/db/database.js';

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--username' && argv[i + 1]) {
      args.username = argv[i + 1];
      i += 1;
    } else if (argv[i] === '--password' && argv[i + 1]) {
      args.password = argv[i + 1];
      i += 1;
    }
  }
  return args;
}

async function main() {
  await runMigrations();
  const args = parseArgs(process.argv.slice(2));

  let username = (args.username || '').trim();
  let password = args.password || '';

  if (!username || !password) {
    const rl = readline.createInterface({ input, output });
    try {
      if (!username) {
        username = (await rl.question('Enter admin username (min 2 chars): ')).trim();
      }
      if (!password) {
        password = await rl.question('Enter admin password (min 8 chars): ');
      }
    } finally {
      rl.close();
    }
  }

  if (username.length < 2 || username.length > 64) {
    console.error('Error: Username must be between 2 and 64 characters.');
    process.exit(1);
  }
  if (password.length < 8) {
    console.error('Error: Password must be at least 8 characters long.');
    process.exit(1);
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const existing = await db.get('SELECT id FROM admins WHERE username = ?', [username]);

  if (existing) {
    await db.run(
      `UPDATE admins SET password_hash = ?, updated_at = datetime('now') WHERE id = ?`,
      [passwordHash, existing.id]
    );
    console.log(`Updated password for existing admin user "${username}".`);
  } else {
    await db.run(
      `INSERT INTO admins (username, password_hash) VALUES (?, ?)`,
      [username, passwordHash]
    );
    console.log(`Created new admin user "${username}".`);
  }

  db.close();
}

main().catch((err) => {
  console.error('Failed to create admin user:', err.message);
  process.exit(1);
});
