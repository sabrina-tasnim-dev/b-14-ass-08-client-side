import Link from "next/link"
import { ArrowLeft, Compass, SearchX } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"

export default function NotFound() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-2xl flex-col items-center justify-center gap-5 rounded-xl border border-dashed border-border bg-card px-6 py-16 text-center sm:py-20">
        <div className="flex size-12 items-center justify-center rounded-full bg-muted">
          <SearchX className="size-5 text-muted-foreground" />
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            404 — Page Not Found
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            We couldn&apos;t find that space
          </h1>
          <p className="max-w-md text-sm text-muted-foreground">
            The page you&apos;re looking for may have moved, been removed, or
            never existed on StudioSpace.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <Link href="/" className={buttonVariants()}>
            <ArrowLeft />
            Back to Home
          </Link>
          <Link
            href="/studios"
            className={buttonVariants({ variant: "outline" })}
          >
            <Compass />
            Explore Studios
          </Link>
        </div>
      </div>
    </main>
  )
}
