import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Seo from '@/components/Seo';
import { LIST_DESCRIPTION } from '@/lib/siteCopy';
import Layout from '@/components/Layout';
import ListPagination from '@/components/ListPagination';
import { getBlogPosts, categories } from '@/lib/content';
import { listPageItems, listPagePath } from '@/lib/listPages';
import { useLanguage } from '@/hooks/useLanguage';
import { useListPage } from '@/hooks/useListPage';
import NotFound from './NotFound';

const BlogList = () => {
  const { t } = useTranslation();
  const { getLocalizedPath, currentLang } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const category = categories.find((item) => item.id === searchParams.get('category')) ?? categories[0];
  const selectedCategory = category.id;
  const allPosts = getBlogPosts(currentLang);
  const counts = { en: getBlogPosts('en').length, ko: getBlogPosts('ko').length };
  const selectedLabels = [category.id, category.name, category.nameKo].map((label) => label.toLowerCase());
  const filteredPosts = selectedCategory === 'all'
    ? allPosts
    : allPosts.filter((post) => selectedLabels.includes(post.category.toLowerCase()));

  const { page, canonical, alternates, totalPages, notFound, redirect } = useListPage(
    'blog', currentLang, counts, filteredPosts.length,
  );
  const paginatedPosts = listPageItems('blog', filteredPosts, page);
  const hrefFor = (number: number, categoryId = selectedCategory) =>
    listPagePath('blog', currentLang, number) + (categoryId === 'all' ? '' : `?category=${categoryId}`);

  if (notFound) return <NotFound />;
  if (redirect) return <Navigate to={redirect} replace />;

  return (
    <Layout alternatePaths={alternates}>
      <Seo title={currentLang === 'ko' ? '블로그 | HACO&KEBU' : 'Blog | HACO&KEBU'} description={LIST_DESCRIPTION.blog[currentLang]} path={canonical} />
      <div className="py-12 md:py-16">
        <div className="container-main">
          {/* Category Filter */}
          <div className="flex gap-3 mb-6 overflow-x-auto scrollbar-hide">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => navigate(hrefFor(1, category.id))}
                className={`category-filter ${selectedCategory === category.id ? 'category-filter-active' : 'text-ivory'
                  }`}
              >
                {currentLang === 'ko' ? category.nameKo : category.name}
              </button>
            ))}
          </div>

          {/* Blog List */}
          {paginatedPosts.length > 0 ? (
            <div>
              {paginatedPosts.map((post) => (
                <Link
                  key={post.id}
                  to={getLocalizedPath(`/blog/${post.id}`)}
                  className="blog-item blog-item-bordered group"
                >
                  <h2 className="blog-item-title">
                    {post.title}
                  </h2>
                  <span className="blog-item-date">
                    {post.date}
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-lg">{t('blogList.empty')}</p>
          )}

          <ListPagination page={page} totalPages={totalPages} hrefFor={hrefFor} className="mt-12" />
        </div>
      </div>
    </Layout>
  );
};

export default BlogList;
