const readline = require('node:readline');
const { runMigrations } = require('../db/migrate');
const { closeDb } = require('../db');
const { authRepository } = require('../repositories/authRepository');
const { authService } = require('../services/authService');

function prompt(question, { hidden = false } = {}) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      terminal: process.stdin.isTTY,
    });

    if (hidden && process.stdin.isTTY) {
      const onData = (char) => {
        const str = char.toString();
        if (str === '\n' || str === '\r' || str === '\u0004') {
          process.stdin.removeListener('data', onData);
        } else {
          readline.clearLine(process.stdout, 0);
          readline.cursorTo(process.stdout, 0);
          process.stdout.write(question + '*'.repeat(rl.line.length));
        }
      };
      process.stdin.on('data', onData);
    }

    rl.question(question, (answer) => {
      rl.close();
      if (hidden && process.stdin.isTTY) process.stdout.write('\n');
      resolve(answer.trim());
    });
  });
}

async function main() {
  await runMigrations();

  const existingCount = await authRepository.countUsers();
  if (existingCount > 0 && !process.argv.includes('--add-another')) {
    console.log(`\nAn admin account already exists (${existingCount} found).`);
    console.log('To reset your password, run: npm run admin:reset-password');
    console.log('To add another admin account, run: npm run admin:setup -- --add-another\n');
    return;
  }

  console.log('\n=== Portfolio Admin First-Run Setup ===');
  console.log('No default credentials exist. Create your own admin account below.\n');

  const email = (await prompt('Admin email: ')).toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Please provide a valid email address.');
  }

  if (await authRepository.findUserByEmail(email)) {
    throw new Error(`An admin account with email "${email}" already exists.`);
  }

  const displayName = (await prompt('Display name (e.g. Papun Pal): ')) || 'Portfolio Owner';
  const password = await prompt('Password (min 10 chars, letters + numbers): ', { hidden: true });
  const strengthError = authService.validatePasswordStrength(password);
  if (strengthError) throw new Error(strengthError);

  const confirm = await prompt('Confirm password: ', { hidden: true });
  if (password !== confirm) throw new Error('Passwords do not match.');

  const user = await authRepository.createUser({
    email,
    displayName,
    passwordHash: authService.hashPassword(password),
    role: 'owner',
  });

  console.log(`\nAdmin account created successfully for ${user.email}.`);
  console.log('You can now sign in at http://localhost:5173/admin/login\n');
}

main()
  .catch((err) => {
    console.error('\n[admin:setup] Error:', err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDb();
  });
