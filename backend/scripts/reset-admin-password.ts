import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import readline from 'readline';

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
    const emailArg = parseArg('--email');
    const passwordArg = parseArg('--password');

    const admin = emailArg
      ? await prisma.admin.findUnique({ where: { email: emailArg.toLowerCase().trim() } })
      : await prisma.admin.findFirst({ orderBy: { createdAt: 'asc' } });

    if (!admin) {
      console.error('❌ No existing administrator account found in database.');
      process.exit(1);
    }

    console.log(`🔐 Recovering password for existing administrator: ${admin.name} (${admin.email})`);

    const newPassword = passwordArg || (await promptQuestion('Enter new password (min 8 characters): '));

    if (!newPassword || newPassword.length < 8) {
      console.error('❌ Password must be at least 8 characters long.');
      process.exit(1);
    }

    if (!passwordArg) {
      const confirmPassword = await promptQuestion('Confirm new password: ');
      if (newPassword !== confirmPassword) {
        console.error('❌ Passwords do not match.');
        process.exit(1);
      }
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);

    await prisma.admin.update({
      where: { id: admin.id },
      data: {
        passwordHash,
        resetToken: null,
        resetTokenExpiry: null,
      },
    });

    await prisma.auditLog.create({
      data: {
        entityType: 'AUTH',
        entityId: admin.id,
        action: 'PASSWORD_RESET_CLI',
        details: JSON.stringify({ email: admin.email, method: 'local-cli' }),
      },
    });

    console.log('✅ Administrator password updated securely in place.');
    console.log('ℹ️  Existing admin account, permissions, and library records were preserved.');
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error('❌ Password recovery failed:', err);
  process.exit(1);
});
