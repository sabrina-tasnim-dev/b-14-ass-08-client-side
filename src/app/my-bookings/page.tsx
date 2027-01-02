import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { MyBookings } from "@/components/bookings/my-bookings"
import { getAuthUser } from "@/lib/api-auth"

export const metadata: Metadata = {
  title: "My Bookings | StudioSpace",
  description: "View and manage your studio bookings on StudioSpace.",
}

export default async function MyBookingsPage() {
  const user = await getAuthUser()

  if (!user) {
    redirect("/auth/sign-in")
  }

  return <MyBookings />
}
