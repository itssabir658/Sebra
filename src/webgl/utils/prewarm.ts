import type * as THREE from 'three';

/**
 * Compile every scene's shaders up front (§2.3 boot sequence). Scenes hidden by the
 * director are forced visible for the compile pass, then restored.
 */
export function prewarm(gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera) {
  const hidden: THREE.Object3D[] = [];
  scene.traverse((o) => {
    if (o.userData.sceneId && !o.visible) {
      hidden.push(o);
      o.visible = true;
    }
  });
  gl.compile(scene, camera);
  for (const o of hidden) o.visible = false;
}
