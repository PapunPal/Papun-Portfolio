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

  console.log('\n=== Reset Portfolio Admin Password ===\n');
  const email = (await prompt('Admin email to reset: ')).toLowerCase();
  const user = await authRepository.findUserByEmail(email);
  if (!user) {
    throw new Error(`No admin account found for "${email}".`);
  }

  const newPassword = await prompt('New password (min 10 chars, letters + numbers): ', { hidden: true });
  const strengthError = authService.validatePasswordStrength(newPassword);
  if (strengthError) throw new Error(strengthError);

  const confirm = await prompt('Confirm new password: ', { hidden: true });
  if (newPassword !== confirm) throw new Error('Passwords do not match.');

  await authRepository.updatePasswordHash(user.id, authService.hashPassword(newPassword));
  await authRepository.deleteUserSessions(user.id);

  console.log(`\nPassword updated for ${user.email}. All existing sessions have been signed out.\n`);
}

main()
  .catch((err) => {
    console.error('\n[admin:reset-password] Error:', err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDb();
  });
