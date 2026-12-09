/* Flat tonal fill (per-vertex color) for runway section planes; alpha = scene dissolve. */
export const fillVertex = /* glsl */ `
  attribute vec3 color;
  varying vec3 vColor;
  void main() {
    vColor = color;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const fillFragment = /* glsl */ `
  uniform float uFade;
  varying vec3 vColor;
  void main() {
    gl_FragColor = vec4(vColor, uFade);
    #include <colorspace_fragment>
  }
`;
