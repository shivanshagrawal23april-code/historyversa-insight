import { Router } from "express";
import { z } from "zod";
import { prisma } from "../prisma.js";
import { requireAuth } from "../auth/middleware.js";
import { streamChatCompletion, systemPromptFor } from "../services/ai.service.js";

const router = Router();

router.use(requireAuth);

router.get("/sessions", async (req, res, next) => {
  try {
    const items = await prisma.chatSession.findMany({
      where: { userId: req.user!.sub },
      orderBy: { updatedAt: "desc" },
      take: 100,
    });
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

router.post("/sessions", async (req, res, next) => {
  try {
    const { title, mode } = z
      .object({
        title: z.string().max(120).optional(),
        mode: z.enum(["STUDENT", "RESEARCH", "EXPLORER"]).default("RESEARCH"),
      })
      .parse(req.body ?? {});
    const s = await prisma.chatSession.create({
      data: { userId: req.user!.sub, title: title ?? "New conversation", mode },
    });
    res.status(201).json(s);
  } catch (err) {
    next(err);
  }
});

router.get("/sessions/:id/messages", async (req, res, next) => {
  try {
    const session = await prisma.chatSession.findFirst({
      where: { id: req.params.id, userId: req.user!.sub },
      include: { messages: { orderBy: { createdAt: "asc" } } },
    });
    if (!session) return res.status(404).json({ error: "not_found" });
    res.json({ session, messages: session.messages });
  } catch (err) {
    next(err);
  }
});

router.delete("/sessions/:id", async (req, res, next) => {
  try {
    await prisma.chatSession.deleteMany({
      where: { id: req.params.id, userId: req.user!.sub },
    });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// Streaming chat via SSE
router.post("/sessions/:id/messages", async (req, res, next) => {
  try {
    const { content } = z.object({ content: z.string().trim().min(1).max(4000) }).parse(req.body);
    const session = await prisma.chatSession.findFirst({
      where: { id: req.params.id, userId: req.user!.sub },
      include: { messages: { orderBy: { createdAt: "asc" }, take: 40 } },
    });
    if (!session) return res.status(404).json({ error: "not_found" });

    // Persist user message
    await prisma.chatMessage.create({
      data: { sessionId: session.id, role: "USER", content },
    });

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders?.();

    const history = [
      { role: "system" as const, content: systemPromptFor(session.mode) },
      ...session.messages.map((m) => ({
        role: (m.role === "USER" ? "user" : m.role === "ASSISTANT" ? "assistant" : "system") as
          | "user"
          | "assistant"
          | "system",
        content: m.content,
      })),
      { role: "user" as const, content },
    ];

    let assistantText = "";
    try {
      for await (const chunk of streamChatCompletion(history)) {
        assistantText += chunk;
        res.write(`data: ${JSON.stringify({ delta: chunk })}\n\n`);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "stream_error";
      res.write(`data: ${JSON.stringify({ error: message })}\n\n`);
    }

    if (assistantText.trim().length > 0) {
      await prisma.chatMessage.create({
        data: { sessionId: session.id, role: "ASSISTANT", content: assistantText },
      });
      // Auto-title from first user message
      if (session.title === "New conversation") {
        await prisma.chatSession.update({
          where: { id: session.id },
          data: { title: content.slice(0, 60), updatedAt: new Date() },
        });
      } else {
        await prisma.chatSession.update({
          where: { id: session.id },
          data: { updatedAt: new Date() },
        });
      }
    }

    res.write("data: [DONE]\n\n");
    res.end();
  } catch (err) {
    next(err);
  }
});

export default router;
