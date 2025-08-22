// src/auth/options.ts
import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { eq } from "drizzle-orm";

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) return null;

        const db = await getDb();

        // Drizzle query (no raw SQL string)
        const rows = await db
          .select({
            admin_id: schema.admins.adminId,
            username: schema.admins.username,
            email: schema.admins.email,
            password: schema.admins.password,
            profile_img: schema.admins.profileImg,
          })
          .from(schema.admins)
          .where(eq(schema.admins.username, credentials.username))
          .limit(1);

        const admin = rows[0];
        if (!admin) return null;

        const ok = await bcrypt.compare(credentials.password, admin.password);
        if (!ok) return null;

        // profile_img is longtext JSON default '[]'
        let image: string | null = null;
        try {
          const profileImgStr = Array.isArray(admin.profile_img)
            ? JSON.stringify(admin.profile_img)
            : admin.profile_img;
          const arr = profileImgStr ? JSON.parse(profileImgStr) : [];
          image = Array.isArray(arr) && arr.length ? String(arr[0]) : null;
        } catch {
          image = null;
        }

        // No role column? set it explicitly.
        return {
          id: admin.admin_id,
          name: admin.username,
          email: admin.email,
          image,
          role: "admin" as const,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role ?? "admin"; // comes from authorize()
      }
      return token;
    },
    async session({ session, token }) {
      // token.sub is the user id
      (session.user as any).adminId = token.sub;
      (session.user as any).role = token.role ?? "admin";
      return session;
    },
  },
  pages: { signIn: "/login" },
};
