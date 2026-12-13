import { useMemo } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { firstImage } from '../lib/frontmatter';
import ArticleVideo from './ArticleVideo';

// Relative imports only: this component is also rendered at build time by
// scripts/generate-prerender-pages.ts (renderToStaticMarkup), so the HTML crawlers
// receive is identical to what the app renders.

interface MarkdownBodyProps {
  content: string;
  variant: 'blog' | 'project';
}

const MarkdownBody = ({ content, variant }: MarkdownBodyProps) => {
  const isBlog = variant === 'blog';
  const startsWithImage = /^(?:<img\b|!\[)/i.test(content.trimStart());
  const cover = !isBlog || startsWithImage ? firstImage(content) : undefined;
  const components = useMemo<Components>(() => ({
    a: ({ node: _node, href, ...props }) => (
      <a {...props} href={href?.replace(/^(\/(?:ko\/)?(?:blog|project)(?:\/[\w-]+)*)(?=[?#]|$)/, '$1/')} />
    ),
    video: ({ node: _node, ...props }) => <ArticleVideo {...props} />,
    img: ({ node: _node, src, alt, className, loading, ...props }) => {
      const isBadge = className?.split(/\s+/).includes('store-badge');
      const image = (
        <img
          {...props}
          src={src}
          alt={alt || ''}
          loading={loading ?? (cover && src === cover ? 'eager' : 'lazy')}
          className={isBlog && !isBadge ? 'w-full h-auto' : className}
        />
      );
      return isBlog && !isBadge ? <div className="w-full my-8">{image}</div> : image;
    },
  }), [cover, isBlog]);

  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]} components={components}>
      {content}
    </ReactMarkdown>
  );
};

export default MarkdownBody;
