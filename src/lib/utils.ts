import { createCn } from "cn/config"

// Class-name merging that knows our own theme names (globals.css), so that
// "text-question" counts as a font size and "rounded-panel" as a radius, not as colours.
export const cn = createCn({
  extend: {
    theme: {
      text: ["question"],
      radius: ["control", "card", "panel", "pill"],
      shadow: ["edge", "edge-pressed", "card"],
    },
  },
})
