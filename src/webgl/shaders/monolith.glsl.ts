/*
 * Obsidian monolith: near-black glass slab. No lights, no textures.
 * - Fresnel rim lifts grazing faces toward ink (the "edge" of the glass).
 * - A faint view-dependent band fakes refraction through the slab.
 */
export const monolithVertex = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vLocal;
  void main() {
    vLocal = position;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vView = normalize(-mv.xyz);
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mv;
  }
`;

export const monolithFragment = /* glsl */ `
  uniform vec3 uBase;     // obsidian/carbon body
  uniform vec3 uEdge;     // ink, used only at grazing angles
  uniform float uRim;     // rim strength (kept low: no glow)
  uniform float uFade;    // scene dissolve
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vLocal;
  void main() {
    float ndv = clamp(dot(normalize(vNormal), normalize(vView)), 0.0, 1.0);
    float fresnel = pow(1.0 - ndv, 4.0);

    // Refraction band: a soft vertical sheen that slides with the view direction.
    float band = vLocal.x * 1.4 + vNormal.x * 0.6 + sin(uTime * 0.05) * 0.2;
    float sheen = smoothstep(0.35, 0.0, abs(band - 0.25)) * 0.022;

    vec3 col = uBase + uEdge * (fresnel * uRim + sheen);
    gl_FragColor = vec4(col * uFade, 1.0);
    #include <colorspace_fragment>
  }
`;
