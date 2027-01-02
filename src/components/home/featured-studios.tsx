"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowRight, Building2, TriangleAlert } from "lucide-react"

import { API_BASE_URL } from "@/lib/api"
import type { Studio } from "@/types/studio"
import { StudioCard } from "@/components/studios/studio-card"
import { Section, SectionHeading } from "@/components/home/section"
import { Button, buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

type StudioPayload = Omit<Studio, "id"> & {
  id?: string
  _id?: string
}

export function FeaturedStudios() {
  const [studios, setStudios] = useState<Studio[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    const fetchFeaturedStudios = async () => {
      setLoading(true)
      setError("")

      try {
        const res = await fetch(`${API_BASE_URL}/studios`, {
          signal: controller.signal,
        })

        if (!res.ok) {
          throw new Error("Failed to fetch studios")
        }

        const data: StudioPayload[] = await res.json()

        const formattedStudios: Studio[] = data
          .map((studio) => ({
            ...studio,
            id: studio.id ?? studio._id ?? "",
          }))
          .sort(
            (a, b) =>
              new Date(b.createdAt || 0).getTime() -
              new Date(a.createdAt || 0).getTime(),
          )
          .slice(0, 6)

        setStudios(formattedStudios)
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return
        setError("Failed to load featured studios.")
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    fetchFeaturedStudios()

    return () => controller.abort()
  }, [attempt])

  const refetch = () => setAttempt((current) => current + 1)

  return (
    <Section>
      <div className="mb-10 flex flex-col gap-4 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">
        <SectionHeading
          title="Featured Creative Spaces"
          description="Hand-picked studios loved by creators."
        />
        <Link
          href="/studios"
          className={buttonVariants({ variant: "outline" })}
        >
          Explore All Studios
          <ArrowRight />
        </Link>
      </div>

      {loading ? (
        <div
          role="status"
          aria-label="Loading featured studios"
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="flex flex-col overflow-hidden rounded-xl border border-border bg-card"
            >
              <Skeleton className="aspect-[4/3] w-full rounded-none" />
              <div className="flex flex-col gap-3 p-4">
                <div className="flex items-center justify-between gap-3">
                  <Skeleton className="h-5 w-2/3" />
                  <Skeleton className="h-4 w-10" />
                </div>
                <Skeleton className="h-4 w-1/2" />
                <div className="mt-2 flex items-center justify-between gap-3 pt-2">
                  <Skeleton className="h-6 w-20" />
                  <Skeleton className="h-8 w-28" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div
          role="alert"
          className="flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-border px-6 py-16 text-center sm:py-20"
        >
          <div className="flex size-12 items-center justify-center rounded-full bg-muted">
            <TriangleAlert className="size-5 text-muted-foreground" />
          </div>
          <div className="flex flex-col gap-1.5">
            <p className="text-base font-semibold text-foreground">{error}</p>
            <p className="max-w-sm text-sm text-muted-foreground">
              Something went wrong while fetching featured studios. Please try
              again.
            </p>
          </div>
          <Button variant="outline" onClick={refetch}>
            Try Again
          </Button>
        </div>
      ) : studios.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-border px-6 py-16 text-center sm:py-20">
          <div className="flex size-12 items-center justify-center rounded-full bg-muted">
            <Building2 className="size-5 text-muted-foreground" />
          </div>
          <div className="flex flex-col gap-1.5">
            <p className="text-base font-semibold text-foreground">
              No featured studios available yet
            </p>
            <p className="max-w-sm text-sm text-muted-foreground">
              Check back soon or explore all spaces as new studios are added.
            </p>
          </div>
          <Link
            href="/studios"
            className={buttonVariants({ variant: "outline" })}
          >
            Explore Studios
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {studios.map((studio) => (
            <StudioCard key={studio.id} studio={studio} />
          ))}
        </div>
      )}
    </Section>
  )
}
