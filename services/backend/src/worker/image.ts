import sharp from 'sharp';

export async function createThumbnails(inputBuffer: Buffer) {
  const preview = await sharp(inputBuffer).resize(800).webp({ quality: 80 }).toBuffer();
  const thumb = await sharp(inputBuffer).resize(200).webp({ quality: 70 }).toBuffer();
  return { preview, thumb };
}

