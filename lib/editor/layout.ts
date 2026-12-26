import type { Design, TextLayout } from './types'

// Each preset is a single undoable edit. All positions remain draggable.
export function arrangeImage(design: Design, layout: 'split' | 'stack') {
  const { x, y, align, size, markSize, subtitleSize, textWidth } = design
  const beforeScreenshot: TextLayout = design.beforeScreenshot ?? {
    x,
    y,
    align,
    size,
    markSize,
    subtitleSize,
    textWidth,
  }
  const wide = design.width / design.height > 2.5
  // Reserve the top third for text, including when the upload is a tall phone capture.
  const maxScale = Math.floor(
    54 * Math.max(1, (design.screenshotRatio * design.height) / design.width),
  )
  const placement: Partial<Design> =
    layout === 'split'
      ? {
          x: 6,
          y: 47,
          align: 'left',
          textWidth: 35,
          size: 62,
          markSize: 56,
          subtitleSize: 26,
          imageX: 70,
          imageY: 50,
          imageSize: 50,
        }
      : {
          x: 50,
          y: 18,
          align: 'center',
          textWidth: 86,
          size: wide ? 42 : 58,
          markSize: wide ? 38 : 52,
          subtitleSize: wide ? 18 : 26,
          imageX: 50,
          imageY: 65,
          imageSize:
            design.width <= design.height ? Math.min(84, maxScale) : 52,
        }
  return { ...placement, tilt: 0, beforeScreenshot }
}

export function addScreenshot(
  design: Design,
  screenshot: string,
  screenshotRatio: number,
) {
  const image = { screenshot, screenshotRatio }
  if (design.screenshot) return image
  if (!design.title && !design.subtitle && design.mark === 'none') {
    return { ...image, imageX: 50, imageY: 50, imageSize: 78, tilt: 0 }
  }
  return {
    ...arrangeImage(
      { ...design, ...image },
      design.width > design.height ? 'split' : 'stack',
    ),
    ...image,
  }
}

export function frameBounds(
  design: Design,
  image: { width: number; height: number },
) {
  const { width, height, frame, imageSize, imageX, imageY } = design
  const bar = frame === 'plain' ? 0 : (38 * width) / 1200
  const ratio = image.width / image.height
  const w = (Math.min(width, (height - bar) * ratio) * imageSize) / 100
  return {
    x: (width * imageX) / 100,
    y: (height * imageY) / 100,
    width: w,
    height: w / ratio + bar,
    bar,
  }
}
