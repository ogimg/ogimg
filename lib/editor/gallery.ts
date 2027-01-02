/** Public artwork is stored by name so a saved design never needs an upload. */
export const gallery = {
  'citron-orbit': 'Citron Orbit',
  'plum-haze': 'Plum Haze',
  'ember-slot': 'Ember Slot',
  'ultra-step': 'Ultra Step',
  'marigold-mesh': 'Marigold Mesh',
  'chrome-mist': 'Chrome Mist',
  quicksilver: 'Quicksilver',
  'blue-steel': 'Blue Steel',
  'pearl-pressure': 'Pearl Pressure',
  'mercury-rain': 'Mercury Rain',
  'ember-fault': 'Ember Fault',
  'violet-fan': 'Violet Fan',
  'persimmon-vortex': 'Persimmon Vortex',
  'acid-shift': 'Acid Shift',
  'solar-bend': 'Solar Bend',
  'peach-veil': 'Peach Veil',
  'violet-prism': 'Violet Prism',
  'ink-swell': 'Ink Swell',
  'glacier-fold': 'Glacier Fold',
  afterglow: 'Afterglow',
  'silver-inlet': 'Silver Inlet',
  'firefly-bend': 'Firefly Bend',
  'snow-signal': 'Snow Signal',
  'moon-tide': 'Moon Tide',
  'apricot-surf': 'Apricot Surf',
  'reeded-poppies': 'Reeded Poppies',
  'poppy-drift': 'Poppy Drift',
  'buttercup-air': 'Buttercup Air',
  'lotus-hour': 'Lotus Hour',
  'sea-glass': 'Sea Glass',
  'summer-rush': 'Summer Rush',
}
export type GalleryId = keyof typeof gallery
export const galleryIds = Object.keys(gallery) as GalleryId[]
export const galleryGroups: { title: string; ids: GalleryId[] }[] = [
  {
    title: 'Abstract',
    ids: [
      'citron-orbit',
      'plum-haze',
      'ember-slot',
      'ultra-step',
      'marigold-mesh',
      'chrome-mist',
      'solar-bend',
      'peach-veil',
      'violet-prism',
      'ink-swell',
      'glacier-fold',
      'reeded-poppies',
    ],
  },
  {
    title: 'Liquid metal',
    ids: ['quicksilver', 'blue-steel', 'pearl-pressure', 'mercury-rain'],
  },
  {
    title: 'Pixel & grain',
    ids: ['ember-fault', 'violet-fan', 'persimmon-vortex', 'acid-shift'],
  },
  {
    title: 'Landscapes',
    ids: [
      'afterglow',
      'silver-inlet',
      'firefly-bend',
      'snow-signal',
      'moon-tide',
      'apricot-surf',
      'sea-glass',
      'summer-rush',
    ],
  },
  { title: 'Botanical', ids: ['poppy-drift', 'buttercup-air', 'lotus-hour'] },
]
export const isGallery = (id: string): id is GalleryId =>
  Object.hasOwn(gallery, id)
export const galleryPath = (id: GalleryId, thumbnail = false) =>
  `/wallpapers/${thumbnail ? 'thumbs/' : ''}${id}.webp`
