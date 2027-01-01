import { ObjectId } from "mongodb"
import { notFound } from "next/navigation"

import StudioDetails from "@/components/studios/studio-details"

type StudioDetailsPageProps = {
  params: Promise<{ id: string }>
}

export default async function StudioDetailsPage({
  params,
}: StudioDetailsPageProps) {
  const { id } = await params

  if (!ObjectId.isValid(id)) {
    notFound()
  }

  return <StudioDetails id={id} />
}
