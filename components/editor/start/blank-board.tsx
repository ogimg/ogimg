/**
 * Drafting paper on a canvas that is still empty. It covers the white paper on
 * screen and is never exported.
 */
export const BlankBoard = () => (
  <span
    aria-hidden
    className="sheet pointer-events-none absolute inset-0 rounded-[inherit] bg-panel [--sheet-y:0px]"
  />
)
