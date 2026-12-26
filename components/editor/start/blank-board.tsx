/**
 * Guides on a canvas that is still empty: a fine grid with a cross at every
 * fourth line. It covers the white paper on screen and is never exported.
 */
export const BlankBoard = () => (
  <svg
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 size-full rounded-[inherit] bg-panel text-foreground"
  >
    <defs>
      <pattern
        id="board-grid"
        x="50%"
        y="50%"
        width="24"
        height="24"
        patternUnits="userSpaceOnUse"
      >
        <path
          d="M24 0H0V24"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.055"
        />
      </pattern>
      <pattern
        id="board-cross"
        width="96"
        height="96"
        x="50%"
        y="50%"
        patternUnits="userSpaceOnUse"
      >
        <path
          d="M0 0h6M0 0v6M96 0h-6M96 0v6M0 96h6M0 96v-6M96 96h-6M96 96v-6"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.3"
        />
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill="url(#board-grid)" />
    <rect width="100%" height="100%" fill="url(#board-cross)" />
  </svg>
)
