/* Hairline line material: flat color, per-scene dissolve via uFade. */
export const hairlineVertex = /* glsl */ `
  varying float vDepth;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

export const hairlineFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;   // base hairline alpha (0.06 / 0.12 tokens)
  uniform float uFade;      // 0..1 scene crossfade, driven by SceneDirector
  uniform float uFogNear;
  uniform float uFogFar;
  varying float vDepth;
  void main() {
    // Distance falloff keeps far geometry quieter than near geometry.
    float fog = 1.0 - smoothstep(uFogNear, uFogFar, vDepth);
    gl_FragColor = vec4(uColor, uOpacity * uFade * fog);
    // Uniform colors are linear (THREE.Color); encode to the sRGB output like built-in materials.
    #include <colorspace_fragment>
  }
`;
