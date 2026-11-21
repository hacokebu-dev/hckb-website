import { useEffect, useState } from 'react';
import { loadBody, type Lang } from '@/lib/content';

/** Loads a markdown body on demand; returns null while loading. */
export const useContentBody = (type: 'blog' | 'projects', lang: Lang, file: string | undefined) => {
  const [loaded, setLoaded] = useState<{ file: string; body: string } | null>(null);

  useEffect(() => {
    if (!file) return;
    let cancelled = false;
    loadBody(type, lang, file).then((body) => {
      if (!cancelled) setLoaded({ file, body });
    });
    return () => {
      cancelled = true;
    };
  }, [type, lang, file]);

  return loaded && loaded.file === file ? loaded.body : null;
};
