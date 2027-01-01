import Link from "next/link"
import { SearchX } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"

export function StudioNotFound() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-border px-6 py-16 text-center sm:py-20">
      <div className="flex size-12 items-center justify-center rounded-full bg-muted">
        <SearchX className="size-5 text-muted-foreground" />
      </div>
      <div className="flex flex-col gap-1.5">
        <p className="text-base font-semibold text-foreground">
          Studio not found
        </p>
        <p className="max-w-sm text-sm text-muted-foreground">
          The studio you are looking for does not exist or has been removed.
        </p>
      </div>
      <Link href="/studios" className={buttonVariants({ variant: "outline" })}>
        Browse Studios
      </Link>
    </div>
  )
}
