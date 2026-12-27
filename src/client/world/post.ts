/** Final pass: scales the 320x180 buffer up to the window with nearest
 *  filtering, and adds the touches that are cheaper in screen space than
 *  in the scene — bloom around light sources, a vignette, and a warm/cool
 *  grade that follows the time of day. */

import { FS_VERT, FullscreenTri, Shader, type GL } from '../engine/gl';

const FRAG = `#version 300 es
precision mediump float;

in vec2 v_uv;
out vec4 o;

uniform sampler2D u_tex;
uniform vec2  u_size;     // internal resolution
uniform float u_bloom;
uniform float u_vignette;
uniform vec3  u_grade;    // per-channel multiplier
uniform float u_night;
uniform float u_flash;    // white flash, used on a catch

vec3 sampleAt(vec2 uv) {
  return texture(u_tex, uv).rgb;
}

void main() {
  vec2 texel = 1.0 / u_size;
  vec3 base = sampleAt(v_uv);

  // --- dreamy two-ring bloom. A soft inner ring carries window and lantern
  // light; a wider outer ring gives neon and sunset a gentle airbrushed
  // halo. Only values already above the highlight threshold contribute, so
  // cheeks and painted walls do not fog over.
  vec3 sum = vec3(0.0);
  const int TAPS = 8;
  for (int i = 0; i < TAPS; i++) {
    float a = (float(i) / float(TAPS)) * 6.2831853 + 0.39;
    vec2 off = vec2(cos(a), sin(a));
    sum += sampleAt(v_uv + off * texel * 2.4);
    sum += sampleAt(v_uv + off * texel * 5.4);
  }
  sum /= float(TAPS * 2);
  float lum = dot(sum, vec3(0.299, 0.587, 0.114));
  float halo = smoothstep(0.58, 0.94, lum);
  vec3 bright = sum * halo * halo * vec3(1.05, 0.99, 1.08);
  vec3 col = base + bright * u_bloom;

  // --- grade, then a gentle saturation / contrast polish. Pixel art keeps
  // its hard edges; what changes is that the midtones stop looking dusty.
  col *= u_grade;
  float l = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(vec3(l), col, 1.12);
  col = mix(col, smoothstep(0.0, 1.0, clamp(col, 0.0, 1.0)), 0.16);

  // --- night cools shadows into moonlit indigo rather than crushing them
  // to black, so lit windows and neon read as warm islands.
  col = mix(col, col * vec3(0.88, 0.93, 1.10) + vec3(0.012, 0.016, 0.040), u_night * 0.50);

  // --- vignette: a framing edge, not a hole
  vec2 d = v_uv - 0.5;
  float vig = 1.0 - dot(d, d) * u_vignette;
  col *= vig;

  col += u_flash;
  o = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

export class Post {
  private shader: Shader;
  private tri: FullscreenTri;

  constructor(private gl: GL) {
    this.shader = new Shader(gl, FS_VERT, FRAG, 'post');
    this.tri = new FullscreenTri(gl);
  }

  draw(
    tex: WebGLTexture, w: number, h: number,
    bloom: number, vignette: number,
    grade: [number, number, number], night: number, flash: number,
  ): void {
    const gl = this.gl;
    gl.disable(gl.BLEND);
    this.shader.use();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    this.shader.i('u_tex', 0);
    this.shader.v2('u_size', w, h);
    this.shader.f('u_bloom', bloom);
    this.shader.f('u_vignette', vignette);
    this.shader.v3('u_grade', ...grade);
    this.shader.f('u_night', night);
    this.shader.f('u_flash', flash);
    this.tri.draw();
    gl.enable(gl.BLEND);
  }
}
