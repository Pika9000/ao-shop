import { getAdminAuth } from "../../../../lib/admin-auth"

export async function GET() {
  const auth = await getAdminAuth()
  return Response.json({
    success: true,
    data: {
      authenticated: Boolean(auth.user),
      user: auth.user,
    },
  })
}
