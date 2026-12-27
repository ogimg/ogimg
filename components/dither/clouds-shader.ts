/** How many presses can be on their way through the print at once. */
export const rippleCount = 4

export const vertexShader = `
attribute vec2 a_position;
void main() { gl_Position = vec4(a_position, 0.0, 1.0); }`

/**
 * Three banks of cloud under a clear sky, printed through an 8 × 8 Bayer
 * matrix. Distances are in hero heights from the middle of the hero, with y
 * pointing up. The banks stay low in the center, where the headline sits, and
 * climb toward the sides.
 *
 * Each fragment is one printed dot, so the canvas is small and the browser
 * scales it up.
 */
export const fragmentShader = `
precision highp float;
uniform vec2 u_size;
uniform float u_hero;
uniform float u_time;
uniform float u_reveal;
uniform float u_dark;
uniform vec3 u_ink;
uniform vec2 u_light;
uniform vec3 u_ripples[${rippleCount}];
uniform float u_fade;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 345.45));
  p += dot(p, p + 34.345);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + 1.0), f.x), f.y);
}
// Round puffs, scattered one to a cell and softly blended together.
float puffs(vec2 p) {
  vec2 cell = floor(p), f = fract(p);
  float sum = 0.05;
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 g = vec2(float(x), float(y));
      float seed = hash(cell + g);
      vec2 r = g + 0.2 + 0.6 * vec2(seed, fract(seed * 57.3)) - f;
      sum += exp(-9.0 * dot(r, r));
    }
  }
  return 1.0 + log(sum) / 9.0;
}
// Big puffs carry smaller ones, which slide across them as they drift.
float billow(vec2 p) {
  float sum = 0.62 * puffs(p);
  p = mat2(1.7, 1.1, -1.1, 1.7) * p + vec2(3.7 + u_time * 0.02, 3.7);
  sum += 0.28 * puffs(p);
  p = mat2(1.7, 1.1, -1.1, 1.7) * p + vec2(9.2, 9.2 - u_time * 0.03);
  return sum + 0.1 * puffs(p);
}
float skyline(float x, float bank) {
  float side = smoothstep(0.2, 1.0, abs(x));
  float roll = noise(vec2(x * 2.1 + bank * 5.0 + u_time * 0.02, bank * 2.0 + 0.5)) - 0.5;
  return -0.475 + bank * 0.075 + side * (0.27 + bank * 0.07) + 0.1 * roll * (0.35 + side);
}
// Positive inside a bank, and larger the deeper the point is.
float depthIn(vec2 p, float bank) {
  vec2 q = mat2(0.94, 0.34, -0.34, 0.94) * p * vec2(2.7, 3.1) * (1.0 + bank * 0.3);
  q += vec2(u_time * (0.045 - bank * 0.012) + bank * 7.3, bank * 3.1);
  return (skyline(p.x, bank) - p.y) * 2.6 + (billow(q) - 0.8) * 1.05;
}
// Front to back, stopping as soon as nothing behind can show.
float clouds(vec2 p) {
  float tone = 0.0, open = 1.0;
  for (int i = 0; i < 3; i++) {
    float bank = float(i);
    if (p.y > skyline(p.x, bank) + 0.1) continue;
    float depth = depthIn(p, bank);
    float cover = smoothstep(0.0, 0.045, depth);
    if (cover <= 0.0) continue;
    float toward = depthIn(p + vec2(-0.03, 0.06) + u_light, bank);
    float lit = smoothstep(0.02, 0.3, depth - toward);
    float low = smoothstep(0.05, 1.15, depth);
    float shade = mix(0.16 + lit * (0.86 - bank * 0.14), 0.1 + lit * 0.22, low);
    tone += open * cover * shade;
    open *= 1.0 - cover;
    if (open < 0.01) break;
  }
  return tone;
}
float bayer2(vec2 a) {
  a = floor(a);
  return fract(a.x / 2.0 + a.y * a.y * 0.75);
}
float bayer8(vec2 a) {
  return bayer2(0.25 * a) * 0.0625 + bayer2(0.5 * a) * 0.25 + bayer2(a);
}

void main() {
  vec2 cell = gl_FragCoord.xy;
  vec2 p = vec2(cell.x - u_size.x * 0.5, cell.y - u_size.y + u_hero * 0.5) / u_hero;
  float floorY = 0.5 - u_size.y / u_hero;

  // A press sends a ring through the print, with a fainter one behind it.
  float wave = 0.0;
  vec2 push = vec2(0.0);
  for (int i = 0; i < ${rippleCount}; i++) {
    float age = u_ripples[i].z;
    if (age > 3.0) continue;
    vec2 from = p - u_ripples[i].xy;
    float front = length(from) - 0.03 - age * 0.52;
    float ring = exp(-front * front * 420.0);
    ring += 0.45 * exp(-(front + 0.1) * (front + 0.1) * 600.0) * smoothstep(0.1, 0.3, age);
    ring *= smoothstep(0.0, 0.08, age) * exp(-age * 1.7);
    wave += ring;
    push += normalize(from + 1e-4) * ring;
  }

  // The banks roll up from below when the page opens.
  vec2 q = p + push * 0.04;
  q.y += (1.0 - u_reveal) * 0.42;
  float tone = q.y > 0.3 ? 0.0 : clouds(q);
  tone *= u_dark > 0.5 ? 1.0 : 0.88;
  tone *= u_reveal;
  tone += wave * 0.5;

  // Below the headline the print thins out, and the last dots turn pale, so
  // the sky ends in the paper and not on a line.
  float left = clamp((p.y - floorY) / u_fade, 0.0, 1.0);
  tone *= smoothstep(0.0, 0.9, left);
  float pale = smoothstep(0.04, 0.62, left);

  float on = tone > bayer8(cell) + 0.012 ? pale : 0.0;
  gl_FragColor = vec4(u_ink * on, on);
}`
