import { Router } from "express";
import { z } from "zod";
import { prisma } from "../prisma.js";
import { requireAuth } from "../auth/middleware.js";

const router = Router();

router.get("/", requireAuth, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.sub },
      include: { profile: true, organization: true },
    });
    if (!user) return res.status(404).json({ error: "not_found" });
    res.json({
      id: user.id,
      email: user.email,
      role: user.role,
      profile: user.profile,
      organization: user.organization,
    });
  } catch (err) {
    next(err);
  }
});

router.patch("/", requireAuth, async (req, res, next) => {
  try {
    const body = z
      .object({
        fullName: z.string().min(1).max(120).optional(),
        jobTitle: z.string().max(120).optional(),
        region: z.string().max(120).optional(),
        preferredLanguage: z.string().max(10).optional(),
        bio: z.string().max(500).optional(),
        avatarUrl: z.string().url().max(500).optional(),
      })
      .parse(req.body);
    const profile = await prisma.profile.update({
      where: { userId: req.user!.sub },
      data: body,
    });
    res.json(profile);
  } catch (err) {
    next(err);
  }
});

export default router;
