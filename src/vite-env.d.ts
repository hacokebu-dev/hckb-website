/// <reference types="vite/client" />

declare module 'virtual:content-meta' {
  interface ContentMetaBase {
    id: string;
    title: string;
    date: string;
    description?: string;
    ogImage?: string;
    /** Plain-text excerpt of the body, used when description is missing. */
    excerpt: string;
    /** YYYY-MM-DD of the last git commit touching the file */
    modified?: string;
    /** Glob key of the source file, e.g. /src/content/blog/en/foo.md */
    file: string;
  }

  export interface BlogPostMeta extends ContentMetaBase {
    category: string;
    previewImage?: string;
    previewVideo?: string;
  }

  export interface ProjectMeta extends ContentMetaBase {
    number: string;
    thumbnail: string;
    /** WebP version of the thumbnail for on-page display */
    thumbnailWebp?: string;
    appType?: string;
    appOs?: string;
    appCategory?: string;
    appUrl?: string;
  }

  const contentMeta: {
    blog: { en: BlogPostMeta[]; ko: BlogPostMeta[] };
    projects: { en: ProjectMeta[]; ko: ProjectMeta[] };
  };
  export default contentMeta;
}
