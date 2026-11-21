import contentMeta from 'virtual:content-meta';
import type { BlogPostMeta, ProjectMeta } from 'virtual:content-meta';
import { contentDateToTimestamp, parseFrontmatter } from './frontmatter';

export type Lang = 'en' | 'ko';
export type BlogPost = BlogPostMeta;
export type Project = ProjectMeta;

// Frontmatter for every post/project is extracted at build time (see vite.config.ts),
// so list pages never download markdown bodies. Bodies are loaded on demand per detail page.
const bodyLoaders = {
  blog: {
    en: import.meta.glob<string>('/src/content/blog/en/*.md', { query: '?raw', import: 'default' }),
    ko: import.meta.glob<string>('/src/content/blog/ko/*.md', { query: '?raw', import: 'default' }),
  },
  projects: {
    en: import.meta.glob<string>('/src/content/projects/en/*.md', { query: '?raw', import: 'default' }),
    ko: import.meta.glob<string>('/src/content/projects/ko/*.md', { query: '?raw', import: 'default' }),
  },
};

const sortedBlog: Record<Lang, BlogPost[]> = {
  en: [...contentMeta.blog.en].sort((a, b) => contentDateToTimestamp(b.date) - contentDateToTimestamp(a.date)),
  ko: [...contentMeta.blog.ko].sort((a, b) => contentDateToTimestamp(b.date) - contentDateToTimestamp(a.date)),
};

const sortedProjects: Record<Lang, Project[]> = {
  en: [...contentMeta.projects.en].sort((a, b) => parseInt(b.number) - parseInt(a.number)),
  ko: [...contentMeta.projects.ko].sort((a, b) => parseInt(b.number) - parseInt(a.number)),
};

/** Blog posts, newest first. */
export function getBlogPosts(lang: Lang): BlogPost[] {
  return sortedBlog[lang];
}

export function getBlogPost(id: string, lang: Lang): BlogPost | null {
  return sortedBlog[lang].find((post) => post.id === id) || null;
}

/** Projects, highest number first. */
export function getProjects(lang: Lang): Project[] {
  return sortedProjects[lang];
}

export function getProject(id: string, lang: Lang): Project | null {
  return sortedProjects[lang].find((project) => project.id === id) || null;
}

/** Loads the markdown body (frontmatter stripped) for a post or project. */
export async function loadBody(type: 'blog' | 'projects', lang: Lang, file: string): Promise<string> {
  const loader = bodyLoaders[type][lang][file];
  if (!loader) return '';
  return parseFrontmatter(await loader()).content;
}

// Categories for blog filtering
export const categories = [
  { id: 'all', name: 'All', nameKo: '전체' },
  { id: 'makingstory', name: 'Making Story', nameKo: '제작기' },
  { id: 'notes', name: 'Notes', nameKo: '노트' },
  // { id: 'category2', name: 'Category2', nameKo: '카테고리2' },
  // { id: 'category3', name: 'Category3', nameKo: '카테고리3' },
];
