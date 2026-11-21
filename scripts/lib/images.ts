import * as fs from 'fs';
import * as path from 'path';

const PUBLIC_DIR = path.join(process.cwd(), 'public');

/** Prefer the JPG/PNG original for og:image (some link-preview crawlers don't support WebP). */
export function shareableImage(src: string | undefined): string | undefined {
  if (!src || !src.startsWith('/') || !src.endsWith('.webp')) return src;
  for (const ext of ['.jpg', '.jpeg', '.png']) {
    const candidate = src.replace(/\.webp$/, ext);
    if (fs.existsSync(path.join(PUBLIC_DIR, candidate))) return candidate;
  }
  return src;
}

/** WebP sibling of a JPG/PNG under public/, if one exists (for on-page display). */
export function webpVariant(src: string | undefined): string | undefined {
  if (!src || !src.startsWith('/') || !/\.(jpe?g|png)$/i.test(src)) return undefined;
  const candidate = src.replace(/\.(jpe?g|png)$/i, '.webp');
  return fs.existsSync(path.join(PUBLIC_DIR, candidate)) ? candidate : undefined;
}
