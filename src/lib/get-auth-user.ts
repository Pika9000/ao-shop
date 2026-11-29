import { cookies } from "next/headers";
import { getUserIdFromToken } from "@/lib/jwt";

// Lấy userId của người dùng đang đăng nhập
export async function getAuthUserId(): Promise<string | null> {
  try {
    const cookieStore = await cookies();

    const token = cookieStore.get("auth_token")?.value;

    if (!token) {
      return null;
    }

    const userId = await getUserIdFromToken(token);

    return userId;
  } catch {
    return null;
  }
}
