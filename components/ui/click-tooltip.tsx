"use client"

import * as React from "react"
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip"

// Tooltip that also opens on click/tap (in addition to hover and keyboard
// focus). Touch and pen taps toggle it, while mouse clicks keep it open.
// Used for ability descriptions in /pokedex and /champions.
function ClickTooltip({
  children,
  content,
  contentClassName,
  triggerClassName,
  side,
}: {
  children: React.ReactNode
  content: React.ReactNode
  contentClassName?: string
  triggerClassName?: string
  side?: React.ComponentProps<typeof TooltipContent>["side"]
}) {
  const [open, setOpen] = React.useState(false)
  const pointerTypeRef = React.useRef<string>("mouse")

  return (
    <Tooltip open={open} onOpenChange={setOpen}>
      <TooltipTrigger
        closeOnClick={false}
        className={triggerClassName}
        onPointerDown={(e: React.PointerEvent) => {
          pointerTypeRef.current = e.pointerType || "mouse"
        }}
        onClick={(e: React.MouseEvent) => {
          const pointerType = pointerTypeRef.current || (e.nativeEvent as PointerEvent)?.pointerType || "mouse"
          if (pointerType === "touch" || pointerType === "pen") {
            setOpen((prev) => !prev)
          } else {
            setOpen(true)
          }
        }}
      >
        {children}
      </TooltipTrigger>
      <TooltipContent className={contentClassName} side={side}>
        {content}
      </TooltipContent>
    </Tooltip>
  )
}

export { ClickTooltip }
