/**
 * The free camera used by the threshold and constellation scenes (§2.1): a fixed
 * vertical field of view looking down -Z from CAM_Z. Shared by SceneDirector (which
 * moves the camera) and anything that places objects by viewport fraction.
 */
export const FREE_FOV = 35;
export const CAM_Z = 12;

/** Half of the visible height, in world units, on the z = 0 plane. */
export const HALF_HEIGHT = Math.tan((FREE_FOV * Math.PI) / 360) * CAM_Z;
