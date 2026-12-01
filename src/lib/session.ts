import { getServerSession } from "next-auth/next";

import { authOptions } from "@/lib/auth-options";

export async function getCurrentUserId(): Promise<string> {
  const session = await getServerSession(authOptions);

  const userId = session?.user?.id;

  if (!userId) {
    throw new Error("UNAUTHORIZED");
  }

  return userId;
}