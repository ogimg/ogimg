/** Turns rows of text into one path. Each `#` is a pixel, one unit wide. */
export const pixelPath = (rows: readonly string[]) =>
  rows
    .flatMap((row, y) =>
      [...row.matchAll(/#+/g)].map(
        ({ 0: run, index }) => `M${index} ${y}h${run.length}v1h-${run.length}z`,
      ),
    )
    .join('')
