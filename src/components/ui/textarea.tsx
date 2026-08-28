import * as React from "react"

import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "file:text-foreground placeholder:text-muted-foreground/50 selection:bg-primary/20 selection:text-primary-foreground",
        "border-input flex min-h-16 w-full min-w-0 rounded-xl border bg-transparent px-3.5 py-2",
        "text-sm text-foreground shadow-xs",
        "transition-all duration-200 outline-none",
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
        "focus-visible:border-primary/40 focus-visible:ring-primary/15 focus-visible:ring-[3px]",
        "hover:border-border/80",
        "dark:bg-input/30",
        "aria-invalid:border-destructive/60 aria-invalid:ring-destructive/15",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
