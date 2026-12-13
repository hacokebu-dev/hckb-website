import * as fs from 'fs';
import * as path from 'path';
import { firstImage, markdownExcerpt, parseFrontmatter } from '../../src/lib/frontmatter';
import { gitLastModified } from './git';
import { shareableImage, webpVariant } from './images';

export type ContentKind = 'blog' | 'projects';
export type Lang = 'en' | 'ko';

export const CONTENT_DIR = path.join(process.cwd(), 'src', 'content');

/**
 * Frontmatter + derived fields for every markdown file of one kind/language.
 * This is the single source for the `virtual:content-meta` module (vite.config.ts),
 * the prerendered pages, and the sitemap. Shape matches `virtual:content-meta` in src/vite-env.d.ts.
 */
export function readContentMeta(kind: ContentKind, lang: Lang) {
  const dir = path.join(CONTENT_DIR, kind, lang);
  if (!fs.existsSync(dir)) return [];

  return fs
    .readdirSync(dir)
    .filter((file) => file.endsWith('.md'))
    .map((file) => {
      const filePath = path.join(dir, file);
      const { data, content } = parseFrontmatter(fs.readFileSync(filePath, 'utf-8'));
      const bodyImage = firstImage(content);
      const base = {
        id: data.id || '',
        title: data.title || '',
        date: data.date || '',
        description: data.description,
        // og:image: explicit ogImage → project thumbnail → first image in the body
        ogImage: shareableImage(data.ogImage || data.thumbnail || bodyImage),
        excerpt: markdownExcerpt(content),
        modified: gitLastModified(filePath),
        file: `/src/content/${kind}/${lang}/${file}`,
      };
      return kind === 'blog'
        ? {
            ...base,
            category: data.category || '',
            previewImage: webpVariant(bodyImage) || bodyImage,
            previewVideo: bodyImage ? undefined : content.match(/<video\b[^>]*\s+src\s*=\s*["']([^"']+)["']/i)?.[1],
          }
        : {
            ...base,
            number: data.number || '',
            thumbnail: data.thumbnail || '',
            thumbnailWebp: webpVariant(data.thumbnail),
            appType: data.appType,
            appOs: data.appOs,
            appCategory: data.appCategory,
            appUrl: data.appUrl,
          };
    })
    .filter((entry) => entry.id);
}

/** Markdown body (frontmatter stripped) of a content file, by its `file` key. */
export function readBody(fileKey: string): string {
  return parseFrontmatter(fs.readFileSync(path.join(process.cwd(), fileKey), 'utf-8')).content;
}
