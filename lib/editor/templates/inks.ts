import { artwork, icon, type Template, template } from './kit'
import { line, title } from './originals'

/** Light, dots and squares in one ink, with a mark and a name. */
export const inks: Template[] = [
  template('marlow', 'Marlow', 'Art', artwork('petals', '#ff5d4a', '#fff8f3'), [
    icon('clover', 84, 248, 80, '#3d0f0a'),
    title('Marlow', 184, 236, 96, { color: '#3d0f0a' }),
    line('Perfume from small rooms', 85, 352, { color: '#3d0f0a' }),
  ]),
  template(
    'patchwork',
    'Patchwork',
    'Art',
    artwork('mosaic', '#4527e0', '#f4f2ff', { seed: 2 }),
    [
      icon('steps', 84, 84, 70, '#170a5c'),
      title('Small pieces,\none product', 84, 352, 92, {
        weight: 580,
        lineHeight: 1,
        color: '#170a5c',
      }),
    ],
  ),
  template(
    'marimba',
    'Marimba',
    'Art',
    artwork('beads', '#ffb52e', '#170d03', { clear: 'left' }),
    [
      title('Marimba', 84, 236, 104, {
        font: 'syne',
        weight: 700,
        color: '#fff3dc',
      }),
      line('Rhythm for beginners', 86, 362, { color: '#ffdca0' }),
    ],
  ),
  template('harbor', 'Harbor', 'Art', artwork('tubes', '#0b63f6', '#f2f8ff'), [
    icon('moon', 84, 88, 72, '#06265c'),
    title('Harbor', 176, 74, 90, { color: '#06265c' }),
    line('Backups that run at night', 85, 186, { color: '#06265c' }),
  ]),
  template(
    'afterhours',
    'Afterhours',
    'Art',
    artwork('petals', '#9a86ff', '#0c0a1c', { seed: 1 }),
    [
      title('After\nhours', 84, 168, 150, {
        font: 'instrument',
        weight: 400,
        tracking: -0.03,
        lineHeight: 0.92,
        color: '#f4f1ff',
      }),
      line('A late radio show', 88, 462, { color: '#cfc6ff' }),
    ],
  ),
  template(
    'kiln',
    'Kiln',
    'Art',
    artwork('mosaic', '#ff6a35', '#190b07', { seed: 5 }),
    [
      title('kiln 3.0', 84, 232, 112, {
        font: 'mono',
        weight: 500,
        tracking: -0.06,
        color: '#fff0e8',
      }),
      line('Builds that finish before lunch', 88, 364, { color: '#ffc7b0' }),
    ],
  ),
  template(
    'abacus',
    'Abacus',
    'Art',
    artwork('beads', '#0c6b47', '#eaf6df', { seed: 1.6, clear: 'left' }),
    [
      icon('hourglass', 84, 90, 64, '#0a3323'),
      title('Count what\ncounts', 84, 356, 96, {
        weight: 580,
        lineHeight: 0.98,
        color: '#0a3323',
      }),
    ],
  ),
  template(
    'choir',
    'Choir',
    'Art',
    artwork('tubes', '#ff7fd0', '#1a0716', { seed: 2.6 }),
    [
      title('Choir', 84, 74, 128, {
        font: 'bricolage',
        weight: 700,
        color: '#ffeaf8',
      }),
      line('Many voices, one document', 89, 214, { color: '#ffb9e4' }),
    ],
  ),
]
