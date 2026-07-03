import { Router } from "express";
import { z } from "zod";
import { prisma } from "../prisma.js";
import { requireAuth, requireRole } from "../auth/middleware.js";
import { sendEmail } from "../services/email.service.js";

const router = Router();

const demoSchema = z.object({
  fullName: z.string().trim().min(1).max(120),
  workEmail: z.string().trim().email().max(255),
  organization: z.string().trim().min(1).max(200),
  role: z.string().trim().min(1).max(120),
  region: z.string().trim().min(1).max(120),
  researchInterest: z.string().trim().min(3).max(1000),
  preferredTime: z.string().trim().max(120).optional(),
  message: z.string().trim().max(2000).optional(),
});

router.post("/", async (req, res, next) => {
  try {
    const data = demoSchema.parse(req.body);
    const created = await prisma.demoRequest.create({ data });
    // Fire-and-forget notification
    sendEmail({
      to: "team@historyversa.com",
      subject: `New demo request — ${created.organization}`,
      text: `Name: ${created.fullName}\nEmail: ${created.workEmail}\nOrg: ${created.organization}\nRole: ${created.role}\nRegion: ${created.region}\nInterest: ${created.researchInterest}`,
    }).catch(() => {});
    res.status(201).json({ id: created.id });
  } catch (err) {
    next(err);
  }
});

router.get("/admin", requireAuth, requireRole("ADMIN"), async (_req, res, next) => {
  try {
    const items = await prisma.demoRequest.findMany({
      orderBy: { createdAt: "desc" },
      take: 500,
    });
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

router.patch("/admin/:id/status", requireAuth, requireRole("ADMIN"), async (req, res, next) => {
  try {
    const { status } = z
      .object({ status: z.enum(["NEW", "CONTACTED", "QUALIFIED", "CLOSED"]) })
      .parse(req.body);
    const updated = await prisma.demoRequest.update({
      where: { id: req.params.id },
      data: { status },
    });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

export default router;
