"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Switch as SwitchPrimitive } from "radix-ui"

function Switch({
  className,
  size = "default",
  ...props
}: React.ComponentProps<typeof SwitchPrimitive.Root> & {
  size?: "sm" | "default"
}) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size}
      className={cn(
        // 32 × 56 px with a 48 px tall touch area (PRD R-71). Position and label show the state, not only colour.
        "peer group/switch relative inline-flex h-8 w-14 shrink-0 items-center rounded-full border-2 border-ink transition-colors outline-none after:absolute after:-inset-x-1 after:-inset-y-2 data-checked:bg-primary data-unchecked:bg-line data-disabled:cursor-not-allowed data-disabled:opacity-50",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="pointer-events-none block size-6 rounded-full border-2 border-ink bg-white transition-transform data-checked:translate-x-6 data-unchecked:translate-x-0.5"
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
