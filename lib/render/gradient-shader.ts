import type { GradientType, LitId } from '../editor/types'
import { studioShader } from './studio-shader'
import { wallpaperKit, wallpaperShaders } from './wallpaper-shader'

/**
 * One fragment shader per gradient style and per wallpaper. Colors arrive in OKLab, are mixed
 * there, and become sRGB at the very end. Distances are measured in artboard
 * pixels, so a 3x export is the preview with more detail, not another picture.
 *
 * Adapted from gradii by Keshav Bagaade, MIT license.
 * https://github.com/keshav-exe/gradii, see THIRD_PARTY_NOTICES.md
 */

export const vertexShader = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}
`

const prelude = `#version 300 es
precision highp float;
precision highp int;

uniform vec2 u_size;
uniform vec2 u_offset;
uniform float u_scale;
uniform vec3 u_colors[8];
uniform vec2 u_points[8];
uniform int u_count;
uniform vec3 u_ground;
uniform vec2 u_center;
uniform float u_angle;
uniform float u_seed;
uniform float u_set[4];
uniform vec3 u_glass;
uniform float u_pixels;
uniform vec4 u_adjust;

out vec4 result;

const float TAU = 6.28318530718;

/** Square units around the middle, so shapes do not stretch. */
vec2 centered(vec2 uv) {
  return (uv - 0.5) * u_size / min(u_size.x, u_size.y);
}

mat2 turn(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, s, -s, c);
}

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

vec3 permute(vec3 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }

float noise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439,
                      -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 a0 = x - floor(x + 0.5);
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

float layered(vec2 p, int octaves) {
  float amount = 0.5, sum = 0.0;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 6; i++) {
    if (i >= octaves) break;
    sum += amount * noise(p);
    p = m * p;
    amount *= 0.5;
  }
  return sum;
}

vec2 warped(vec2 p, float amount, float scale) {
  if (amount <= 0.0) return p;
  vec2 s = vec2(u_seed * 7.13, u_seed * 3.71);
  return p + amount * 0.32 * vec2(
    noise(p * scale + s + vec2(0.35, 0.0)),
    noise(p * scale + s + 31.7)
  );
}

// Halfway to a smoothstep: no hard line where two blends meet, and no flat
// stretch around each color.
float ease(float t) { return mix(t, t * t * (3.0 - 2.0 * t), 0.6); }

vec3 ramp(float t) {
  float f = clamp(t, 0.0, 1.0) * float(u_count - 1);
  int i = min(int(floor(f)), u_count - 2);
  return mix(u_colors[i], u_colors[i + 1], ease(f - float(i)));
}

vec3 loop(float t) {
  float f = fract(t) * float(u_count);
  int i = int(floor(f));
  int j = i + 1 >= u_count ? 0 : i + 1;
  return mix(u_colors[i], u_colors[j], ease(f - float(i)));
}
`

const styles: Record<GradientType, string> = {
  mesh: `
vec3 paint(vec2 uv) {
  vec2 p = warped(centered(uv), u_set[1], u_set[2]);
  float r = length(p);
  p = turn(u_set[3] * exp(-r * r * 1.6)) * p;
  vec3 sum = vec3(0.0);
  float weight = 0.0;
  for (int i = 0; i < 8; i++) {
    if (i >= u_count) break;
    vec2 d = p - centered(u_points[i]);
    float w = 1.0 / pow(dot(d, d) + 0.008, u_set[0] * 0.5);
    sum += w * u_colors[i];
    weight += w;
  }
  return sum / weight;
}`,
  // Two passes of noise bend the third, which folds the colors like marble.
  fluid: `
vec3 paint(vec2 uv) {
  vec2 p = centered(uv) * u_set[0] + vec2(u_seed * 13.1, u_seed * 7.7);
  float bend = u_set[1] * 0.38;
  vec2 q = vec2(layered(p + vec2(0.55, 0.0), 2), layered(p + vec2(4.65, 1.3), 2));
  vec2 r = vec2(
    layered(p + bend * q + vec2(1.7, 9.53), 2),
    layered(p + bend * q + vec2(8.3, 2.47), 2)
  );
  float t = layered(p + bend * r, int(u_set[2] + 0.5));
  return ramp(0.5 + t * 0.62 * u_set[3]);
}`,
  silk: `
vec3 paint(vec2 uv) {
  vec2 p = turn(-u_angle) * centered(uv);
  float s = u_seed * 6.0;
  float bend = u_set[1] * 0.22 * (
    sin(p.x * u_set[0] * 2.6 + s) +
    0.55 * sin(p.x * u_set[0] * 4.7 + s * 1.7) +
    0.3 * sin(p.x * u_set[0] * 1.3 + p.y * 2.0 + s * 0.3)
  );
  bend += u_set[1] * 0.08 * noise(p * 1.7 + s);
  float t = (p.y + bend) * u_set[2] * 0.9 + 0.5;
  return ramp(1.0 - abs(1.0 - mod(t, 2.0)));
}`,
  orbs: `
vec3 paint(vec2 uv) {
  vec2 p = centered(uv);
  vec3 color = u_ground;
  for (int i = 0; i < 8; i++) {
    if (i >= u_count) break;
    float h = hash(vec2(float(i) * 7.31, u_seed * 93.0));
    float r = u_set[0] * 0.5 * (1.0 - u_set[2] * 0.7 * h);
    float soft = max(u_set[1], 0.002);
    float d = length(p - centered(u_points[i]));
    color = mix(color, u_colors[i], 1.0 - smoothstep(r * (1.0 - soft), r * (1.0 + soft * 1.4), d));
  }
  return color;
}`,
  cloud: `
vec3 paint(vec2 uv) {
  vec2 p = uv - u_center;
  vec2 q = p * 1.75 + u_seed * vec2(7.13, 3.71);
  vec2 bend = vec2(layered(q, 2), layered(q + 4.1, 2));
  float mist = layered(q + 0.11 * bend, int(u_set[1] + 0.5));
  vec2 axis = turn(-u_angle) * p;
  float plume = 1.12 - length((axis - vec2(0.42, 0.0)) * vec2(1.38, 1.42));
  float t = plume + mist * mix(0.55, 0.045, u_set[0]) + 0.06 * bend.x;
  float blur = u_set[0] * 0.16;
  return (ramp(t - blur) + 2.0 * ramp(t) + ramp(t + blur)) * 0.25;
}`,
  linear: `
vec3 paint(vec2 uv) {
  vec2 p = warped(centered(uv), u_set[0], u_set[1]);
  vec2 dir = vec2(cos(u_angle), sin(u_angle));
  vec2 reach = 0.5 * u_size / min(u_size.x, u_size.y);
  float far = abs(dir.x) * reach.x + abs(dir.y) * reach.y;
  return ramp(dot(p, dir) / (2.0 * far) + 0.5);
}`,
  radial: `
vec3 paint(vec2 uv) {
  vec2 p = warped(centered(uv), u_set[1], u_set[2]);
  return ramp(length(p - centered(u_center)) / max(u_set[0], 0.01));
}`,
  conic: `
vec3 paint(vec2 uv) {
  vec2 d = warped(centered(uv), u_set[1], u_set[2]) - centered(u_center);
  return loop((atan(d.y, d.x) - u_angle) / TAU + u_set[0] * length(d) * 0.5);
}`,
}

const finish = `
vec3 toLinear(vec3 c) {
  float l = c.x + 0.3963377774 * c.y + 0.2158037573 * c.z;
  float m = c.x - 0.1055613458 * c.y - 0.0638541728 * c.z;
  float s = c.x - 0.0894841775 * c.y - 1.2914855480 * c.z;
  l = l * l * l;
  m = m * m * m;
  s = s * s * s;
  return vec3(
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
  );
}

vec3 toScreen(vec3 c) {
  c = clamp(c, 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}

void main() {
  vec2 pixel = gl_FragCoord.xy + u_offset;
  vec2 at = vec2(pixel.x, u_size.y - pixel.y) / u_scale;
  vec2 board = u_size / u_scale;
  if (u_pixels >= 2.0) at = (floor(at / u_pixels) + 0.5) * u_pixels;
  vec2 uv = at / board;

  float shade = 0.0;
  if (u_glass.x > 0.001) {
    float unit = min(board.x, board.y);
    vec2 dir = vec2(cos(u_glass.z), sin(u_glass.z));
    vec2 p = (uv - 0.5) * board / unit;
    float rib = fract(dot(p, dir) * u_glass.y) - 0.5;
    p -= dir * rib * u_glass.x * 1.6 / u_glass.y;
    uv = p * unit / board + 0.5;
    shade = u_glass.x * (0.06 * cos(rib * TAU) - 0.05 * smoothstep(0.38, 0.5, abs(rib)));
  }

  vec3 lab = paint(uv);
  lab.x += u_adjust.x * 0.2 + shade;
  lab.x = (lab.x - 0.5) * (1.0 + u_adjust.y) + 0.5;
  lab.yz = turn(u_adjust.w) * (lab.yz * u_adjust.z);

  vec3 color = toScreen(max(toLinear(lab), 0.0));
  // One step of noise hides the bands an 8-bit ramp would show.
  #ifdef STUDIO
  if (surface != 2 && surface != 3)
  #endif
    color += (hash(pixel + 0.37) + hash(pixel.yx + 1.71) - 1.0) / 255.0;
  result = vec4(clamp(color, 0.0, 1.0), 1.0);
}
`

export type ShaderId = GradientType | LitId | 'studio'

const isWallpaper = (id: ShaderId): id is LitId => id in wallpaperShaders

export const fragmentShader = (id: ShaderId) =>
  prelude +
  (id === 'studio'
    ? studioShader
    : isWallpaper(id)
      ? wallpaperKit + wallpaperShaders[id]
      : styles[id]) +
  finish
