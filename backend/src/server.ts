import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import pinoHttp from "pino-http";
import { env } from "./env.js";
import authRoutes from "./routes/auth.routes.js";
import usersRoutes from "./routes/users.routes.js";
import demoRoutes from "./routes/demo.routes.js";
import chatRoutes from "./routes/chat.routes.js";

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: env.FRONTEND_ORIGIN.split(",").map((s) => s.trim()),
    credentials: true,
  }),
);
app.use(express.json({ limit: "128kb" }));
app.use(pinoHttp({ autoLogging: { ignore: (req) => req.url === "/health" } }));

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30 });
const publicLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 20 });

app.get("/health", (_req, res) => res.json({ ok: true }));

app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/me", usersRoutes);
app.use("/api/demo-requests", publicLimiter, demoRoutes);
app.use("/api/chat", chatRoutes);

// Global error handler
app.use(
  (
    err: unknown,
    _req: express.Request,
    res: express.Response,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    _next: express.NextFunction,
  ) => {
    const anyErr = err as { name?: string; issues?: unknown; message?: string };
    if (anyErr?.name === "ZodError") {
      return res.status(400).json({ error: "validation_error", issues: anyErr.issues });
    }
    console.error(err);
    res.status(500).json({ error: "server_error" });
  },
);

const port = Number(env.PORT);
app.listen(port, () => {
  console.log(`HistoryVersa API listening on :${port}`);
});
