import argon2 from "argon2";
import { prisma } from "../src/prisma.js";

async function main() {
  const email = process.env.SEED_ADMIN_EMAIL ?? "admin@historyversa.com";
  const password = process.env.SEED_ADMIN_PASSWORD ?? "changeme12345";
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log("Admin already exists:", email);
    return;
  }
  const passwordHash = await argon2.hash(password);
  await prisma.user.create({
    data: {
      email,
      passwordHash,
      role: "ADMIN",
      emailVerified: true,
      profile: { create: { fullName: "HistoryVersa Admin" } },
    },
  });
  console.log("Seeded admin:", email, "/", password);
}

main().finally(() => prisma.$disconnect());
