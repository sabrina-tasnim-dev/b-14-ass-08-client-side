import { cookies } from "next/headers"
import { verifyJWT } from "better-auth/crypto"
import { auth, db } from "@/lib/auth"

type SessionJwtPayload = {
  session?: { id?: unknown; token?: unknown }
  user?: { id?: unknown }
}

const JWT_COOKIE_NAMES = [
  "better-auth.session_data",
  "__Secure-better-auth.session_data",
  "__Host-better-auth.session_data",
]

function readJwtToken(requestCookies: { name: string; value: string }[]): string | null {
  for (const name of JWT_COOKIE_NAMES) {
    const direct = requestCookies.find((cookie) => cookie.name === name)
    if (direct?.value) return direct.value

    const chunks = requestCookies
      .filter(
        (cookie) =>
          cookie.name.startsWith(`${name}.`) &&
          /^\d+$/.test(cookie.name.slice(name.length + 1)),
      )
      .sort(
        (a, b) =>
          Number(a.name.slice(name.length + 1)) -
          Number(b.name.slice(name.length + 1)),
      )

    if (chunks.length > 0) return chunks.map((cookie) => cookie.value).join("")
  }

  return null
}

export async function getAuthUser(): Promise<{ id: string } | null> {
  const cookieStore = await cookies()
  const token = readJwtToken(cookieStore.getAll())

  if (!token) return null

  let payload: SessionJwtPayload | null
  try {
    const { secret } = await auth.$context
    payload = await verifyJWT<SessionJwtPayload>(token, secret)
  } catch {
    return null
  }

  if (
    !payload ||
    typeof payload.user?.id !== "string" ||
    typeof payload.session?.token !== "string"
  ) {
    return null
  }

  const session = await db
    .collection("session")
    .findOne({ token: payload.session.token }, { projection: { _id: 1 } })

  if (!session) return null

  return { id: payload.user.id }
}
