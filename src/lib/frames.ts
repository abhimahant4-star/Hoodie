/** Raise this after replacing product images, so browsers drop the copies they have cached. */
const VERSION = 3;

export const assetPath = (folder: string, name: string) => `${folder}/${name}.webp?v=${VERSION}`;

export const framePath = (folder: string, frame: number) => assetPath(folder, String(frame).padStart(2, "0"));

/** Frame 1 faces the camera, so the frame halfway round is the back. */
export const backFrame = (count: number) => Math.floor(count / 2) + 1;
