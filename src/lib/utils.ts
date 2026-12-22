import { createCn } from "cn/config"

// Class-name merging that knows our own theme names (globals.css), so that
// "text-question" counts as a font size and "shadow-edge" as a shadow, not as colours.
export const cn = createCn({
  extend: {
    theme: {
      text: ["question"],
      radius: ["control", "card", "pill"],
      shadow: ["edge", "edge-pressed", "card"],
    },
  },
})
