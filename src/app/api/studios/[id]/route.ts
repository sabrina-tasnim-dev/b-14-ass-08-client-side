import { ObjectId } from "mongodb"
import { db } from "@/lib/auth"
import { getAuthUser } from "@/lib/api-auth"

async function authorizeStudioOwner(id: string, action: "update" | "delete") {
  const user = await getAuthUser()

  if (!user) {
    return {
      error: Response.json(
        { message: `You must be signed in to ${action} a studio.` },
        { status: 401 },
      ),
    }
  }

  if (!ObjectId.isValid(id)) {
    return {
      error: Response.json({ message: "Studio not found." }, { status: 404 }),
    }
  }

  const studio = await db
    .collection("studio")
    .findOne({ _id: new ObjectId(id) })

  if (!studio) {
    return {
      error: Response.json({ message: "Studio not found." }, { status: 404 }),
    }
  }

  if (studio.userId !== user.id) {
    return {
      error: Response.json(
        { message: `You can only ${action} your own studios.` },
        { status: 403 },
      ),
    }
  }

  return { user, studio }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params
    const authResult = await authorizeStudioOwner(id, "update")

    if ("error" in authResult) {
      return authResult.error
    }

    const body = await request.json().catch(() => null)

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return Response.json(
        { message: "Invalid studio data." },
        { status: 400 },
      )
    }

    const updateFields = Object.fromEntries(
      Object.entries(body as Record<string, unknown>).filter(
        ([key, value]) =>
          key !== "_id" &&
          key !== "id" &&
          key !== "userId" &&
          key !== "createdAt" &&
          value !== undefined,
      ),
    )

    if (Object.keys(updateFields).length === 0) {
      return Response.json(
        { message: "No studio fields provided to update." },
        { status: 400 },
      )
    }

    const updated = await db
      .collection("studio")
      .findOneAndUpdate(
        { _id: new ObjectId(id), userId: authResult.user.id },
        { $set: updateFields },
        { returnDocument: "after" },
      )

    if (!updated) {
      return Response.json({ message: "Studio not found." }, { status: 404 })
    }

    return Response.json({ ...updated, id: updated._id.toString() })
  } catch (error) {
    console.error(error)
    return Response.json(
      { message: "Failed to update studio." },
      { status: 500 },
    )
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params
    const authResult = await authorizeStudioOwner(id, "delete")

    if ("error" in authResult) {
      return authResult.error
    }

    const result = await db
      .collection("studio")
      .deleteOne({ _id: new ObjectId(id), userId: authResult.user.id })

    if (!result.deletedCount) {
      return Response.json({ message: "Studio not found." }, { status: 404 })
    }

    return Response.json({ id, deleted: true })
  } catch (error) {
    console.error(error)
    return Response.json(
      { message: "Failed to delete studio." },
      { status: 500 },
    )
  }
}
