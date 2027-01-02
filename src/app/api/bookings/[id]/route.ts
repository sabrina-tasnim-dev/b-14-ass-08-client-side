import { ObjectId } from "mongodb"
import { db } from "@/lib/auth"
import { getAuthUser } from "@/lib/api-auth"
import type { Booking, BookingStatus } from "@/types/booking"

type BookingDoc = {
  _id: ObjectId
  userId: string
  studioId: string
  date: string
  startTime: string
  endTime: string
  status: BookingStatus
  createdAt: string
}

const bookingCollection = db.collection<BookingDoc>("booking")

function toBooking(doc: BookingDoc): Booking {
  return {
    id: doc._id.toString(),
    userId: doc.userId,
    studioId: doc.studioId,
    date: doc.date,
    startTime: doc.startTime,
    endTime: doc.endTime,
    status: doc.status,
    createdAt: doc.createdAt,
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getAuthUser()

    if (!user) {
      return Response.json(
        { message: "You must be signed in to cancel a booking." },
        { status: 401 },
      )
    }

    const { id } = await params

    if (!ObjectId.isValid(id)) {
      return Response.json({ message: "Booking not found." }, { status: 404 })
    }

    const body = await request.json().catch(() => null)
    if (
      body !== null &&
      typeof body === "object" &&
      "status" in body &&
      body.status !== "Cancelled"
    ) {
      return Response.json(
        { message: "Only pending bookings can be cancelled." },
        { status: 400 },
      )
    }

    const booking = await bookingCollection.findOne({ _id: new ObjectId(id) })

    if (!booking) {
      return Response.json({ message: "Booking not found." }, { status: 404 })
    }

    if (booking.userId !== user.id) {
      return Response.json(
        { message: "You can only cancel your own bookings." },
        { status: 403 },
      )
    }

    if (booking.status !== "Pending") {
      return Response.json(
        { message: "Only pending bookings can be cancelled." },
        { status: 400 },
      )
    }

    const updated = await bookingCollection.findOneAndUpdate(
      {
        _id: new ObjectId(id),
        userId: user.id,
        status: "Pending",
      },
      {
        $set: { status: "Cancelled" },
      },
      { returnDocument: "after" },
    )

    if (!updated) {
      return Response.json(
        { message: "Only pending bookings can be cancelled." },
        { status: 409 },
      )
    }

    return Response.json(toBooking(updated))
  } catch (error) {
    console.error(error)
    return Response.json(
      { message: "Failed to cancel booking." },
      { status: 500 },
    )
  }
}
