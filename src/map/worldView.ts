const WORLD_WIDTH_AT_ZOOM_0 = 512;
// Below this zoom there are no country labels to show
const MIN_WORLD_ZOOM = 1.05;

export const WORLD_CENTER: [number, number] = [10, 23];

/**
 * The zoom at which the world fills the frame's width. Narrow (phone) frames
 * stay a little closer in so that countries remain readable.
 */
export const getWorldZoom = (containerWidth: number) =>
  Math.max(Math.log2(containerWidth / WORLD_WIDTH_AT_ZOOM_0), MIN_WORLD_ZOOM);
