import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { Slot } from "radix-ui"

// Petit Pas button: 2 px ink border, 4 px bottom edge, at least 48 px tall (PRD R-71, SDD section 17).
// Variant names stay the same as shadcn's, so the dialog and sheet keep working.
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-control font-bold whitespace-nowrap select-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
  {
    variants: {
      variant: {
        default: "edge bg-primary text-primary-foreground hover:bg-[#5f2fd8]",
        secondary: "edge bg-secondary text-secondary-foreground hover:bg-[#ffd25e]",
        outline: "edge bg-white text-foreground hover:bg-accent",
        ghost: "border-2 border-transparent text-foreground hover:bg-lilac-tint",
        destructive: "edge bg-ink text-white hover:bg-[#3a2d55]",
        link: "text-primary underline underline-offset-4 hover:no-underline",
      },
      size: {
        default: "min-h-12 px-5 text-base",
        sm: "min-h-12 px-4 text-sm",
        lg: "min-h-14 px-6 text-lg",
        xs: "min-h-12 px-3 text-sm",
        icon: "size-12",
        "icon-xs": "size-12",
        "icon-sm": "size-12",
        "icon-lg": "size-14",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
