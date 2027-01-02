
"use client"

import { useEffect, useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { CalendarDays, Clock, X } from "lucide-react"
import { toast } from "sonner"
import { authClient } from "@/lib/auth-client"
import type { Studio } from "@/types/studio"

function parseTimeToMinutes(value: string): number | null {
  const trimmed = value.trim()
  if (!trimmed) return null

  const match =
    /^(\d{1,2}):(\d{1,2})(?::\d{1,2})?(?:\s*([ap](?:\.?m\.?)?))?$/i.exec(
      trimmed
    )
  if (!match) return null

  const hours = Number(match[1])
  const minutes = Number(match[2])
  const meridiem = match[3] ? match[3].replace(/\./g, "").toUpperCase() : ""

  if (minutes > 59) return null

  if (meridiem) {
    if (hours < 1 || hours > 12) return null
    const normalizedHours = hours % 12 + (meridiem === "PM" ? 12 : 0)
    return normalizedHours * 60 + minutes
  }

  if (hours > 23) return null
  return hours * 60 + minutes
}

function formatHours(hours: number): string {
  return Number.isInteger(hours)
    ? String(hours)
    : String(Number(hours.toFixed(2)))
}

export default function BookingModal({ studio }: { studio: Studio }) {
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()
  const [isOpen, setIsOpen] = useState(false)
  const [date, setDate] = useState("")
  const [startTime, setStartTime] = useState("")
  const [endTime, setEndTime] = useState("")
  const [message, setMessage] = useState("")
  const [submitting, setSubmitting] = useState(false)

  const today = new Date().toISOString().split("T")[0]

  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false)
        setMessage("")
        setSubmitting(false)
      }
    }

    document.addEventListener("keydown", handleKeyDown)

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    return () => {
      document.removeEventListener("keydown", handleKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [isOpen])

  const startMinutes = parseTimeToMinutes(startTime)
  const endMinutes = parseTimeToMinutes(endTime)

  const isRangeInvalid =
    startMinutes !== null && endMinutes !== null && endMinutes <= startMinutes

  const totalHours =
    startMinutes !== null && endMinutes !== null && endMinutes > startMinutes
      ? (endMinutes - startMinutes) / 60
      : 0

  const totalPrice = totalHours * studio.hourlyRate

  const canContinue =
    Boolean(date) && Boolean(startTime) && Boolean(endTime) && totalHours > 0

  const closeModal = () => {
    setIsOpen(false)
    setMessage("")
    setSubmitting(false)
  }

  const handleOpenBooking = () => {
    if (isPending) return
    if (!session?.user) {
      toast.error("Please sign in to book a studio.")
      router.push("/auth/sign-in")
      return
    }
    setIsOpen(true)
  }

  const handleBooking = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (!canContinue || submitting) return

    if (!session?.user) {
      closeModal()
      router.push("/auth/sign-in")
      return
    }

    setSubmitting(true)

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studioId: studio.id, date, startTime, endTime }),
      })

      if (res.status === 401) {
        closeModal()
        toast.error("Please sign in to book a studio.")
        router.push("/auth/sign-in")
        return
      }

      const data = await res.json().catch(() => null)

      if (!res.ok) {
        const errorMessage =
          (typeof data?.message === "string" && data.message) ||
          "Failed to create booking."
        setMessage(errorMessage)
        toast.error(errorMessage)
        return
      }

      toast.success("Booking confirmed!", {
        description: `${studio.title} — ${date}, ${startTime} – ${endTime}`,
      })

      closeModal()
      router.push("/my-bookings")
    } catch {
      const errorMessage = "Something went wrong. Please try again."
      setMessage(errorMessage)
      toast.error(errorMessage)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <button
        onClick={handleOpenBooking}
        className="w-full rounded-md bg-foreground px-5 py-3 text-sm font-semibold text-background transition-opacity hover:opacity-80"
      >
        Book This Studio
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm"
          onClick={closeModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="booking-title"
            className="my-auto w-full max-w-lg rounded-xl border border-border bg-background p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6 flex items-start justify-between">
              <div>
                <h2 id="booking-title" className="text-xl font-semibold">
                  Book Your Studio
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {studio.title}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                aria-label="Close booking modal"
                className="rounded-md p-2 hover:bg-muted"
              >
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={handleBooking} className="space-y-5">
              <div>
                <label htmlFor="booking-date" className="mb-2 block text-sm font-medium">
                  Booking Date
                </label>

                <div className="relative">
                  <CalendarDays className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                  <input
                    id="booking-date"
                    type="date"
                    min={today}
                    value={date}
                    onChange={(e) => {
                      setDate(e.target.value)
                      setMessage("")
                    }}
                    required
                    className="w-full rounded-md border border-input bg-background py-3 pl-10 pr-3 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="start-time" className="mb-2 block text-sm font-medium">
                    Start Time
                  </label>

                  <div className="relative">
                    <Clock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                    <input
                      id="start-time"
                      type="time"
                      value={startTime}
                      onChange={(e) => {
                        setStartTime(e.target.value)
                        setMessage("")
                      }}
                      required
                      className="w-full rounded-md border border-input bg-background py-3 pl-10 pr-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="end-time" className="mb-2 block text-sm font-medium">
                    End Time
                  </label>

                  <div className="relative">
                    <Clock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                    <input
                      id="end-time"
                      type="time"
                      value={endTime}
                      onChange={(e) => {
                        setEndTime(e.target.value)
                        setMessage("")
                      }}
                      required
                      className="w-full rounded-md border border-input bg-background py-3 pl-10 pr-2 text-sm"
                    />
                  </div>
                </div>
              </div>

              {isRangeInvalid && (
                <p className="text-sm text-destructive">
                  End time must be later than start time.
                </p>
              )}

              <div className="rounded-lg bg-muted p-4">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    ${studio.hourlyRate} × {formatHours(totalHours)} hours
                  </span>
                  <span>${totalPrice.toFixed(2)}</span>
                </div>

                <div className="mt-3 flex justify-between border-t border-border pt-3 font-semibold">
                  <span>Estimated Total</span>
                  <span>${totalPrice.toFixed(2)}</span>
                </div>

                <p className="mt-2 text-xs text-muted-foreground">
                  Security deposit: ${studio.securityDeposit ?? 0}
                </p>
              </div>

              {message && (
                <p role="status" className="rounded-md bg-muted p-3 text-sm">
                  {message}
                </p>
              )}

              <button
                type="submit"
                disabled={!canContinue || submitting}
                className="w-full rounded-md bg-foreground px-5 py-3 text-sm font-semibold text-background disabled:cursor-not-allowed disabled:opacity-40"
              >
                {submitting ? "Booking..." : "Continue"}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
