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
        // Off is a dark, hollow track, so it never looks as "lit" as on.
        // 32 × 56 px with a 48 px tall touch area (PRD R-71). Position and label show the state, not only colour.
        "peer group/switch relative inline-flex h-8 w-14 shrink-0 items-center rounded-full transition-colors outline-none after:absolute after:-inset-x-1 after:-inset-y-2 data-checked:bg-primary data-unchecked:bg-black/40 data-unchecked:shadow-[inset_0_0_0_2px_var(--color-line)] data-disabled:cursor-not-allowed data-disabled:opacity-50",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="pointer-events-none block size-6 rounded-full bg-white transition-transform data-checked:translate-x-7 data-unchecked:translate-x-1 data-unchecked:bg-fog"
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
