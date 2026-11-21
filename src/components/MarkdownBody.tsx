import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';

// Relative imports only: this component is also rendered at build time by
// scripts/generate-prerender-pages.ts (renderToStaticMarkup), so the HTML crawlers
// receive is identical to what the app renders.

const blogComponents: Components = {
  img: ({ src, alt, className }) => {
    const hasStoreBadgeClass = className?.split(' ').includes('store-badge');

    if (hasStoreBadgeClass) {
      return <img src={src} alt={alt || ''} loading="lazy" className="store-badge" />;
    }

    return (
      <div className="w-full my-8">
        <img src={src} alt={alt || ''} loading="lazy" className="w-full h-auto" />
      </div>
    );
  },
};

interface MarkdownBodyProps {
  content: string;
  variant: 'blog' | 'project';
}

const MarkdownBody = ({ content, variant }: MarkdownBodyProps) => (
  <ReactMarkdown
    remarkPlugins={[remarkGfm]}
    rehypePlugins={[rehypeRaw]}
    components={variant === 'blog' ? blogComponents : undefined}
  >
    {content}
  </ReactMarkdown>
);

export default MarkdownBody;
