import type { GradientType, LitId } from '../editor/types'
import { studioShader } from './studio-shader'
import { wallpaperKit, wallpaperShaders } from './wallpaper-shader'

/**
 * One fragment shader per gradient style and per wallpaper, made of three
 * parts: the kit they all use, a `paint` function that answers with a color in
 * OKLab, and the finish that lays glass over it and makes it a screen color.
 *
 * Positions are artboard pixels. An export at three times the size is the
 * preview with more detail, not another picture.
 */

/** One triangle that covers the tile, and tells each pixel where it is. */
export const vertexShader = `#version 300 es
uniform vec4 u_tile;
out vec2 v_at;
const vec2 corners[3] = vec2[3](vec2(0.0, 0.0), vec2(2.0, 0.0), vec2(0.0, 2.0));

void main() {
  vec2 corner = corners[gl_VertexID];
  // The artboard counts down from the top, and the screen up from the bottom.
  v_at = u_tile.xy + u_tile.zw * vec2(corner.x, 1.0 - corner.y);
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}
`

const kit = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;

in vec2 v_at;
out vec4 result;

uniform vec2 u_board;      // The artboard, in pixels of its own.
uniform vec2 u_aspect;     // The same, with the short side as 1.
uniform float u_zoom;      // Screen pixels in one artboard pixel.
uniform sampler2D u_strip; // The colors as a smooth strip, see strip.ts.
uniform vec3 u_colors[8];
uniform vec2 u_spots[8];
uniform int u_count;
uniform vec3 u_ground;
uniform vec2 u_center;
uniform float u_angle;
uniform float u_seed;
uniform vec4 u_knobs;      // The settings of a style, in its own order.
uniform vec3 u_ribs;       // How strong, how many, and which way.
uniform float u_cell;
uniform vec4 u_grade;      // Brightness, tone, saturation and hue.

const float TAU = 6.28318530718;

/** From the middle out, in short sides, so a circle stays a circle. */
vec2 centered(vec2 uv) { return (uv - 0.5) * u_aspect; }

mat2 turn(float angle) {
  vec2 way = vec2(cos(angle), sin(angle));
  return mat2(way.x, way.y, -way.y, way.x);
}

/** Where a seed starts in the endless plane of noise. */
vec2 wander(float seed) { return 40.0 * vec2(sin(seed * 5.1), cos(seed * 3.3)); }

uint stir(ivec2 cell) {
  uint h = uint(cell.x) * 0x9E3779B1u ^ uint(cell.y) * 0x85EBCA77u;
  h = (h ^ (h >> 15)) * 0xC2B2AE3Du;
  h = (h ^ (h >> 13)) * 0x27D4EB2Fu;
  return h ^ (h >> 16);
}

/** A number from 0 to 1 for each whole square, the same one every time. */
float hash(vec2 cell) {
  return float(stir(ivec2(floor(cell))) >> 8) / 16777215.0;
}

/** Each corner of the grid leans its own way. */
vec2 lean(ivec2 corner) {
  float way = float(stir(corner) >> 12) * (TAU / 1048576.0);
  return vec2(cos(way), sin(way));
}

/** The grid lies at an angle, so no edge of a board runs along its lines. */
const mat2 laid = mat2(1.18, 0.86, -0.86, 1.18);

/** Smooth hills: the height, and how steep they are to the right and down. */
vec3 hills(vec2 p) {
  p = laid * p;
  ivec2 cell = ivec2(floor(p));
  vec2 f = fract(p);
  vec2 blend = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  vec2 rate = 30.0 * f * f * (f - 1.0) * (f - 1.0);
  vec2 ga = lean(cell), gb = lean(cell + ivec2(1, 0));
  vec2 gc = lean(cell + ivec2(0, 1)), gd = lean(cell + ivec2(1, 1));
  float a = dot(ga, f), b = dot(gb, f - vec2(1.0, 0.0));
  float c = dot(gc, f - vec2(0.0, 1.0)), d = dot(gd, f - 1.0);
  float top = mix(a, b, blend.x), low = mix(c, d, blend.x);
  vec2 slope = mix(mix(ga, gb, blend.x), mix(gc, gd, blend.x), blend.y);
  slope += rate * vec2(mix(b - a, d - c, blend.y), low - top);
  return 1.75 * vec3(mix(top, low, blend.y), slope * laid);
}

float noise(vec2 p) { return hills(p).x; }

/** Hills on hills, each layer half as high and about twice as fine. */
float layered(vec2 p, int layers) {
  float sum = 0.0, height = 0.5;
  for (int i = 0; i < layers; i++) {
    sum += height * noise(p);
    p = turn(1.1) * p * 1.97 + 9.0;
    height *= 0.5;
  }
  return sum;
}

/**
 * The way water runs around the hills instead of down them. It never gathers
 * or thins out, so colors that follow it swirl and do not tear.
 */
vec2 current(vec2 p) {
  vec3 hill = hills(p);
  return vec2(hill.z, -hill.y);
}

/** Moves the plane along a current, for the warp of every simple style. */
vec2 bent(vec2 p, float amount, float ripple) {
  if (amount <= 0.0) return p;
  float scale = mix(0.5, 5.2, ripple);
  vec2 q = p * scale + wander(u_seed);
  return p + amount * (0.19 / (1.0 + 0.3 * scale)) * current(q);
}

/** The colors from the first to the last, and around to the first again. */
vec3 ramp(float t) {
  float steps = float(textureSize(u_strip, 0).x);
  return texture(u_strip, vec2((clamp(t, 0.0, 1.0) * (steps - 1.0) + 0.5) / steps, 0.25)).rgb;
}
vec3 loop(float t) { return texture(u_strip, vec2(fract(t), 0.75)).rgb; }
`

const styles: Record<GradientType, string> = {
  // Every color pulls on a pixel, and the closest pull by far the hardest.
  mesh: `
vec3 paint(vec2 uv) {
  float sharp = u_knobs.x;
  vec2 p = bent(centered(uv), u_knobs.y, u_knobs.z);
  p = turn(u_knobs.w * 4.2 / (1.0 + 7.0 * dot(p, p))) * p;
  float away[8];
  float closest = 1e9;
  for (int i = 0; i < u_count; i++) {
    vec2 gap = p - centered(u_spots[i]);
    away[i] = sqrt(dot(gap, gap) + 0.02);
    closest = min(closest, away[i]);
  }
  float pull = mix(0.2, 38.0, pow(sharp, 2.6));
  vec4 mixed = vec4(0.0);
  for (int i = 0; i < u_count; i++) {
    float weight = exp(pull * (closest - away[i])) / pow(away[i], 2.6);
    mixed += vec4(u_colors[i], 1.0) * weight;
  }
  return mixed.rgb / mixed.a;
}`,
  // Paint that was stirred: each pixel looks up the current it came down.
  fluid: `
vec3 paint(vec2 uv) {
  vec2 p = centered(uv) * 0.42 * exp2(u_knobs.x * 3.2) + wander(u_seed);
  const int strokes = 7;
  // The first folds do the most. Far more of them would only be dust.
  float stroke = 0.185 * u_knobs.y / (0.45 + u_knobs.y);
  for (int i = 0; i < strokes; i++) {
    float late = float(i) / float(strokes);
    p -= stroke * current(p * (0.8 + late) + 5.0 * late) / (1.0 + late);
  }
  float height = layered(p, int(u_knobs.z + 0.5));
  return ramp(0.5 + height * mix(0.5, 2.6, u_knobs.w));
}`,
  // Waves that lean over, like cloth pushed from one side.
  silk: `
vec3 paint(vec2 uv) {
  vec2 p = turn(-u_angle) * centered(uv);
  float along = p.x * mix(1.0, 13.0, u_knobs.x);
  float start = u_seed * TAU;
  float lift = 0.0;
  for (int i = 0; i < 3; i++) {
    float k = float(i);
    float x = along * (1.0 + 0.62 * k) + 1.3 * k * p.y + start * (1.0 + k);
    lift += sin(x + 0.75 * cos(x + k)) / (1.0 + 1.5 * k);
  }
  lift += 0.5 * noise(p * 1.4 + wander(u_seed));
  float t = (p.y + 0.46 * u_knobs.y * lift) * mix(0.35, 4.2, u_knobs.z);
  // There and back again, with a soft turn at both ends.
  return ramp(0.5 + asin(0.985 * sin(0.5 * TAU * t)) / (0.473 * TAU));
}`,
  // Lamps behind frosted glass. Softer ones fade from further in.
  orbs: `
vec3 paint(vec2 uv) {
  vec2 p = centered(uv);
  vec3 color = u_ground;
  float edge = mix(1.75, 28.0, pow(1.0 - u_knobs.y, 2.6));
  for (int i = 0; i < u_count; i++) {
    float size = mix(0.06, 0.86, u_knobs.x);
    size *= 1.0 - 0.62 * u_knobs.z * hash(vec2(float(i), floor(u_seed * 1000.0)));
    float far = distance(p, centered(u_spots[i])) / size;
    color = mix(color, u_colors[i], exp(-pow(far, edge) * 0.7));
  }
  return color;
}`,
  cloud: `
vec3 paint(vec2 uv) {
  vec2 p = uv - u_center;
  vec2 q = p * 1.75 + wander(u_seed);
  vec2 bend = vec2(layered(q, 2), layered(q + 4.1, 2));
  float mist = layered(q + 0.34 * bend, int(u_knobs.y + 0.5));
  vec2 axis = turn(-u_angle) * p;
  float plume = 1.12 - length((axis - vec2(0.42, 0.0)) * vec2(1.38, 1.42));
  float t = plume + mist * mix(0.95, 0.26, u_knobs.x) + 0.1 * bend.x;
  float blur = u_knobs.x * 0.16;
  return (ramp(t - blur) + 2.0 * ramp(t) + ramp(t + blur)) * 0.25;
}`,
  linear: `
vec3 paint(vec2 uv) {
  vec2 way = vec2(cos(u_angle), sin(u_angle));
  vec2 p = bent(centered(uv), u_knobs.x, u_knobs.y);
  // From the corner the colors start in to the one across from it.
  return ramp(0.5 + dot(p, way) / dot(abs(way), u_aspect));
}`,
  radial: `
vec3 paint(vec2 uv) {
  vec2 p = bent(centered(uv), u_knobs.y, u_knobs.z);
  return ramp(distance(p, centered(u_center)) / mix(0.1, 2.5, u_knobs.x));
}`,
  conic: `
vec3 paint(vec2 uv) {
  vec2 p = bent(centered(uv), u_knobs.y, u_knobs.z) - centered(u_center);
  p = turn(-u_angle) * p;
  return loop(atan(p.y, p.x) / TAU + 2.0 * u_knobs.x * length(p));
}`,
}

const finish = `
// OKLab by Björn Ottosson, who gave it to everyone: bottosson.github.io
const mat3 conesOfLab = mat3(
  1.0, 1.0, 1.0,
  0.3963377774, -0.1055613458, -0.0894841775,
  0.2158037573, -0.0638541728, -1.2914855480
);
const mat3 lightOfCones = mat3(
  4.0767416621, -1.2684380046, -0.0041960863,
  -3.3077115913, 2.6097574011, -0.7034186147,
  0.2309699292, -0.3413193965, 1.7076147010
);

vec3 screenColor(vec3 lab) {
  vec3 cones = conesOfLab * lab;
  vec3 light = clamp(lightOfCones * (cones * cones * cones), 0.0, 1.0);
  bvec3 dim = lessThan(light, vec3(0.0031308));
  return mix(pow(light, vec3(1.0 / 2.4)) * 1.055 - 0.055, light * 12.92, vec3(dim));
}

/**
 * A pane of glass rods. Each one is a lens: the further from its middle, the
 * more it bends what is behind. Answers with where to look and how bright.
 */
vec3 throughGlass(vec2 uv) {
  vec2 across = vec2(cos(u_ribs.z), sin(u_ribs.z));
  float side = fract(dot(centered(uv), across) * u_ribs.y) * 2.0 - 1.0;
  float bend = side * (0.44 + 0.4 * side * side) / u_ribs.y;
  float light = 0.05 - 0.11 * side * side - 0.05 * smoothstep(0.75, 1.0, abs(side));
  light += 0.05 * (1.0 - smoothstep(0.0, 0.16, abs(side + 0.62)));
  return vec3(uv - across * bend * u_ribs.x / u_aspect, light * u_ribs.x);
}

void main() {
  vec2 at = u_cell < 2.0 ? v_at : (floor(v_at / u_cell) + 0.5) * u_cell;
  vec3 seen = vec3(at / u_board, 0.0);
  if (u_ribs.x > 0.0) seen = throughGlass(seen.xy);

  vec3 lab = paint(seen.xy);
  lab.x += seen.z + 0.2 * u_grade.x;
  lab.x = mix(0.55, lab.x, exp2(1.1 * u_grade.y));
  lab.yz = turn(u_grade.w) * lab.yz * u_grade.z;
  vec3 color = screenColor(lab);

  // A speck of noise, less than one step, hides the bands of a soft blend.
  #ifdef STUDIO
  if (surface != 2 && surface != 3)
  #endif
  {
    vec2 pixel = floor(v_at * u_zoom);
    color += (hash(pixel) - hash(pixel + vec2(71.0, 113.0))) / 255.0;
  }
  result = vec4(color, 1.0);
}
`

export type ShaderId = GradientType | LitId | 'studio'

const isWallpaper = (id: ShaderId): id is LitId => id in wallpaperShaders

function paintOf(id: ShaderId) {
  if (id === 'studio') return studioShader
  return isWallpaper(id) ? wallpaperKit + wallpaperShaders[id] : styles[id]
}

export const fragmentShader = (id: ShaderId) => kit + paintOf(id) + finish
