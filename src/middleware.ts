import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

function getJwtSecret(): Uint8Array | null {
  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    return null;
  }

  return new TextEncoder().encode(secret);
}

export async function middleware(request: NextRequest) {
  const token = request.cookies.get("auth_token")?.value;
  const secret = getJwtSecret();

  const isAuthenticated = await (async () => {
    if (!token || !secret) {
      return false;
    }

    try {
      await jwtVerify(token, secret, {
        algorithms: ["HS256"],
      });

      return true;
    } catch {
      return false;
    }
  })();

  if (isAuthenticated) {
    return NextResponse.next();
  }

  const loginUrl = new URL("/login", request.url);

  loginUrl.searchParams.set(
    "callbackUrl",
    request.nextUrl.pathname + request.nextUrl.search
  );

  return NextResponse.redirect(loginUrl);
}

// shortcut: allow guest access to /cart for cookie cart & MoMo redirect callback, re-enable once full JWT login flow is required
export const config = {
  matcher: [
    "/account/:path*",
    "/checkout/:path*",
    "/orders/:path*",
  ],
};
