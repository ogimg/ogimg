/**
 * Drafting paper on a canvas that is still empty. It is moved by half a cell, so
 * the edge of the page does not cut through a row of crosses. It is only on
 * screen and is never exported.
 */
export const BlankBoard = () => (
  <span
    aria-hidden
    className="sheet pointer-events-none absolute inset-0 rounded-[inherit] bg-panel [--sheet-y:48px]"
  />
)
