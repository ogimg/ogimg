export const vertexShader = `
attribute vec2 a_position;
void main() { gl_Position = vec4(a_position, 0.0, 1.0); }`

/**
 * The ogimg ring as a lit, rounded solid with clouds drifting behind it. The
 * brightness is then printed through an 8 × 8 Bayer matrix. Each fragment is
 * one printed dot, so the canvas stays tiny and the browser scales it up.
 */
export const fragmentShader = `
precision highp float;
uniform vec2 u_size;
uniform float u_time;
uniform float u_reveal;
uniform float u_dark;
uniform vec3 u_ink;
uniform vec2 u_light;
uniform vec3 u_ripple;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 345.45));
  p += dot(p, p + 34.345);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + 1.0), f.x), f.y);
}
float fbm(vec2 p) {
  float gain = 0.5, sum = 0.0;
  for (int i = 0; i < 4; i++) {
    sum += gain * noise(p);
    p = mat2(1.6, 1.2, -1.2, 1.6) * p;
    gain *= 0.5;
  }
  return sum;
}
float hole(vec2 p) {
  vec2 q = abs(p) - 0.24;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.2;
}
float dome(vec2 p) {
  float t = clamp(min(1.0 - length(p), hole(p)) / 0.3, 0.0, 1.0);
  return sqrt(1.0 - (1.0 - t) * (1.0 - t));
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
  vec2 p = (cell - u_size * vec2(0.5, 0.5)) / u_size.y;

  // A press sends a soft wave through the print.
  float age = u_ripple.z;
  vec2 from = p - u_ripple.xy;
  float wave = exp(-pow((length(from) - age * 0.75) * 9.0, 2.0)) * exp(-age * 1.9);
  p += normalize(from + 1e-4) * wave * 0.05;

  float turn = 0.05 * sin(u_time * 0.21);
  vec2 r = mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * p / 0.93;

  vec2 warp = vec2(fbm(p * 2.2 + u_time * 0.05), fbm(p * 2.2 + 9.0 - u_time * 0.04));
  float cloud = fbm(p * 1.9 + warp * 1.5 + vec2(u_time * 0.03, 0.0));

  float body = smoothstep(-0.012, 0.012, min(1.0 - length(r), hole(r)));
  float e = 0.014;
  vec2 slope = vec2(
    dome(r + vec2(e, 0.0)) - dome(r - vec2(e, 0.0)),
    dome(r + vec2(0.0, e)) - dome(r - vec2(0.0, e))) / (2.0 * e);
  vec3 normal = normalize(vec3(-slope * 0.42, 1.0));
  float angle = u_time * 0.24 + 2.2;
  vec3 light = normalize(vec3(
    cos(angle) * 0.8 + u_light.x, 0.5 + sin(angle) * 0.3 + u_light.y, 0.62));
  float diffuse = clamp(dot(normal, light), 0.0, 1.0);
  float shine = pow(clamp(dot(reflect(-light, normal), vec3(0.0, 0.0, 1.0)), 0.0, 1.0), 14.0);
  float glow = 0.03 + diffuse * 0.72 + shine * 0.6 + (cloud - 0.5) * 0.5;

  float sky = smoothstep(0.46, 0.95, cloud) * 0.5 * smoothstep(0.3, 1.1, length(p * vec2(0.8, 1.1)));
  // Ink prints shadows on light paper and highlights on dark paper.
  float tone = mix(sky, u_dark > 0.5 ? glow * 0.94 : 0.98 - glow, body);
  tone += wave * 0.35 * (0.3 + body);
  tone *= smoothstep(-0.5, -0.2, p.y);

  // Dots develop outward from the center when the page opens.
  float reach = length(p) * 0.55;
  tone *= smoothstep(reach, reach + 0.5, u_reveal * 1.6);

  float on = step(bayer8(cell) + 0.012, tone);
  gl_FragColor = vec4(u_ink * on, on);
}`
