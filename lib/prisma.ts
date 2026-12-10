import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

function getPrismaDatasourceUrl(): string | undefined {
  const rawUrl = process.env.DATABASE_URL?.trim();

  if (!rawUrl) {
    return undefined;
  }

  if (process.env.VERCEL || process.env.NODE_ENV === "production") {
    try {
      const parsed = new URL(rawUrl);

      if (
        (parsed.protocol === "postgres:" || parsed.protocol === "postgresql:") &&
        parsed.hostname !== "localhost" &&
        parsed.hostname !== "127.0.0.1"
      ) {
        if (!parsed.searchParams.has("connection_limit")) {
          parsed.searchParams.set("connection_limit", "1");
        }

        if (!parsed.searchParams.has("pool_timeout")) {
          parsed.searchParams.set("pool_timeout", "20");
        }

        return parsed.toString();
      }
    } catch {
      return rawUrl;
    }
  }

  return rawUrl;
}

function createPrismaClient() {
  if (globalForPrisma.prisma) {
    return globalForPrisma.prisma;
  }

  const datasourceUrl = getPrismaDatasourceUrl();
  const client = new PrismaClient({
    ...(datasourceUrl ? { datasourceUrl } : {}),
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

  globalForPrisma.prisma = client;

  return client;
}

let prismaClient: PrismaClient | undefined;

export const prisma = new Proxy({} as PrismaClient, {
  get(_target, property, receiver) {
    prismaClient ??= createPrismaClient();
    return Reflect.get(prismaClient, property, receiver);
  },
});
