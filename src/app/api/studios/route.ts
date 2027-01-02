import { headers } from "next/headers"
import { auth, db } from "@/lib/auth"
import { getAuthUser } from "@/lib/api-auth"

export async function GET() {
  try {
    const session = await auth.api.getSession({ headers: await headers() })

    if (!session) {
      return Response.json(
        { message: "You must be signed in to view your studios." },
        { status: 401 },
      )
    }

    const docs = await db
      .collection("studio")
      .find({ userId: session.user.id })
      .sort({ createdAt: -1 })
      .toArray()

    return Response.json(
      docs.map((doc) => ({ ...doc, id: doc._id.toString() })),
    )
  } catch (error) {
    console.error(error)
    return Response.json(
      { message: "Failed to load studios." },
      { status: 500 },
    )
  }
}

export async function POST(request: Request) {
  try {
    const user = await getAuthUser()

    if (!user) {
      return Response.json(
        { message: "You must be signed in to create a studio." },
        { status: 401 },
      )
    }

    const body = await request.json().catch(() => null)

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return Response.json(
        { message: "Invalid studio data." },
        { status: 400 },
      )
    }

    const result = await db.collection("studio").insertOne({
      ...body,
      userId: user.id,
      createdAt: new Date(),
    })

    return Response.json(result, { status: 201 })
  } catch (error) {
    console.error(error)
    return Response.json(
      { message: "Failed to create studio." },
      { status: 500 },
    )
  }
}
