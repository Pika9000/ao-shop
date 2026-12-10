import { type NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import {prisma} from "@/lib/prisma";
import { loginSchema } from "@/lib/validators/auth.validator";
import { verifyLoginCredentials } from "@/services/auth.service";

export const authOptions: NextAuthOptions = {
  // Kết nối NextAuth với Prisma
  adapter: PrismaAdapter(prisma),

  // Các phương thức đăng nhập
  providers: [
    // 1. Đăng nhập bằng Google
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),

    // 2. Đăng nhập bằng Email và Password
    CredentialsProvider({
      name: "Email và mật khẩu",

      credentials: {
        email: {
          label: "Email",
          type: "email",
        },

        password: {
          label: "Mật khẩu",
          type: "password",
        },
      },

      async authorize(credentials) {
        // Kiểm tra dữ liệu đầu vào
        const parsed = loginSchema.safeParse(credentials);

        if (!parsed.success) {
          return null;
        }

        // Kiểm tra email và mật khẩu
        const user = await verifyLoginCredentials(parsed.data);

        if (!user) {
          return null;
        }

        // Trả về thông tin người dùng cho NextAuth
        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        };
      },
    }),
  ],

  // CredentialsProvider yêu cầu JWT strategy
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 24,
  },

  // Trang đăng nhập
  pages: {
    signIn: "/login",
  },

  // Callback xử lý session
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
      }
      if (!token.role && token.sub) {
        const dbUser = await prisma.user.findUnique({
          where: { id: token.sub },
          select: { role: true },
        });
        token.role = dbUser?.role ?? "USER";
      }
      return token;
    },

    async session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
        session.user.role = token.role ?? "USER";
      }

      return session;
    },
  },

  secret: process.env.NEXTAUTH_SECRET,
};
