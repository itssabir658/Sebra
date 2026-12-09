/* Hairline line material: flat color, per-scene dissolve via uFade. */
export const hairlineVertex = /* glsl */ `
  void main() {
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const hairlineFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;   // base hairline alpha (0.06 / 0.12 tokens)
  uniform float uFade;      // 0..1 scene crossfade, driven by SceneDirector
  uniform float uFogNear;
  uniform float uFogFar;
  void main() {
    // Distance falloff keeps far geometry quieter than near geometry. View depth is
    // reconstructed per fragment (1/w), so long lines that cross the near plane
    // (runway floor) don't get a wrongly interpolated depth.
    float depth = 1.0 / gl_FragCoord.w;
    float fog = 1.0 - smoothstep(uFogNear, uFogFar, depth);
    gl_FragColor = vec4(uColor, uOpacity * uFade * fog);
    // Uniform colors are linear (THREE.Color); encode to the sRGB output like built-in materials.
    #include <colorspace_fragment>
  }
`;
