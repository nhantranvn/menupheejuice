import type { PrismaClient } from "@prisma/client";
import { UserRole } from "@prisma/client";
import { hashPassword, normalizeUsername } from "@/lib/password-auth";

function firstValue(value: string | undefined, fallback: string) {
  return value?.split(/[,\s;]+/).find(Boolean) ?? fallback;
}

export function getAdminCredentialsConfig() {
  return {
    email: firstValue(process.env.ADMIN_EMAIL, "admin@example.com"),
    username: normalizeUsername(process.env.ADMIN_USERNAME ?? "admin"),
    password: process.env.ADMIN_PASSWORD ?? "Nhan@#123",
    name: process.env.ADMIN_NAME ?? "Quan tri vien",
  };
}

export async function ensureAdminCredentialsUser(prisma: PrismaClient) {
  const config = getAdminCredentialsConfig();
  const passwordHash = hashPassword(config.password);

  const existingByUsername = await prisma.user.findUnique({
    where: { username: config.username },
    select: { id: true },
  });

  if (existingByUsername) {
    await prisma.user.update({
      where: { id: existingByUsername.id },
      data: {
        email: config.email,
        name: config.name,
        role: UserRole.ADMIN,
        passwordHash,
      },
    });
    return;
  }

  const existingByEmail = await prisma.user.findUnique({
    where: { email: config.email },
    select: { id: true },
  });

  if (existingByEmail) {
    await prisma.user.update({
      where: { id: existingByEmail.id },
      data: {
        username: config.username,
        name: config.name,
        role: UserRole.ADMIN,
        passwordHash,
      },
    });
    return;
  }

  await prisma.user.create({
    data: {
      email: config.email,
      username: config.username,
      name: config.name,
      role: UserRole.ADMIN,
      passwordHash,
    },
  });
}
