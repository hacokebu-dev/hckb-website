import type { ReactNode } from 'react';

// Relative imports only / no hooks: also rendered at build time by
// scripts/generate-prerender-pages.ts so the static HTML matches the app's markup.

interface ArticleViewProps {
  variant: 'blog' | 'project';
  title: string;
  date: string;
  category?: string;
  children: ReactNode;
}

const ArticleView = ({ variant, title, date, category, children }: ArticleViewProps) => {
  const header = (
    <header className="mb-12">
      <div className="flex items-center gap-4 mb-6">
        <span className="text-ivory text-[1.5rem]">{date}</span>
        {variant === 'blog' && category && (
          <>
            <span className="text-ivory">|</span>
            <span className="text-ivory text-[1.5rem]">{category}</span>
          </>
        )}
      </div>
      <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-[#ffffff] !leading-[1.3]">{title}</h1>
    </header>
  );

  const content = (
    <>
      {header}
      <div className="markdown-content">{children}</div>
    </>
  );

  return (
    <article className="py-12 md:py-16">
      <div className="container-main">
        {variant === 'blog' ? <div className="max-w-[800px] mx-auto">{content}</div> : content}
      </div>
    </article>
  );
};

export default ArticleView;
