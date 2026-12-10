import { NextResponse } from "next/server";
import { getAuthUserId } from "@/lib/get-auth-user";
import { prisma } from "@/lib/prisma";

export type AdminAuthResult =
  | {
      user: {
        id: string;
        name: string | null;
        email: string | null;
        role: "ADMIN";
      };
      status: 200;
      error: null;
    }
  | {
      user: null;
      status: 401 | 403;
      error: string;
    };

export async function getAdminAuth(): Promise<AdminAuthResult> {
  const userId = await getAuthUserId();
  if (!userId) {
    return {
      user: null,
      status: 401,
      error: "Vui lòng đăng nhập để tiếp tục.",
    };
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, email: true, role: true },
  });

  if (!user || user.role !== "ADMIN") {
    return {
      user: null,
      status: 403,
      error: "Bạn không có quyền truy cập chức năng này.",
    };
  }

  return {
    user: { ...user, role: "ADMIN" },
    status: 200,
    error: null,
  };
}

export async function requireAdmin() {
  const auth = await getAdminAuth();
  if (auth.user) return null;

  return NextResponse.json(
    {
      success: false,
      error: auth.error,
      message: auth.error,
      code: auth.status === 401 ? "UNAUTHORIZED" : "FORBIDDEN",
    },
    { status: auth.status },
  );
}
