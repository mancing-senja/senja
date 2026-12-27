/** The single fullscreen pass that paints the sky, the distant hills, and
 *  the lake.
 *
 *  Sky and water share one `skyAt()` function: the water is literally the
 *  sky sampled at a mirrored, wobbling coordinate. That is why the sunset
 *  lands on the lake for free, and why the reflection is always in perfect
 *  agreement with the sky above it. */

import { FS_VERT, FullscreenTri, Shader, type GL } from '../engine/gl';
import type { Lighting } from './lighting';

const FRAG = `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 o;

uniform vec2  u_view;        // internal resolution in px
uniform vec2  u_cam;         // camera top-left in world px
uniform float u_time;        // seconds
uniform float u_horizon;     // world y of the horizon line

uniform vec3  u_zenith;
uniform vec3  u_mid;
uniform vec3  u_horizonCol;
uniform vec3  u_haze;
uniform vec3  u_sun;
uniform vec2  u_sunDir;      // x: -1 east .. 1 west, y: height
uniform float u_night;
uniform float u_rain;
uniform vec3  u_waterNear;   // local water colour at the near shore

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float s = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    s += a * vnoise(p);
    p *= 2.03;
    a *= 0.5;
  }
  return s;
}

/** Ridgeline height (in px above the horizon) for one hill band. */
float ridge(float x, float freq, float amp, float seed) {
  float n = fbm(vec2(x * freq + seed, seed * 3.7));
  float n2 = fbm(vec2(x * freq * 2.7 + seed * 2.0, seed));
  return amp * (0.55 * n + 0.45 * n2 * n2);
}

/* Where the sun sits horizontally, in screen pixels. */
float sunScreenX() {
  return u_view.x * 0.5 + u_sunDir.x * u_view.x * 0.42;
}

/* Colour of the sky at world column wx, "up" pixels above the horizon. */
vec3 skyAt(float wx, float up) {
  float h = clamp(up / 74.0, 0.0, 1.0);
  vec3 col = mix(u_horizonCol, u_mid, smoothstep(0.0, 0.44, h));
  col = mix(col, u_zenith, smoothstep(0.36, 0.96, h));

  // --- sun / moon with layered atmospheric halo
  vec2 d = vec2(wx - sunScreenX(), up - u_sunDir.y * 56.0);
  float dist = length(d * vec2(1.0, 1.32));
  vec3 sunCore = mix(u_sun, vec3(1.0), 0.58);
  col += u_sun * exp(-dist * 0.040) * (0.34 - 0.20 * u_night);
  col += sunCore * exp(-dist * 0.15) * (0.26 - 0.10 * u_night);
  float discR = mix(7.5, 6.5, u_night);
  float disc = smoothstep(discR, discR - 2.5, dist);
  col = mix(col, sunCore, disc * (1.0 - u_rain * 0.85));

  // --- stars: a sparse field, a few bright ones, only deep enough at night
  if (u_night > 0.02) {
    vec2 sp = floor(vec2(wx * 0.30 + 7.0, (up - 4.0) * 0.30));
    float st = hash21(sp);
    float tw = 0.62 + 0.38 * sin(u_time * 2.1 + st * 43.0);
    float star = step(0.990, st) * tw * smoothstep(6.0, 26.0, up) * (1.0 - smoothstep(64.0, 80.0, up));
    col += vec3(0.84, 0.90, 1.0) * star * u_night * (1.0 - u_rain) * 1.25;
    vec2 sp2 = floor(vec2(wx * 0.14, up * 0.14) + 3.7);
    float big = step(0.992, hash21(sp2)) * (0.55 + 0.45 * sin(u_time * 1.7 + hash21(sp2 + 2.0) * 30.0));
    col += vec3(1.0, 0.95, 0.85) * big * u_night * (1.0 - u_rain) * 0.9 * smoothstep(14.0, 34.0, up);
  }

  // --- clouds: puffy two-scale cumulus with a lit top and shaded base.
  // A mid/low band carries the big shapes; the zenith stays mostly clear so
  // stars and the moon have somewhere to live at night.
  float cx = wx * 0.028 + u_time * 0.004;
  float cy = up * 0.105;
  float c1 = fbm(vec2(cx, cy * 0.92 - 0.2));
  float c2 = fbm(vec2(cx * 2.35 + 5.0, cy * 2.15 + 1.0));
  float dens = c1 * 0.64 + c2 * 0.36;
  float zone = smoothstep(6.0, 18.0, up) * (1.0 - smoothstep(60.0, 84.0, up) * 0.75);
  float cover = mix(0.535, 0.455, u_rain);
  float cloud = smoothstep(cover, cover + 0.065, dens + zone * 0.035) * zone;
  vec3 cloudDark = mix(u_haze, mix(u_mid, u_zenith, 0.35), 0.62);
  vec3 cloudLit = mix(u_haze, mix(u_sun, vec3(1.0), 0.62), 0.88 - 0.48 * u_night);
  float lit = smoothstep(-0.22, 0.30, (c1 - c2) + u_sunDir.x * 0.22 + 0.10);
  vec3 cloudCol = mix(cloudDark, cloudLit, lit);
  cloudCol = mix(cloudCol, mix(cloudLit, vec3(1.0), 0.25), smoothstep(0.72, 0.90, dens) * 0.55);
  col = mix(col, cloudCol, cloud * (0.90 - 0.25 * u_rain));

  // A thin high veil drifting a little faster.
  float wisp = fbm(vec2(cx * 1.6 + 11.0, cy * 3.1 - u_time * 0.002));
  wisp = smoothstep(0.56, 0.78, wisp) * smoothstep(30.0, 58.0, up) * 0.28;
  col = mix(col, mix(u_mid, vec3(1.0), 0.30), wisp * (1.0 - u_night * 0.55));

  // --- distant hills, three layered silhouettes tinted by the sky
  float px = wx;
  float r3 = 22.0 + ridge(px * 0.52, 0.0045, 13.0, 11.0);
  float r2 = 13.5 + ridge(px * 0.72, 0.0065, 9.5, 31.0);
  float r1 = 5.5 + ridge(px * 0.95, 0.012, 6.0, 57.0);
  float day = 1.0 - u_night;
  vec3 forest = mix(vec3(0.030, 0.055, 0.115), vec3(0.065, 0.20, 0.22), day);
  vec3 hill3 = mix(mix(u_haze, u_mid, 0.42), u_haze, 0.30);
  vec3 hill2 = mix(forest * 1.30 + u_mid * 0.22, u_haze, 0.30 - 0.08 * day);
  vec3 hill1 = mix(forest * 0.72, u_haze, 0.12);
  if (up < r3) {
    col = mix(col, hill3, 0.92);
    if (up > r3 - 1.2) col += mix(u_sun, vec3(1.0), 0.5) * 0.05 * (1.0 - u_night * 0.5);
  }
  if (up < r2) col = mix(col, hill2, 0.95);
  if (up < r1) {
    col = mix(col, hill1, 0.97);
    float tree = vnoise(vec2(px * 0.5, 0.0));
    float crown = r1 - 0.8 - tree * 1.8;
    if (up > crown - 2.0 && up < r1) col = mix(col, hill1 * 0.78, 0.65);
  }

  // warm horizon bloom, then a light haze seam between land and sky
  col += u_sun * smoothstep(18.0, 0.0, up) * 0.10 * (1.0 - u_night * 0.5) * (1.0 - u_rain * 0.6);
  col = mix(col, u_haze, smoothstep(6.0, 0.0, up) * 0.22);
  return col;
}

void main() {
  float sy = (1.0 - v_uv.y) * u_view.y;
  float wx = u_cam.x + v_uv.x * u_view.x;
  float wy = u_cam.y + sy;
  float up = u_horizon - wy;

  vec3 col;

  if (up > 0.0) {
    col = skyAt(wx, up);
  } else {
    float depth = -up;

    // Reflection: the sky mirrored, squashed and displaced by chop.
    float chop = 1.0 + depth * 0.034;
    float w = sin(depth * 0.28 - u_time * 1.1 + wx * 0.048) * 0.56
            + sin(depth * 0.10 + u_time * 0.7 - wx * 0.019) * 0.44;
    float refUp = depth * 0.40 + w * chop;
    col = skyAt(wx + w * chop * 2.3, max(refUp, 0.0));

    // Near water is its own colour, less mirror and more lake.
    float near = smoothstep(3.0, 104.0, depth);
    float wash = fbm(vec2(wx * 0.012, depth * 0.018 + u_time * 0.015));
    col = mix(col, u_waterNear * (0.80 + wash * 0.44), near * 0.84);
    col *= mix(1.0, 0.95, near);

    // Soft rolling wave crests, then a few crisp glints on top.
    float band = sin(depth * 0.30 - u_time * 0.8 + fbm(vec2(wx * 0.02, depth * 0.008)) * 5.0);
    float crest = smoothstep(0.82, 1.0, band);
    col += mix(u_haze, vec3(0.85, 0.95, 1.0), 0.55) * crest * (0.06 + near * 0.12);
    float fine = sin(depth * 0.72 + wx * 0.085 + u_time * 0.6);
    float lines = smoothstep(0.93, 0.995, fine * 0.5 + 0.5);
    col += vec3(0.72, 0.90, 1.0) * lines * smoothstep(8.0, 64.0, depth) * 0.07;

    // Specular path under the sun or moon: a soft lane plus sparse
    // twinkling cells so the surface reads as water, not glass.
    float lane = exp(-abs((wx - u_cam.x) - sunScreenX()) * 0.024);
    col += u_sun * lane * 0.12 * (1.0 - u_night * 0.55) * smoothstep(2.0, 44.0, depth) * (1.0 - u_rain * 0.7);
    vec2 cell = floor(vec2(wx, depth * 0.72));
    float r = hash21(cell);
    float twinkle = step(0.986, fract(r + u_time * 0.42));
    col += mix(u_sun, vec3(1.0), 0.45) * twinkle * lane * (0.85 - u_night * 0.32) * (1.0 - u_rain * 0.85);
    // A sparse scatter of glints away from the sun lane, kept rare: a
    // dense field of one-pixel whites turns the lake into falling snow.
    vec2 cell2 = floor(vec2(wx * 1.1 + 4.0, depth * 0.85));
    float spark = step(0.9988, hash21(cell2 + floor(u_time * 0.9)));
    col += mix(u_horizonCol, vec3(1.0), 0.6) * spark * 0.30 * smoothstep(10.0, 70.0, depth) * (1.0 - u_night * 0.25) * (1.0 - u_rain);

    // Haze piling up on the waterline.
    col = mix(col, u_haze, smoothstep(9.0, 0.0, depth) * 0.30);

    // Rain flattens the surface.
    col = mix(col, u_waterNear * 0.85, u_rain * 0.32);
  }

  o = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

export class SkyWater {
  private shader: Shader;
  private tri: FullscreenTri;

  constructor(private gl: GL) {
    this.shader = new Shader(gl, FS_VERT, FRAG, 'skywater');
    this.tri = new FullscreenTri(gl);
  }

  draw(
    viewW: number, viewH: number,
    camX: number, camY: number,
    time: number, horizonY: number,
    L: Lighting, rain: number,
    waterNear: [number, number, number],
  ): void {
    const gl = this.gl;
    gl.disable(gl.BLEND);
    this.shader.use();
    this.shader.v2('u_view', viewW, viewH);
    this.shader.v2('u_cam', camX, camY);
    this.shader.f('u_time', time);
    this.shader.f('u_horizon', horizonY);
    this.shader.v3('u_zenith', ...L.skyZenith);
    this.shader.v3('u_mid', ...L.skyMid);
    this.shader.v3('u_horizonCol', ...L.skyHorizon);
    this.shader.v3('u_haze', ...L.haze);
    this.shader.v3('u_sun', ...L.sunColor);
    this.shader.v2('u_sunDir', L.sunX, L.sunY);
    this.shader.f('u_night', L.night);
    this.shader.f('u_rain', rain);
    this.shader.v3('u_waterNear', ...waterNear);
    this.tri.draw();
    gl.enable(gl.BLEND);
  }
}
