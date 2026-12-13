export const colorVertexSource = `#version 300 es
in vec2 aPosition;
out vec2 vUv;

void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

const overlaySource = `
vec3 overlay(vec3 base, vec3 light) {
  return mix(2.0 * base * light, 1.0 - 2.0 * (1.0 - base) * (1.0 - light), step(0.5, base));
}
`;

export const colorFragmentSource = `#version 300 es
precision highp float;
in vec2 vUv;
uniform float uAspect;
uniform float uSeconds;
uniform vec2 uPointer;
out vec4 color;
${overlaySource}

vec3 cellRandom(vec2 cell) {
  return fract(sin(vec3(dot(cell, vec2(127.1, 311.7)),
    dot(cell, vec2(269.5, 183.3)), dot(cell, vec2(419.2, 371.9)))) * 43758.5453);
}

float movingCells(vec2 uv, float phase) {
  vec2 cell = floor(uv);
  vec2 local = fract(uv);
  vec2 average = vec2(0.0);
  for (int y = -2; y <= 2; ++y) {
    for (int x = -2; x <= 2; ++x) {
      vec2 neighbor = vec2(float(x), float(y));
      vec3 random = cellRandom(cell + neighbor);
      vec2 drift = 0.5 * vec2(sin(phase + random.x * 6.28), cos(phase + random.y * 6.28));
      float weight = 1.0 - smoothstep(0.0, 1.414, length(neighbor + random.xy + drift - local));
      average += weight * vec2(random.z, 1.0);
    }
  }
  return average.x / max(average.y, 1e-5);
}

vec3 palette(float phase) {
  const vec3 dark = vec3(47.0, 39.0, 0.0) / 255.0;
  const vec3 pink = vec3(255.0, 117.0, 202.0) / 255.0;
  const float tau = 6.2831853;
  vec3 amplitude = (pink - dark) * 0.5;
  vec3 axis = normalize(amplitude);
  vec3 tangent = normalize(cross(axis, vec3(1.0, 0.0, 0.0)));
  vec3 color = (dark + pink) * 0.5 + amplitude * cos(tau * phase);
  color += (0.24 * length(amplitude) + 0.02) * 0.63 *
    (tangent * sin(tau * (phase * 2.0 + 0.123)) + cross(axis, tangent) * sin(tau * (phase * 3.0 + 0.437)));
  return 1.0 / (1.0 + exp(0.25 - 4.0 * color) * 7.5);
}

void main() {
  vec2 aspect = vec2(uAspect, 1.0);
  float cells = movingCells((vUv - 0.5) * aspect * 2.56, uSeconds * 0.78);
  vec3 base = palette(mix(0.5, cells, 1.35) + 0.31 + uSeconds * 0.078);
  vec2 center = mix(vec2(0.5), uPointer, 0.67);
  float luminance = dot(base, vec3(0.299, 0.587, 0.114));
  float shift = (luminance - 0.5) * 0.16;
  float radius = length((vUv - center) * aspect) * 0.5;
  float glow = (1.0 - smoothstep(0.146 + shift, 0.438 + shift, radius)) * 0.84;
  color = vec4(mix(base, overlay(base, vec3(0.0, 190.0, 248.0) / 255.0), glow), 1.0);
}
`;

export const flowVertexSource = `#version 300 es
precision highp float;
in vec2 aPosition;
uniform float uAspect;
uniform float uSeconds;
uniform float uVerticalSpan;
out vec2 vWarpedUv;

vec3 gradient(vec3 cell) {
  vec3 seed = fract(cell * vec3(0.1031, 0.11369, 0.13787));
  seed += dot(seed, seed.yxz + 19.19);
  return 2.0 * fract((seed.xxy + seed.yzz) * seed.zyx) - 1.0;
}

float gradientNoise(vec3 p) {
  vec3 cell = floor(p);
  vec3 local = fract(p);
  vec3 weight = local * local * (3.0 - 2.0 * local);
  float noise = 0.0;
  for (int z = 0; z <= 1; ++z) {
    for (int y = 0; y <= 1; ++y) {
      for (int x = 0; x <= 1; ++x) {
        vec3 corner = vec3(float(x), float(y), float(z));
        vec3 blend = mix(1.0 - weight, weight, corner);
        noise += dot(local - corner, gradient(cell + corner)) * blend.x * blend.y * blend.z;
      }
    }
  }
  return noise;
}

void main() {
  vec2 uv = aPosition * 0.5 + 0.5;
  uv.y = 0.5 + (uv.y - 0.5) * uVerticalSpan;
  vec2 aspect = vec2(uAspect, 1.0);
  float frequency = 2.1 / (uAspect + 1.0);
  for (int stepIndex = 0; stepIndex < 8; ++stepIndex) {
    vec2 p = ((uv - 0.5) * aspect + vec2(-0.00174, 0.00836)) * frequency;
    float angle = (gradientNoise(vec3(p, uSeconds * 0.0996)) - 0.5) * 18.84956;
    uv += vec2(cos(angle), sin(angle)) * 0.0144;
  }
  vWarpedUv = uv;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

export const flowFragmentSource = `#version 300 es
precision highp float;
in vec2 vWarpedUv;
uniform sampler2D uColor;
uniform float uSeconds;
out vec4 color;
${overlaySource}

vec3 grain(vec2 pixel) {
  vec3 p = fract(vec3(pixel.xyx + vec3(0.0, 71.0, 113.0)) * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.xxy + p.yzz) * p.zyx);
}

void main() {
  vec3 base = texture(uColor, vWarpedUv).rgb;
  vec3 noise = grain(gl_FragCoord.xy + mod(floor(uSeconds * 30.0), 241.0));
  color = vec4(mix(base, overlay(base, noise), 0.13), 1.0);
}
`;
