import type { NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { ensureAdminCredentialsUser, getAdminCredentialsConfig } from "@/lib/admin-credentials";
import { prisma } from "@/lib/prisma";
import { normalizeUsername, verifyPassword } from "@/lib/password-auth";

const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

const authConfig = {
  trustHost: true,
  pages: {
    signIn: "/admin/login",
  },
  providers: [
    ...(googleClientId && googleClientSecret
      ? [
          Google({
            clientId: googleClientId,
            clientSecret: googleClientSecret,
            allowDangerousEmailAccountLinking: true,
          }),
        ]
      : []),
    Credentials({
      id: "credentials",
      name: "Tài khoản nội bộ",
      credentials: {
        username: { label: "Tên đăng nhập", type: "text" },
        password: { label: "Mật khẩu", type: "password" },
      },
      async authorize(credentials) {
        const username = typeof credentials?.username === "string" ? normalizeUsername(credentials.username) : "";
        const password = typeof credentials?.password === "string" ? credentials.password : "";
        const adminCredentials = getAdminCredentialsConfig();

        if (!username || !password) {
          return null;
        }

        if (username === adminCredentials.username) {
          await ensureAdminCredentialsUser(prisma);
        }

        const user = await prisma.user.findUnique({
          where: { username },
          select: {
            id: true,
            username: true,
            passwordHash: true,
            role: true,
            name: true,
            email: true,
            image: true,
          },
        });

        if (!user?.passwordHash || !verifyPassword(password, user.passwordHash)) {
          return null;
        }

        return {
          id: user.id,
          name: user.name ?? user.username ?? "Nguoi dung",
          email: user.email,
          image: user.image,
          role: user.role,
        };
      },
    }),
  ],
} satisfies NextAuthConfig;

export default authConfig;
