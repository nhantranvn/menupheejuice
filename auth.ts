import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import authConfig from "@/auth.config";
import { prisma } from "@/lib/prisma";

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

const adminEmails = new Set(
  (process.env.ADMIN_EMAIL ?? "")
    .split(/[,\s;]+/)
    .map((email) => normalizeEmail(email))
    .filter(Boolean),
);

const isBuildPhase = process.env.NEXT_PHASE === "phase-production-build";
const shouldUseDatabase = !isBuildPhase && Boolean(process.env.DATABASE_URL);

export const { auth, handlers, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: shouldUseDatabase ? PrismaAdapter(prisma) : undefined,
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "credentials") {
        return true;
      }

      if (!user.email) {
        return false;
      }

      const email = normalizeEmail(user.email);

      if (adminEmails.has(email)) {
        try {
          await prisma.user.upsert({
            where: { email },
            update: {
              role: "ADMIN",
              name: user.name ?? undefined,
              image: user.image ?? undefined,
            },
            create: {
              email,
              name: user.name ?? "",
              image: user.image,
              role: "ADMIN",
            },
          });
        } catch (error) {
          if (process.env.NODE_ENV !== "production") {
            console.warn("Admin user upsert skipped: database unavailable.", error);
          }
        }
      }

      return true;
    },
    async jwt({ token, user, trigger, session }) {
      const tokenEmail = typeof token.email === "string" ? normalizeEmail(token.email) : null;

      if (user?.id) {
        token.sub = user.id;
      }

      if (user?.role) {
        token.role = user.role;
      }

      if (user?.name) {
        token.name = user.name;
      }

      if (user?.image) {
        token.picture = user.image;
      }

      if (user?.email) {
        const email = normalizeEmail(user.email);
        token.email = email;

        if (adminEmails.has(email)) {
          token.role = "ADMIN";
          token.sub = token.sub ?? email;
        }

        try {
          const existingUser = shouldUseDatabase
            ? await prisma.user.findUnique({
                where: { email },
                select: { id: true, role: true, name: true, email: true, image: true },
              })
            : null;

          if (existingUser) {
            token.sub = existingUser.id;
            token.role = existingUser.role;
            token.name = existingUser.name;
            token.email = existingUser.email;
            token.picture = existingUser.image;
          }
        } catch (error) {
          if (process.env.NODE_ENV !== "production") {
            console.warn("Auth user lookup skipped: database unavailable.", error);
          }
        }
      }

      if (trigger === "update" && session?.user) {
        token.name = session.user.name;
        token.picture = session.user.image;
      }

      if (!token.sub && tokenEmail) {
        try {
          const currentUser = shouldUseDatabase
            ? await prisma.user.findUnique({
                where: { email: tokenEmail },
                select: { id: true, role: true },
              })
            : null;

          if (currentUser) {
            token.sub = currentUser.id;
            token.role = currentUser.role;
          } else if (adminEmails.has(tokenEmail)) {
            token.sub = tokenEmail;
            token.role = "ADMIN";
          }
        } catch (error) {
          if (adminEmails.has(tokenEmail)) {
            token.sub = tokenEmail;
            token.role = "ADMIN";
          } else if (process.env.NODE_ENV !== "production") {
            console.warn("Auth fallback used after DB lookup failed.", error);
          }
        }
      }

      token.role = (token.role as "ADMIN" | "CUSTOMER" | undefined) ?? "CUSTOMER";

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        const tokenEmail = typeof token.email === "string" ? normalizeEmail(token.email) : null;
        const isAdmin = tokenEmail ? adminEmails.has(tokenEmail) : false;

        session.user.id =
          typeof token.sub === "string" && token.sub
            ? token.sub
            : isAdmin && tokenEmail
              ? tokenEmail
              : "";
        session.user.role = (token.role as "ADMIN" | "CUSTOMER" | undefined) ?? (isAdmin ? "ADMIN" : "CUSTOMER");
        session.user.email = token.email ?? session.user.email ?? null;
        session.user.name = token.name ?? session.user.name;
        session.user.image = (token.picture as string | null | undefined) ?? session.user.image;
      }

      return session;
    },
  },
});
