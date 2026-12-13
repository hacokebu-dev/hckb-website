import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import Seo from '@/components/Seo';
import ArticleView from '@/components/ArticleView';
import MarkdownBody from '@/components/MarkdownBody';
import { getPrerenderedBody } from '@/lib/prerender';
import { useContentBody } from '@/hooks/useContentBody';
import { blogPostingJsonLd } from '@/lib/structuredData';
import Layout from '@/components/Layout';
import { getBlogPost, getBlogPosts } from '@/lib/content';
import { useLanguage } from '@/hooks/useLanguage';

const BlogDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { currentLang, getLocalizedPath } = useLanguage();
  const { pathname } = useLocation();

  const post = getBlogPost(id || '', currentLang as 'en' | 'ko');
  const allPosts = getBlogPosts(currentLang as 'en' | 'ko');
  const body = useContentBody('blog', currentLang, post?.file);
  const currentIndex = allPosts.findIndex((item) => item.id === id);
  const previousPost = currentIndex > 0 ? allPosts[currentIndex - 1] : null;
  const nextPost = currentIndex >= 0 && currentIndex < allPosts.length - 1 ? allPosts[currentIndex + 1] : null;

  const truncateTitle = (title: string, maxLength = 30) => {
    if (title.length <= maxLength) return title;
    return `${title.slice(0, maxLength)}...`;
  };

  if (!post) {
    return (
      <Layout>
        <Seo
          title="Post not found | HACO & KEBU"
          description="Post not found"
          path={getLocalizedPath(`/blog/${id}/`)}
          noindex
        />
        <div className="container-main py-24 text-center">
          <h1 className="text-2xl text-ivory">Post not found</h1>
        </div>
      </Layout>
    );
  }

  const metaDescription = post.description || post.excerpt;
  const canonicalPath = getLocalizedPath(`/blog/${id}/`);
  const prerenderedBody = getPrerenderedBody(pathname);

  const blogPostingSchema = blogPostingJsonLd({
    lang: currentLang,
    title: post.title,
    description: metaDescription,
    date: post.date,
    modified: post.modified,
    path: canonicalPath,
    image: post.ogImage,
  });

  return (
    <Layout>
      <Seo
        title={`${post.title} | HACO & KEBU Blog`}
        description={metaDescription}
        path={canonicalPath}
        image={post.ogImage}
        type="article"
      />
      <Helmet>
        <script type="application/ld+json">
          {JSON.stringify(blogPostingSchema)}
        </script>
      </Helmet>
      <ArticleView variant="blog" title={post.title} date={post.date} category={post.category}>
        {body !== null ? (
          <MarkdownBody content={body} variant="blog" />
        ) : (
          prerenderedBody && <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: prerenderedBody }} />
        )}
      </ArticleView>

      {(previousPost || nextPost) && (
        <section className="py-8 border-t border-ivory/20">
          <nav className="container-main" aria-label="Post navigation">
            <div className="flex items-center justify-between gap-4">
              <div className="w-1/2">
                {previousPost ? (
                  <Link
                    to={getLocalizedPath(`/blog/${previousPost.id}/`)}
                    className="group inline-flex items-center gap-2 text-left text-ivory hover:text-accent transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4 shrink-0" />
                    <span className="hidden lg:inline text-[1.05rem]">
                      {truncateTitle(previousPost.title)}
                    </span>
                    <span className="lg:hidden text-[1rem]">{currentLang === 'ko' ? '이전' : 'Prev'}</span>
                  </Link>
                ) : (
                  <div />
                )}
              </div>

              <div className="w-1/2">
                {nextPost ? (
                  <Link
                    to={getLocalizedPath(`/blog/${nextPost.id}/`)}
                    className="group inline-flex items-center justify-end gap-2 w-full text-right text-ivory hover:text-accent transition-colors"
                  >
                    <span className="hidden lg:inline text-[1.05rem]">
                      {truncateTitle(nextPost.title)}
                    </span>
                    <span className="lg:hidden text-[1rem]">{currentLang === 'ko' ? '다음' : 'Next'}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </Link>
                ) : (
                  <div />
                )}
              </div>
            </div>
          </nav>
        </section>
      )}
    </Layout>
  );
};

export default BlogDetail;
