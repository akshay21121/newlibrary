import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { z } from 'zod';
import { prisma } from '../config/prisma.js';
import { ENV } from '../config/env.js';
import { AuthenticatedRequest } from '../middleware/auth.js';
import { logAuditEvent } from '../utils/audit.js';
import { sendEmail } from '../services/emailService.js';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

const setupSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  phone: z.string().optional(),
});

const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

const verifyOtpSchema = z.object({
  email: z.string().email(),
  otp: z.string().trim().regex(/^\d{6}$/, 'Verification OTP must be a 6-digit code'),
});

const resetPasswordSchema = z.object({
  token: z.string().min(10).optional(),
  email: z.string().email().optional(),
  otp: z.string().trim().regex(/^\d{6}$/).optional(),
  newPassword: z.string().min(8, 'Password must be at least 8 characters'),
}).refine((val) => Boolean(val.token) || (Boolean(val.email) && Boolean(val.otp)), {
  message: 'Either a valid reset token or email + 6-digit OTP is required',
});

function hashResetSecret(secret: string): string {
  return crypto.createHash('sha256').update(secret).digest('hex');
}

function safeHashEqual(storedHex: string | null | undefined, candidatePlain: string): boolean {
  if (!storedHex) return false;
  const candidateHex = hashResetSecret(candidatePlain);
  const a = Buffer.from(storedHex, 'utf8');
  const b = Buffer.from(candidateHex, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function getMissingSmtpConfig(): string[] {
  const missing: string[] = [];
  if (ENV.SIMULATION_MODE) missing.push('SIMULATION_MODE (must be false)');
  if (!ENV.SMTP_HOST?.trim()) missing.push('SMTP_HOST');
  if (!ENV.SMTP_USER?.trim()) missing.push('SMTP_USER');
  if (!ENV.SMTP_PASS?.trim()) missing.push('SMTP_PASS');
  return missing;
}

export async function getAuthStatus(req: Request, res: Response): Promise<void> {
  const adminCount = await prisma.admin.count();
  res.json({
    isConfigured: adminCount > 0,
    message: adminCount > 0 ? 'Admin account is configured' : 'Setup required: No admin account found',
  });
}

export async function setupAdmin(req: Request, res: Response): Promise<void> {
  const count = await prisma.admin.count();
  if (count > 0) {
    res.status(403).json({ error: 'System setup is already completed. Initial admin already exists.' });
    return;
  }

  const { name, email, password, phone } = setupSchema.parse(req.body);
  const passwordHash = await bcrypt.hash(password, 12);

  const admin = await prisma.admin.create({
    data: {
      name,
      email: email.toLowerCase().trim(),
      passwordHash,
      phone,
    },
  });

  await logAuditEvent('AUTH', 'SETUP', admin.id, { email: admin.email, name: admin.name }, req);

  const token = jwt.sign(
    { id: admin.id, email: admin.email, name: admin.name },
    ENV.JWT_SECRET,
    { expiresIn: '7d' }
  );

  res.status(201).json({
    message: 'Admin account created successfully',
    token,
    admin: {
      id: admin.id,
      name: admin.name,
      email: admin.email,
    },
  });
}

export async function login(req: Request, res: Response): Promise<void> {
  const { email, password } = loginSchema.parse(req.body);
  const normalizedEmail = email.toLowerCase().trim();

  const admin = await prisma.admin.findUnique({
    where: { email: normalizedEmail },
  });

  if (!admin) {
    res.status(401).json({ error: 'Invalid email or password' });
    return;
  }

  const isPasswordValid = await bcrypt.compare(password, admin.passwordHash);
  if (!isPasswordValid) {
    await logAuditEvent('AUTH', 'LOGIN_FAILED', admin.id, { email: normalizedEmail, reason: 'Invalid password' }, req);
    res.status(401).json({ error: 'Invalid email or password' });
    return;
  }

  // Update last login
  await prisma.admin.update({
    where: { id: admin.id },
    data: { lastLogin: new Date() },
  });

  await logAuditEvent('AUTH', 'LOGIN_SUCCESS', admin.id, { email: admin.email }, req);

  const token = jwt.sign(
    { id: admin.id, email: admin.email, name: admin.name },
    ENV.JWT_SECRET,
    { expiresIn: '7d' }
  );

  res.json({
    token,
    admin: {
      id: admin.id,
      name: admin.name,
      email: admin.email,
      phone: admin.phone,
      avatarUrl: admin.avatarUrl,
    },
  });
}

export async function getMe(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.admin) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  const admin = await prisma.admin.findUnique({
    where: { id: req.admin.id },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      avatarUrl: true,
      lastLogin: true,
      createdAt: true,
    },
  });

  if (!admin) {
    res.status(404).json({ error: 'Admin account not found' });
    return;
  }

  res.json({ admin });
}

export async function forgotPassword(req: Request, res: Response): Promise<void> {
  const { email } = forgotPasswordSchema.parse(req.body);
  const missingSmtp = getMissingSmtpConfig();

  // Do NOT simulate a successful password reset if real email delivery is not configured
  if (missingSmtp.length > 0) {
    console.warn(`⚠️ Password reset requested, but SMTP email delivery is incomplete. Missing: ${missingSmtp.join(', ')}`);
    res.status(503).json({
      error: 'Email delivery (SMTP) is not configured on this server. Password reset codes cannot be emailed right now.',
      code: 'SMTP_NOT_CONFIGURED',
      missingConfig: missingSmtp,
      recoveryHint: 'Configure SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS and set SIMULATION_MODE=false in backend/.env, or run "npm run admin:reset-password" on the server terminal.',
    });
    return;
  }

  const normalizedEmail = email.toLowerCase().trim();
  const admin = await prisma.admin.findUnique({
    where: { email: normalizedEmail },
  });

  // Always return generic response when account does not exist so email enumeration is prevented
  if (!admin) {
    res.json({
      message: 'If an administrator account exists for that email address, a 6-digit verification code has been sent.',
    });
    return;
  }

  const otp = crypto.randomInt(100000, 1000000).toString();
  const resetTokenHash = hashResetSecret(otp);
  const resetTokenExpiry = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes, single-use

  await prisma.admin.update({
    where: { id: admin.id },
    data: { resetToken: resetTokenHash, resetTokenExpiry },
  });

  const resetPageLink = `${ENV.FRONTEND_URL}/reset-password?email=${encodeURIComponent(admin.email)}`;

  const emailContent = `
    <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;border:1px solid #d8e7f3;border-radius:12px;overflow:hidden;">
      <div style="background:#07365B;color:#ffffff;padding:20px 24px;">
        <h2 style="margin:0;font-size:20px;">MASTER <span style="color:#F58220;">DESK</span></h2>
        <p style="margin:4px 0 0;font-size:11px;letter-spacing:1.5px;color:#FF9B38;">SCHOOL MANAGEMENT SYSTEM</p>
      </div>
      <div style="padding:24px;color:#172B3A;background:#ffffff;">
        <h3 style="margin-top:0;color:#07365B;">Administrator Password Reset</h3>
        <p>Hello ${admin.name},</p>
        <p>Use the single-use verification code below to reset your administrator password:</p>
        <div style="margin:20px 0;padding:16px;background:#F4F7FA;border:2px dashed #0B4F7A;border-radius:10px;text-align:center;">
          <span style="font-size:28px;font-weight:800;letter-spacing:6px;color:#07365B;font-family:monospace;">${otp}</span>
        </div>
        <p style="font-size:13px;color:#475569;">This OTP expires in <strong>15 minutes</strong> and can only be used once.</p>
        <p style="margin-top:18px;">
          <a href="${resetPageLink}" style="display:inline-block;padding:10px 20px;background:#F58220;color:#ffffff;font-weight:bold;text-decoration:none;border-radius:8px;">Open Password Reset</a>
        </p>
        <p style="font-size:12px;color:#64748b;margin-top:20px;">If you did not request a password reset, you can safely ignore this email.</p>
      </div>
    </div>
  `;

  const emailResult = await sendEmail({
    to: admin.email,
    subject: 'Password Reset Verification Code - MASTER DESK',
    html: emailContent,
    text: `Your MASTER DESK password reset OTP is ${otp}. It expires in 15 minutes.`,
  });

  if (!emailResult.success || emailResult.simulated) {
    // Clear un-delivered OTP so nothing orphaned remains
    await prisma.admin.update({
      where: { id: admin.id },
      data: { resetToken: null, resetTokenExpiry: null },
    });

    res.status(502).json({
      error: emailResult.error || 'Failed to deliver password reset email via SMTP. Check your SMTP credentials and server logs.',
      code: 'SMTP_DELIVERY_FAILED',
    });
    return;
  }

  await logAuditEvent('AUTH', 'FORGOT_PASSWORD_OTP_SENT', admin.id, { email: admin.email }, req);

  res.json({
    message: 'If an administrator account exists for that email address, a 6-digit verification code has been sent.',
  });
}

export async function verifyResetOtp(req: Request, res: Response): Promise<void> {
  const { email, otp } = verifyOtpSchema.parse(req.body);
  const normalizedEmail = email.toLowerCase().trim();

  const admin = await prisma.admin.findUnique({
    where: { email: normalizedEmail },
  });

  if (
    !admin ||
    !admin.resetToken ||
    !admin.resetTokenExpiry ||
    admin.resetTokenExpiry <= new Date() ||
    !safeHashEqual(admin.resetToken, otp)
  ) {
    res.status(400).json({ error: 'Invalid or expired verification OTP.' });
    return;
  }

  // Exchange the OTP immediately for a single-use short-lived reset token so OTP cannot be reused
  const resetSessionToken = crypto.randomBytes(32).toString('hex');
  const resetSessionExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

  await prisma.admin.update({
    where: { id: admin.id },
    data: {
      resetToken: hashResetSecret(resetSessionToken),
      resetTokenExpiry: resetSessionExpiry,
    },
  });

  await logAuditEvent('AUTH', 'FORGOT_PASSWORD_OTP_VERIFIED', admin.id, { email: admin.email }, req);

  res.json({
    verified: true,
    resetToken: resetSessionToken,
    message: 'Verification code accepted. Please choose your new password.',
  });
}

export async function resetPassword(req: Request, res: Response): Promise<void> {
  const { token, email, otp, newPassword } = resetPasswordSchema.parse(req.body);

  let admin = null;
  const now = new Date();

  if (token) {
    const tokenHash = hashResetSecret(token);
    admin = await prisma.admin.findFirst({
      where: {
        OR: [{ resetToken: tokenHash }, { resetToken: token }],
        resetTokenExpiry: { gt: now },
      },
    });
  } else if (email && otp) {
    const candidate = await prisma.admin.findUnique({
      where: { email: email.toLowerCase().trim() },
    });
    if (
      candidate &&
      candidate.resetTokenExpiry &&
      candidate.resetTokenExpiry > now &&
      safeHashEqual(candidate.resetToken, otp)
    ) {
      admin = candidate;
    }
  }

  if (!admin) {
    res.status(400).json({ error: 'Invalid or expired password reset verification.' });
    return;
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

  await logAuditEvent('AUTH', 'PASSWORD_RESET_SUCCESS', admin.id, { email: admin.email }, req);

  res.json({ message: 'Password has been reset successfully. You may now sign in with your new password.' });
}

export async function logout(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (req.admin) {
    await logAuditEvent('AUTH', 'LOGOUT', req.admin.id, { email: req.admin.email }, req);
  }
  res.json({ message: 'Logged out successfully' });
}

const updateAdminProfileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').optional(),
  email: z.string().email('Valid email is required').optional(),
  phone: z.string().nullable().optional(),
  avatarUrl: z.string().nullable().optional(),
});

export async function updateAdminProfile(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.admin) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  const { name, email, phone, avatarUrl } = updateAdminProfileSchema.parse(req.body);

  if (email && email.toLowerCase().trim() !== req.admin.email.toLowerCase().trim()) {
    const existing = await prisma.admin.findUnique({
      where: { email: email.toLowerCase().trim() },
    });
    if (existing && existing.id !== req.admin.id) {
      res.status(400).json({ error: 'Email address is already in use by another account' });
      return;
    }
  }

  const updatedAdmin = await prisma.admin.update({
    where: { id: req.admin.id },
    data: {
      ...(name ? { name: name.trim() } : {}),
      ...(email ? { email: email.toLowerCase().trim() } : {}),
      ...(phone !== undefined ? { phone: phone ? phone.trim() : null } : {}),
      ...(avatarUrl !== undefined ? { avatarUrl } : {}),
    },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      avatarUrl: true,
      lastLogin: true,
      createdAt: true,
    },
  });

  await logAuditEvent('AUTH', 'UPDATE_ADMIN_PROFILE', req.admin.id, { updated: { name, email, phone } }, req);

  const token = jwt.sign(
    { id: updatedAdmin.id, email: updatedAdmin.email, name: updatedAdmin.name },
    ENV.JWT_SECRET,
    { expiresIn: '7d' }
  );

  res.json({
    message: 'Admin profile updated successfully',
    admin: updatedAdmin,
    token,
  });
}

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters'),
});

export async function changePassword(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.admin) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  const { currentPassword, newPassword } = changePasswordSchema.parse(req.body);

  const admin = await prisma.admin.findUnique({
    where: { id: req.admin.id },
  });

  if (!admin) {
    res.status(404).json({ error: 'Admin account not found' });
    return;
  }

  const isCurrentValid = await bcrypt.compare(currentPassword, admin.passwordHash);
  if (!isCurrentValid) {
    res.status(400).json({ error: 'Current password is incorrect. Please verify and try again.' });
    return;
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);

  await prisma.admin.update({
    where: { id: admin.id },
    data: { passwordHash },
  });

  await logAuditEvent('AUTH', 'CHANGE_PASSWORD', admin.id, { email: admin.email }, req);

  res.json({ message: 'Password has been changed successfully.' });
}

export async function uploadAdminAvatar(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.admin) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  const file = req.file;
  if (!file) {
    res.status(400).json({ error: 'No image file uploaded' });
    return;
  }

  const avatarUrl = `/uploads/${file.filename}`;

  const updatedAdmin = await prisma.admin.update({
    where: { id: req.admin.id },
    data: { avatarUrl },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      avatarUrl: true,
    },
  });

  await logAuditEvent('AUTH', 'UPDATE_ADMIN_AVATAR', req.admin.id, { avatarUrl }, req);

  res.json({
    message: 'Profile photo uploaded successfully',
    avatarUrl,
    admin: updatedAdmin,
  });
}

