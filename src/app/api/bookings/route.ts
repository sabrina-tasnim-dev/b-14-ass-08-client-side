import { headers } from "next/headers"
import { ObjectId } from "mongodb"
import { auth, db } from "@/lib/auth"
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

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/

function isValidDate(value: string): boolean {
  if (!DATE_PATTERN.test(value)) return false

  const parsed = new Date(`${value}T00:00:00Z`)
  if (Number.isNaN(parsed.getTime())) return false
  if (parsed.toISOString().slice(0, 10) !== value) return false

  const today = new Date().toISOString().slice(0, 10)
  return value >= today
}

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

export async function GET() {
  try {
    const session = await auth.api.getSession({ headers: await headers() })

    if (!session) {
      return Response.json(
        { message: "You must be signed in to view your bookings." },
        { status: 401 },
      )
    }

    const docs = await bookingCollection
      .find({ userId: session.user.id })
      .sort({ createdAt: -1 })
      .toArray()

    return Response.json(docs.map(toBooking))
  } catch (error) {
    console.error(error)
    return Response.json(
      { message: "Failed to load bookings." },
      { status: 500 },
    )
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth.api.getSession({ headers: await headers() })

    if (!session) {
      return Response.json(
        { message: "You must be signed in to book a studio." },
        { status: 401 },
      )
    }

    const body = await request.json().catch(() => null)

    const studioId =
      typeof body?.studioId === "string" ? body.studioId.trim() : ""
    const date = typeof body?.date === "string" ? body.date.trim() : ""
    const startTime =
      typeof body?.startTime === "string" ? body.startTime.trim() : ""
    const endTime = typeof body?.endTime === "string" ? body.endTime.trim() : ""

    if (!studioId || !date || !startTime || !endTime) {
      return Response.json(
        { message: "Studio, date, start time and end time are required." },
        { status: 400 },
      )
    }

    if (!ObjectId.isValid(studioId)) {
      return Response.json({ message: "Invalid studio." }, { status: 400 })
    }

    if (!isValidDate(date)) {
      return Response.json(
        { message: "Choose a valid booking date (today or later)." },
        { status: 400 },
      )
    }

    if (!TIME_PATTERN.test(startTime) || !TIME_PATTERN.test(endTime)) {
      return Response.json(
        { message: "Enter valid start and end times." },
        { status: 400 },
      )
    }

    if (endTime <= startTime) {
      return Response.json(
        { message: "End time must be later than start time." },
        { status: 400 },
      )
    }

    const studio = await db
      .collection("studio")
      .findOne({ _id: new ObjectId(studioId) })

    if (!studio) {
      return Response.json({ message: "Studio not found." }, { status: 404 })
    }

    const overlap = await bookingCollection.findOne({
      studioId,
      date,
      status: { $ne: "Cancelled" },
      startTime: { $lt: endTime },
      endTime: { $gt: startTime },
    })

    if (overlap) {
      return Response.json(
        {
          message:
            "This studio is already booked for the selected time. Please choose another slot.",
        },
        { status: 409 },
      )
    }

    const doc = {
      userId: session.user.id,
      studioId,
      date,
      startTime,
      endTime,
      status: "Pending" as const,
      createdAt: new Date().toISOString(),
    }

    const result = await bookingCollection.insertOne({
      _id: new ObjectId(),
      ...doc,
    })

    return Response.json(
      { id: result.insertedId.toString(), ...doc },
      { status: 201 },
    )
  } catch (error) {
    console.error(error)
    return Response.json(
      { message: "Failed to create booking." },
      { status: 500 },
    )
  }
}
