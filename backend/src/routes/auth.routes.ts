import { Router } from "express";
import argon2 from "argon2";
import { z } from "zod";
import { prisma } from "../prisma.js";
import { generateRefreshToken, hashToken, signAccessToken } from "../auth/jwt.js";
import { sendEmail } from "../services/email.service.js";
import { env } from "../env.js";

const router = Router();

const signupSchema = z.object({
  email: z.string().email().max(255),
  password: z.string().min(8).max(128),
  fullName: z.string().min(1).max(120),
});

const signinSchema = z.object({
  email: z.string().email().max(255),
  password: z.string().min(1).max(128),
});

function publicUser(u: {
  id: string;
  email: string;
  role: string;
  profile: { fullName: string; avatarUrl: string | null } | null;
}) {
  return {
    id: u.id,
    email: u.email,
    role: u.role,
    fullName: u.profile?.fullName ?? "",
    avatarUrl: u.profile?.avatarUrl ?? null,
  };
}

async function issueTokens(userId: string, email: string, role: string) {
  const accessToken = signAccessToken({ sub: userId, email, role });
  const rt = generateRefreshToken();
  await prisma.refreshToken.create({
    data: { userId, tokenHash: rt.hash, expiresAt: rt.expiresAt },
  });
  return { accessToken, refreshToken: rt.raw };
}

router.post("/signup", async (req, res, next) => {
  try {
    const { email, password, fullName } = signupSchema.parse(req.body);
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return res.status(409).json({ error: "email_taken" });

    const passwordHash = await argon2.hash(password);
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        profile: { create: { fullName } },
      },
      include: { profile: true },
    });

    const tokens = await issueTokens(user.id, user.email, user.role);
    res.status(201).json({ ...tokens, user: publicUser(user) });
  } catch (err) {
    next(err);
  }
});

router.post("/signin", async (req, res, next) => {
  try {
    const { email, password } = signinSchema.parse(req.body);
    const user = await prisma.user.findUnique({
      where: { email },
      include: { profile: true },
    });
    if (!user?.passwordHash) return res.status(401).json({ error: "invalid_credentials" });
    const ok = await argon2.verify(user.passwordHash, password);
    if (!ok) return res.status(401).json({ error: "invalid_credentials" });

    const tokens = await issueTokens(user.id, user.email, user.role);
    res.json({ ...tokens, user: publicUser(user) });
  } catch (err) {
    next(err);
  }
});

router.post("/refresh", async (req, res, next) => {
  try {
    const parsed = z.object({ refreshToken: z.string().min(1) }).parse(req.body);
    const hash = hashToken(parsed.refreshToken);
    const stored = await prisma.refreshToken.findUnique({
      where: { tokenHash: hash },
      include: { user: true },
    });
    if (!stored || stored.revokedAt || stored.expiresAt < new Date()) {
      return res.status(401).json({ error: "invalid_refresh" });
    }
    // Rotate
    await prisma.refreshToken.update({
      where: { id: stored.id },
      data: { revokedAt: new Date() },
    });
    const tokens = await issueTokens(stored.user.id, stored.user.email, stored.user.role);
    res.json(tokens);
  } catch (err) {
    next(err);
  }
});

router.post("/signout", async (req, res, next) => {
  try {
    const parsed = z.object({ refreshToken: z.string().optional() }).parse(req.body ?? {});
    if (parsed.refreshToken) {
      const hash = hashToken(parsed.refreshToken);
      await prisma.refreshToken.updateMany({
        where: { tokenHash: hash, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.post("/forgot-password", async (req, res, next) => {
  try {
    const { email } = z.object({ email: z.string().email() }).parse(req.body);
    const user = await prisma.user.findUnique({ where: { email } });
    // Always respond 200 to avoid user enumeration
    if (user) {
      const rt = generateRefreshToken();
      await prisma.passwordResetToken.create({
        data: {
          userId: user.id,
          tokenHash: rt.hash,
          expiresAt: new Date(Date.now() + 1000 * 60 * 60),
        },
      });
      const resetUrl = `${env.FRONTEND_ORIGIN}/auth/reset-password?token=${rt.raw}`;
      await sendEmail({
        to: user.email,
        subject: "Reset your HistoryVersa password",
        text: `Reset your password: ${resetUrl}\n\nThis link expires in 1 hour.`,
      });
    }
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.post("/reset-password", async (req, res, next) => {
  try {
    const { token, password } = z
      .object({ token: z.string().min(1), password: z.string().min(8).max(128) })
      .parse(req.body);
    const hash = hashToken(token);
    const stored = await prisma.passwordResetToken.findUnique({ where: { tokenHash: hash } });
    if (!stored || stored.usedAt || stored.expiresAt < new Date()) {
      return res.status(400).json({ error: "invalid_or_expired" });
    }
    const passwordHash = await argon2.hash(password);
    await prisma.$transaction([
      prisma.user.update({ where: { id: stored.userId }, data: { passwordHash } }),
      prisma.passwordResetToken.update({ where: { id: stored.id }, data: { usedAt: new Date() } }),
      prisma.refreshToken.updateMany({
        where: { userId: stored.userId, revokedAt: null },
        data: { revokedAt: new Date() },
      }),
    ]);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// Google OAuth — stub. Populate GOOGLE_CLIENT_ID/SECRET and wire arctic or passport later.
router.get("/google", (_req, res) => {
  res.status(501).json({ error: "google_oauth_not_configured" });
});

export default router;
