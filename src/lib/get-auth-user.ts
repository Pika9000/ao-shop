import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";

// Lấy userId của người dùng đang đăng nhập bằng NextAuth
export async function getAuthUserId(): Promise<string | null> {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return null;
    }

    return session.user.id;
  } catch (error) {
    console.error("Lỗi lấy thông tin người dùng:", error);
    return null;
  }
}
