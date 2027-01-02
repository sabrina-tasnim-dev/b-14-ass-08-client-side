import { ObjectId } from "mongodb"
import { db } from "@/lib/auth"
import { getAuthUser } from "@/lib/api-auth"

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getAuthUser()

    if (!user) {
      return Response.json(
        { message: "You must be signed in to delete a studio." },
        { status: 401 },
      )
    }

    const { id } = await params

    if (!ObjectId.isValid(id)) {
      return Response.json({ message: "Studio not found." }, { status: 404 })
    }

    const studio = await db
      .collection("studio")
      .findOne({ _id: new ObjectId(id) })

    if (!studio) {
      return Response.json({ message: "Studio not found." }, { status: 404 })
    }

    if (studio.userId !== user.id) {
      return Response.json(
        { message: "You can only delete your own studios." },
        { status: 403 },
      )
    }

    const result = await db
      .collection("studio")
      .deleteOne({ _id: new ObjectId(id), userId: user.id })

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
