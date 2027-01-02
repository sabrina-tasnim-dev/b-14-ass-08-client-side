import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { MyStudioListings } from "@/components/studios/my-studio-listings"
import { getAuthUser } from "@/lib/api-auth"

export const metadata: Metadata = {
  title: "My Studio Listings | StudioSpace",
  description: "View and manage the creative spaces you list on StudioSpace.",
}

export default async function MyListingsPage() {
  const user = await getAuthUser()

  if (!user) {
    redirect("/auth/sign-in")
  }

  return <MyStudioListings />
}
