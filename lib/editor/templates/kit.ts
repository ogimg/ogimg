import {
  createDesign,
  createImage,
  createMark,
  createShape,
  createText,
  defaultBackdrop,
} from '../create'
import { framedHeight } from '../frames'
import type { GalleryId } from '../gallery'
import { clearGlass } from '../glass'
import { samples } from '../samples'
import type {
  ArtworkId,
  Backdrop,
  Design,
  Glass,
  ImageLayer,
  Layer,
  MarkId,
  ShapeLayer,
  TextLayer,
} from '../types'

export type TemplateGroup =
  | 'Launch'
  | 'Code'
  | 'Data'
  | 'Writing'
  | 'Portfolio'
  | 'Glass'
  | 'Art'

export type Template = {
  id: string
  name: string
  group: TemplateGroup
  design: Design
}

/** Text is placed by its aligned edge and top, then measured when it loads. */
export const text = (
  value: string,
  x: number,
  y: number,
  size: number,
  patch: Partial<TextLayer> = {},
) =>
  createText({ text: value, x, y, size, name: value.split('\n')[0], ...patch })

export const icon = (
  mark: MarkId,
  x: number,
  y: number,
  size: number,
  color: string,
) =>
  createMark({
    mark,
    x: x + size / 2,
    y: y + size / 2,
    width: size,
    height: size,
    color,
  })

/** A sample picture. The clear ones bring their own shadows. */
export function picture(
  sample: keyof typeof samples,
  x: number,
  y: number,
  width: number,
  patch: Partial<ImageLayer> = {},
) {
  const layer = createImage({
    ...samples[sample],
    name: sample.charAt(0).toUpperCase() + sample.slice(1),
    x,
    y,
    width,
    radius: 0,
    shadow: 0,
    ...patch,
  })
  return { ...layer, height: patch.height ?? framedHeight(layer) }
}

/** A shape by its left top corner. */
export const block = (
  x: number,
  y: number,
  width: number,
  height: number,
  fill: string,
  patch: Partial<ShapeLayer> = {},
) =>
  createShape({
    x: x + width / 2,
    y: y + height / 2,
    width,
    height,
    fill,
    name: 'Block',
    ...patch,
  })

export const backdrop = (patch: Partial<Backdrop>): Backdrop => ({
  ...defaultBackdrop,
  ...patch,
})

/** A gallery photo behind everything. */
export const wall = (wallpaper: GalleryId) =>
  backdrop({ kind: 'wallpaper', wallpaper })

/** A painted scene, shown with its own brushwork. */
export const artwork = (
  scene: ArtworkId,
  ink: string,
  paper: string,
  patch: Partial<Backdrop> = {},
) =>
  backdrop({
    kind: 'scene',
    scene,
    density: 50,
    seed: 0,
    ...patch,
    effect: { ...defaultBackdrop.effect, kind: 'none', ink, paper },
  })

export const clear = (patch: Partial<Glass> = {}): Glass => ({
  ...clearGlass,
  ...patch,
})

export function template(
  id: string,
  name: string,
  group: TemplateGroup,
  look: Backdrop,
  layers: Layer[],
): Template {
  return {
    id,
    name,
    group,
    design: createDesign({ id, name, backdrop: look, layers }),
  }
}

export const caption: Partial<TextLayer> = {
  font: 'geist',
  weight: 400,
  tracking: -0.02,
  lineHeight: 1.3,
}
