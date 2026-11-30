export interface Crop { zoom: number; x: number; y: number }
export const loadImg = (src: string) => new Promise<HTMLImageElement>((res, rej) => {
  const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('Could not read this image.')); i.src = src
})
/** Validates a file and returns a JPEG data URL downscaled to max 900px. */
export async function readDownscaled(file: File, max = 900): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('Please choose an image file (JPG, PNG or WebP).')
  if (file.size > 10 * 1024 * 1024) throw new Error('This image is larger than 10 MB.')
  const url = URL.createObjectURL(file)
  try {
    const img = await loadImg(url), k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight))
    const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k)
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
    return c.toDataURL('image/jpeg', 0.85)
  } finally { URL.revokeObjectURL(url) }
}