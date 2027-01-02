import type { LitId } from '../editor/types'

/**
 * One `paint` function for each wallpaper. They share the kit of the gradients: the
 * colors arrive in OKLab, `ramp` blends through them, and the finish turns the
 * result into screen colors. Add light by raising `x`, which is lightness.
 *
 * `u_knobs` holds the depth of the light, then the scale.
 */
const kit = `
float depth() { return u_knobs.x; }
vec2 stage(vec2 uv) { return centered(uv) / u_knobs.y; }
float seed(float k) { return u_seed * k; }

/** Light that falls from the top left onto a surface with this slope. */
vec2 lightOn(vec2 slope, float relief) {
  vec3 n = normalize(vec3(-slope * relief, 1.0));
  vec3 l = normalize(vec3(-0.55, -0.7, 0.75));
  float shine = max(dot(reflect(-l, n), vec3(0.0, 0.0, 1.0)), 0.0);
  return vec2(dot(n, l) - l.z, pow(shine, 26.0));
}

vec3 shaded(vec3 lab, float light) {
  lab.x = clamp(lab.x + light, 0.02, 0.995);
  // Bright light washes color out a little, like film does.
  lab.yz *= 1.0 - 0.55 * smoothstep(0.1, 0.5, light);
  return lab;
}

vec3 grained(vec3 lab, vec2 uv, float amount) {
  vec2 at = floor(uv * u_board * 0.9);
  // A small picture has fewer, larger specks, so they are fainter.
  lab.x += (hash(at + 3.1) - 0.5) * amount * clamp(u_zoom, 0.35, 1.0);
  return lab;
}
`

/** Four samples to a pixel, for wallpapers with hard edges. */
const smoothed = `
vec3 paint(vec2 uv) {
  vec2 px = 1.0 / (u_board * u_zoom);
  return 0.25 * (
    sharp(uv + px * vec2(-0.125, -0.375)) + sharp(uv + px * vec2(0.375, -0.125)) +
    sharp(uv + px * vec2(0.125, 0.375)) + sharp(uv + px * vec2(-0.375, 0.125))
  );
}`

export const wallpaperShaders: Record<LitId, string> = {
  // Heavy cloth. Two bends of noise make the folds, and light finds them.
  drape: `
float cloth(vec2 p) {
  float s = seed(3.7);
  p += 0.42 * vec2(noise(p * 0.8 + s), noise(p * 0.8 + s + 17.0));
  float a = p.x * 1.5 + p.y * 0.9;
  float folds = sin(a * 3.4 + 1.9 * noise(p * vec2(0.5, 0.8) + s));
  folds += 0.42 * sin(a * 7.3 + 2.4 * noise(p * 0.9 + s + 5.0));
  return folds * 0.5;
}
vec3 paint(vec2 uv) {
  vec2 p = stage(uv);
  float h = cloth(p);
  const vec2 e = vec2(0.006, 0.0);
  vec2 slope = vec2(cloth(p + e.xy) - cloth(p - e.xy), cloth(p + e.yx) - cloth(p - e.yx)) / 0.012;
  vec2 light = lightOn(slope, 0.34);
  vec3 lab = ramp(0.5 + 0.34 * h + 0.2 * p.x);
  return shaded(lab, (light.x * 0.5 + light.y * 0.2) * depth());
}`,

  // Curtains of light over a night sky.
  aurora: `
vec3 paint(vec2 uv) {
  vec2 p = stage(uv);
  float s = seed(5.0);
  vec3 lab = mix(u_colors[0], ramp(0.2), smoothstep(-0.55, 0.6, p.y));
  float star = hash(floor(uv * u_board / 2.0) + 7.0);
  lab.x += smoothstep(0.9982, 1.0, star) * 0.7 * (1.0 - smoothstep(-0.3, 0.35, p.y));
  for (int i = 0; i < 3; i++) {
    float k = float(i);
    float x = p.x + 0.07 * noise(vec2(p.y * 0.9 + k * 2.0, s + k * 3.0));
    float foot = 0.33 - k * 0.19 + 0.16 * sin(x * (1.9 + k * 0.5) + s + k * 2.1)
      + 0.09 * noise(vec2(x * 1.9 + s, k * 7.0));
    float up = foot - p.y;
    float streak = 0.5 + 0.5 * noise(vec2(x * 7.0 + s, k * 5.0 + p.y * 0.3));
    streak = mix(streak, 0.5 + 0.5 * noise(vec2(x * 26.0, k * 3.0)), 0.28);
    float fade = exp(-max(up, 0.0) * (3.0 + k * 0.6));
    float glow = smoothstep(-0.05, 0.03, up) * fade * mix(0.42, 1.12, streak);
    float hem = exp(-abs(up - 0.02) * 30.0) * streak;
    vec3 tone = ramp(0.46 + 0.6 * clamp(up * 2.3, 0.0, 1.0));
    lab = mix(lab, tone, clamp(glow * 0.95, 0.0, 0.96));
    lab = shaded(lab, 0.12 * hem * depth());
  }
  return grained(lab, uv, 0.015);
}`,
  // The edge of a planet, with the sun just behind it.
  horizon: `
vec3 paint(vec2 uv) {
  vec2 p = stage(uv);
  float s = seed(1.0);
  float sun = 0.55 * sin(s * 2.3);
  float radius = 2.1;
  float d = length(p - vec2(0.0, radius + 0.16)) - radius;
  float offset = (p.x - sun) * 1.25;
  float near = exp(-offset * offset);
  float air = exp(-max(d, 0.0) * mix(9.0, 3.4, near));
  float t = air * (0.32 + 0.68 * near);
  vec3 lab = ramp(t * 0.96);
  lab = shaded(lab, 0.2 * exp(-max(d, 0.0) * 60.0) * (0.25 + near) * depth());
  float edge = max(0.0001, fwidth(d) * 0.55);
  if (d < edge) {
    float rim = exp(min(d, 0.0) * 26.0) * (0.15 + near) + 0.16 * exp(min(d, 0.0) * 5.0) * near;
    vec3 ground = u_colors[0];
    ground.x *= 0.72;
    ground = mix(ground, ramp(0.7 + 0.3 * near), clamp(rim * depth(), 0.0, 1.0));
    ground.x += 0.02 * noise(p * 14.0) * near;
    lab = mix(ground, lab, smoothstep(-edge, edge, d));
  }
  return grained(lab, uv, 0.018);
}`,

  // A dark disc in front of a bright one.
  eclipse: `
vec3 paint(vec2 uv) {
  vec2 p = stage(uv) - vec2(0.24 * sin(seed(1.7)), 0.02);
  float d = length(p), a = atan(p.y, p.x);
  float r = 0.29;
  // Sample on a circle so the corona joins across the angle seam.
  vec2 ray = vec2(cos(a), sin(a));
  float flare = 0.72 + 0.28 * noise(ray * 1.5 + seed(3.0));
  flare += 0.12 * noise(ray * 5.0 + seed(2.0)) + 0.045 * noise(ray * 18.0 + seed(1.0));
  float lean = 0.62 + 0.38 * cos(a + 2.2 + seed(1.1));
  float out_ = max(d - r, 0.0);
  float corona = exp(-out_ * mix(11.0, 4.2, flare)) * lean;
  vec3 lab = ramp(corona * 0.98);
  lab = shaded(lab, 0.26 * exp(-out_ * 70.0) * lean * depth());
  float edge = max(0.0004, fwidth(d) * 0.65);
  float disc = 1.0 - smoothstep(r - edge, r + edge, d);
  vec3 dark = u_colors[0];
  dark.x = dark.x * 0.6 + 0.05 * smoothstep(0.12, r, d) * lean;
  return grained(mix(lab, dark, disc), uv, 0.018);
}`,

  // Poured metal. Every turn of the loop folds the surface once more.
  liquid: `
vec2 pour(vec2 p) {
  float s = seed(4.0);
  p *= 1.5;
  for (int i = 1; i < 6; i++) {
    float k = float(i);
    p += 0.62 / k * sin(k * 1.35 * p.yx + vec2(s * 1.3 + k * 1.7, s + k * 2.3));
  }
  return p;
}
float metal(vec2 p) { vec2 q = pour(p); return sin(q.x + q.y * 0.7); }
vec3 paint(vec2 uv) {
  vec2 p = stage(uv);
  vec2 q = pour(p);
  const vec2 e = vec2(0.004, 0.0);
  vec2 slope = vec2(metal(p + e.xy) - metal(p - e.xy), metal(p + e.yx) - metal(p - e.yx)) / 0.008;
  vec2 light = lightOn(slope, 0.3);
  vec3 lab = ramp(0.5 + 0.5 * sin(q.x * 0.9 + q.y * 0.5));
  return shaded(lab, (light.x * 0.36 + light.y * 0.34) * depth());
}`,

  // Low sun on dunes. One side of every crest is lit, the other is in shade.
  dunes: `
vec3 paint(vec2 uv) {
  vec2 p = stage(uv);
  float s = seed(6.0);
  vec3 lab = mix(ramp(0.0), ramp(0.24), smoothstep(-0.5, 0.05, p.y));
  float sunX = 0.5 * sin(s);
  lab = shaded(lab, 0.12 * exp(-6.0 * dot(p - vec2(sunX, -0.22), p - vec2(sunX, -0.22))) * depth());
  for (int i = 0; i < 6; i++) {
    float k = float(i) / 5.0;
    float wide = mix(1.7, 0.75, k);
    float crest = mix(-0.14, 0.44, pow(k, 1.15)) + mix(0.05, 0.16, k) * (
      sin(p.x * wide * 2.1 + s + k * 9.0) + 0.45 * noise(vec2(p.x * wide * 1.3 + s, k * 11.0)));
    float under = p.y - crest;
    float soft = mix(0.004, 0.012, k);
    float cover = smoothstep(-soft, soft, under);
    // The ridge line that leaves each crest splits it into light and shade.
    float ridge = p.x * wide * 2.1 + s + k * 9.0 + under * (3.4 + k * 2.0);
    float side = smoothstep(-0.5, 0.9, cos(ridge));
    vec3 sand = ramp(0.26 + 0.74 * k);
    float light = mix(-0.15, 0.1, side) * exp(-under * 2.2) + 0.07 * exp(-under * 26.0) * side;
    light += 0.012 * sin(under * 150.0 + 6.0 * noise(p * 3.0)) * side * k;
    lab = mix(lab, shaded(sand, light * depth()), cover);
  }
  return grained(lab, uv, 0.02);
}`,

  // Curved blades around a low center, each one lying over the next.
  bloom: `
vec3 sharp(vec2 uv) {
  vec2 p = stage(uv) - vec2(0.3 * sin(seed(2.0)), 0.62);
  float r = length(p);
  float a = atan(p.x, -p.y);
  float n = 13.0;
  float bend = a + 0.55 * sin(r * 1.9 + seed(1.0)) + 0.5 * r;
  float blade = bend * n / TAU;
  float t = fract(blade);
  float id = floor(blade);
  float lift = 0.5 + 0.5 * sin(id * 2.4 + seed(3.0));
  vec3 lab = ramp(clamp(r * 0.74 - 0.08 + 0.16 * lift + 0.12 * t, 0.0, 1.0));
  float light = 0.17 * pow(t, 2.2) - 0.2 * exp(-t * 7.0) + 0.1 * exp(-(1.0 - t) * 40.0);
  return shaded(lab, light * depth() * smoothstep(0.05, 0.5, r));
}${smoothed}`,

  // Light through a high window, caught by dust.
  shafts: `
vec3 paint(vec2 uv) {
  vec2 p = stage(uv);
  vec2 from = vec2(-0.7 + 0.5 * sin(seed(1.3)), -1.15);
  vec2 d = p - from;
  float a = atan(d.x, d.y), r = length(d);
  float s = seed(3.0);
  float wide = 0.5 + 0.5 * noise(vec2(a * 3.1 + s, 0.3));
  float fine = 0.5 + 0.5 * noise(vec2(a * 9.0 + s, 1.7));
  float rays = smoothstep(0.1, 0.95, wide * (0.55 + 0.6 * fine));
  float fall = exp(-max(r - 0.7, 0.0) * 1.15);
  float dust = 1.0 + 0.16 * layered(p * 2.0 + s, 4);
  float air = 0.12 + 0.2 * exp(-max(r - 0.6, 0.0) * 1.3) + 0.05 * layered(p * 0.8 + s, 2);
  float t = air + rays * fall * dust * (0.4 + 0.5 * depth());
  return grained(ramp(clamp(t, 0.0, 1.0)), uv, 0.022);
}`,
  // Smoke that has just been stirred.
  smoke: `
vec3 paint(vec2 uv) {
  vec2 p = turn(-0.5) * stage(uv) * vec2(0.62, 1.05);
  float s = seed(9.0);
  vec2 q = vec2(layered(p * 0.7 + s, 2), layered(p * 0.7 + s + 5.2, 2));
  vec2 r = vec2(layered(p + 0.55 * q + vec2(1.7, 9.2), 3), layered(p + 0.55 * q + vec2(8.3, 2.8), 3));
  float f = layered(p * 0.9 + 0.6 * r + s, 5);
  float wisp = pow(max(0.0, 1.0 - abs(f)), 5.0);
  float body = smoothstep(-0.7, 0.8, f + 0.7 * q.x);
  float t = 0.04 + 0.6 * body * body + 0.42 * wisp * smoothstep(-0.55, 0.5, q.y + 0.4 * r.x);
  vec3 lab = ramp(clamp(t, 0.0, 1.0));
  return grained(shaded(lab, 0.12 * (wisp - 0.45) * body * depth()), uv, 0.02);
}`,
  // Soft color behind tall panes of ribbed glass.
  panes: `
vec3 behind(vec2 p) {
  float s = seed(4.0);
  float t = 0.5 + 0.62 * sin(p.x * 1.15 + s + 1.1 * sin(p.y * 1.7 + s * 0.6)) * cos(p.y * 1.35 - 0.4 * p.x + s * 0.3);
  return ramp(t);
}
vec3 sharp(vec2 uv) {
  vec2 p = stage(uv);
  float n = 11.0;
  float x = p.x * n + 0.5;
  float t = fract(x) - 0.5;
  float bow = t * abs(t) * 2.0;
  vec3 lab = behind(vec2(p.x - t / n + bow * 1.15, p.y + 0.05 * sin(floor(x) * 1.9)));
  float light = 0.1 * cos((t + 0.16) * TAU) - 0.17 * smoothstep(0.36, 0.5, abs(t));
  light += 0.2 * (1.0 - smoothstep(0.0, 0.045, abs(t + 0.36)));
  return grained(shaded(lab, light * depth()), uv, 0.02);
}${smoothed}`,

  // Out of focus lights, with the grain of fast film.
  haze: `
vec3 paint(vec2 uv) {
  float s = seed(7.0);
  vec2 p = stage(uv);
  p += 0.16 * vec2(noise(p * 0.6 + s), noise(p * 0.6 + s + 21.0));
  vec3 lab = u_colors[0];
  for (int i = 1; i < 8; i++) {
    if (i >= u_count) break;
    float k = float(i);
    float a = s + k * TAU / float(u_count - 1);
    vec2 at = vec2(0.72 * cos(a), 0.36 * sin(a * 1.0 + 0.6));
    float d = length((p - at) * vec2(0.8, 1.1));
    lab = mix(lab, u_colors[i], 0.94 * exp(-d * d * (4.6 + 1.6 * sin(k * 2.7 + s))));
  }
  lab = shaded(lab, 0.09 * (1.0 - smoothstep(-0.5, 0.5, p.y)) * depth());
  return grained(lab, uv, 0.034);
}`,
  // A gradient cut into strips, each one slid along a little further.
  slats: `
vec3 sharp(vec2 uv) {
  vec2 p = turn(0.18 * sin(seed(1.9))) * stage(uv);
  float n = 9.0;
  float x = p.x * n;
  float id = floor(x), t = fract(x);
  float slide = 0.34 * sin(id * 0.62 + seed(3.0)) + 0.12 * sin(id * 1.7 + seed(1.0));
  float v = 0.5 + (p.y + slide) * 0.86;
  vec3 lab = ramp(clamp(v + 0.2 * (t - 0.5), 0.0, 1.0));
  float light = 0.13 * (t - 0.5) - 0.1 * exp(-t * 9.0) + 0.12 * exp(-(1.0 - t) * 60.0);
  return grained(shaded(lab, light * depth()), uv, 0.02);
}${smoothed}`,

  // A map of hills that were never there.
  contours: `
vec3 paint(vec2 uv) {
  vec2 p = stage(uv);
  float s = seed(8.0);
  vec2 q = p + 0.3 * vec2(noise(p * 0.9 + s), noise(p * 0.9 + s + 9.0));
  float f = 0.5 + 0.5 * layered(q * 0.85 + s, 2);
  float lines = f * 15.0;
  float width = fwidth(lines);
  float edge = abs(fract(lines - 0.5) - 0.5);
  float line = 1.0 - smoothstep(width * 0.55, width * 1.65, edge);
  float major = step(abs(mod(floor(lines), 4.0)), 0.5);
  vec3 ground = mix(u_colors[0], ramp(0.28), smoothstep(0.2, 1.0, f));
  vec3 ink = ramp(0.35 + 0.65 * f);
  return mix(ground, ink, line * mix(0.5, 1.0, major) * (0.45 + 0.35 * depth()));
}`,

  // One large lamp, lit from inside.
  orb: `
vec3 sharp(vec2 uv) {
  vec2 p = stage(uv) - vec2(0.34 * sin(seed(1.4)), 0.06);
  float r = 0.37, d = length(p) / r;
  float s = seed(2.0);
  vec3 lab = mix(u_colors[0], ramp(0.42), 0.62 * exp(-max(d - 1.0, 0.0) * 1.9) * (0.7 - 0.4 * p.y));
  if (d < 1.0) {
    float z = sqrt(1.0 - d * d);
    vec2 q = p / r;
    float flow = noise(q * 0.55 + s) + 0.3 * noise(q * 1.1 + s + 4.0);
    float t = 0.52 - 0.42 * q.y + 0.17 * flow + 0.2 * (1.0 - z);
    vec3 ball = ramp(clamp(t, 0.1, 1.0));
    float rim = pow(1.0 - z, 3.0);
    float gleam = exp(-7.0 * dot(q - vec2(-0.36, -0.5), q - vec2(-0.36, -0.5)));
    float shade = smoothstep(-0.3, 1.0, q.y) * z;
    ball = shaded(ball, (0.3 * rim + 0.16 * gleam - 0.12 * shade) * depth());
    lab = mix(ball, lab, smoothstep(0.985, 1.0, d));
  }
  return grained(lab, uv, 0.03);
}${smoothed}`,
}

export const wallpaperKit = kit
