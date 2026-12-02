import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import path from 'path';
import readline from 'readline';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const envPath = path.resolve(__dirname, '../.env');

dotenv.config({ path: envPath });

const prisma = new PrismaClient();

function parseArg(flag: string): string | undefined {
  const index = process.argv.indexOf(flag);
  if (index !== -1 && process.argv[index + 1]) {
    return process.argv[index + 1];
  }
  return undefined;
}

function promptQuestion(question: string): Promise<string> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

async function main() {
  try {
    const dbUrl = process.env.DATABASE_URL || 'file:./dev.db';
    console.log(`📁 Database URL: ${dbUrl}`);

    const emailArg = parseArg('--email');
    const newEmailArg = parseArg('--new-email');
    const passwordArg = parseArg('--password');

    const admins = await prisma.admin.findMany({
      orderBy: { createdAt: 'asc' },
      select: { id: true, name: true, email: true },
    });

    if (admins.length === 0) {
      console.error('❌ No existing administrator account found in database.');
      process.exit(1);
    }

    const admin = emailArg
      ? admins.find((a) => a.email.toLowerCase() === emailArg.toLowerCase().trim())
      : admins[0];

    if (!admin) {
      console.error(`❌ Administrator not found for email: ${emailArg}`);
      console.error(`   Available admin account(s): ${admins.map((a) => a.email).join(', ')}`);
      process.exit(1);
    }

    console.log(`🔐 Existing administrator: ${admin.name} (${admin.email})`);

    let targetEmail = admin.email;
    if (newEmailArg) {
      targetEmail = newEmailArg.toLowerCase().trim();
    } else if (!passwordArg) {
      const emailInput = await promptQuestion(
        `Enter new admin email (or press Enter to keep ${admin.email}): `
      );
      if (emailInput) {
        targetEmail = emailInput.toLowerCase().trim();
      }
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(targetEmail)) {
      console.error('❌ Invalid email format.');
      process.exit(1);
    }

    let passwordHashUpdate: string | undefined;
    if (passwordArg) {
      if (passwordArg.length < 8) {
        console.error('❌ Password must be at least 8 characters long.');
        process.exit(1);
      }
      passwordHashUpdate = await bcrypt.hash(passwordArg, 12);
    } else {
      const newPassword = await promptQuestion(
        'Enter new password (min 8 chars, or press Enter to keep current password): '
      );
      if (newPassword) {
        if (newPassword.length < 8) {
          console.error('❌ Password must be at least 8 characters long.');
          process.exit(1);
        }
        const confirmPassword = await promptQuestion('Confirm new password: ');
        if (newPassword !== confirmPassword) {
          console.error('❌ Passwords do not match.');
          process.exit(1);
        }
        passwordHashUpdate = await bcrypt.hash(newPassword, 12);
      }
    }

    if (!passwordHashUpdate && targetEmail === admin.email) {
      console.log('ℹ️  No changes requested.');
      return;
    }

    await prisma.admin.update({
      where: { id: admin.id },
      data: {
        email: targetEmail,
        ...(passwordHashUpdate
          ? {
              passwordHash: passwordHashUpdate,
              resetToken: null,
              resetTokenExpiry: null,
            }
          : {}),
      },
    });

    await prisma.auditLog.create({
      data: {
        entityType: 'AUTH',
        entityId: admin.id,
        action: 'ADMIN_CREDENTIALS_UPDATED_CLI',
        details: JSON.stringify({
          previousEmail: admin.email,
          newEmail: targetEmail,
          passwordUpdated: Boolean(passwordHashUpdate),
        }),
      },
    });

    console.log(`✅ Administrator updated: ${targetEmail}`);
    console.log('ℹ️  Existing admin account, permissions, and library records were preserved.');
    console.log('🔄 If the server is running under PM2, run "pm2 restart all" now.');
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error('❌ Update failed:', err);
  process.exit(1);
});
