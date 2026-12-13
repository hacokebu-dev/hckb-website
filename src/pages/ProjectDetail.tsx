import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import Seo from '@/components/Seo';
import ArticleView from '@/components/ArticleView';
import MarkdownBody from '@/components/MarkdownBody';
import { getPrerenderedBody } from '@/lib/prerender';
import { useContentBody } from '@/hooks/useContentBody';
import { projectJsonLd } from '@/lib/structuredData';
import Layout from '@/components/Layout';
import { getProject, getProjects } from '@/lib/content';
import { useLanguage } from '@/hooks/useLanguage';

const ProjectDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { currentLang, getLocalizedPath } = useLanguage();
  const { pathname } = useLocation();

  const project = getProject(id || '', currentLang as 'en' | 'ko');
  const allProjects = getProjects(currentLang as 'en' | 'ko');
  const body = useContentBody('projects', currentLang, project?.file);
  const currentIndex = allProjects.findIndex((item) => item.id === id);
  const previousProject = currentIndex > 0 ? allProjects[currentIndex - 1] : null;
  const nextProject = currentIndex >= 0 && currentIndex < allProjects.length - 1 ? allProjects[currentIndex + 1] : null;

  const truncateTitle = (title: string, maxLength = 30) => {
    if (title.length <= maxLength) return title;
    return `${title.slice(0, maxLength)}...`;
  };

  if (!project) {
    return (
      <Layout>
        <Seo
          title="Project not found | HACO & KEBU"
          description="Project not found"
          path={getLocalizedPath(`/project/${id}/`)}
          noindex
        />
        <div className="container-main py-24 text-center">
          <h1 className="text-2xl text-ivory">Project not found</h1>
        </div>
      </Layout>
    );
  }

  const metaDescription = project.description || project.excerpt;
  const ogImage = project.ogImage;
  const canonicalPath = getLocalizedPath(`/project/${id}/`);
  const prerenderedBody = getPrerenderedBody(pathname);

  const creativeWorkSchema = projectJsonLd({
    lang: currentLang,
    title: project.title,
    description: metaDescription,
    date: project.date,
    modified: project.modified,
    path: canonicalPath,
    image: ogImage,
    appType: project.appType,
    appOs: project.appOs,
    appCategory: project.appCategory,
    appUrl: project.appUrl,
  });

  return (
    <Layout>
      <Seo
        title={`${project.title} | HACO & KEBU Projects`}
        description={metaDescription}
        path={canonicalPath}
        image={ogImage}
        type="article"
      />
      <Helmet>
        <script type="application/ld+json">
          {JSON.stringify(creativeWorkSchema)}
        </script>
      </Helmet>
      <ArticleView variant="project" title={project.title} date={project.date}>
        {body !== null ? (
          <MarkdownBody content={body} variant="project" />
        ) : (
          prerenderedBody && <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: prerenderedBody }} />
        )}
      </ArticleView>

      {(previousProject || nextProject) && (
        <section className="py-8 border-t border-ivory/20">
          <nav className="container-main" aria-label="Project navigation">
            <div className="flex items-center justify-between gap-4">
              <div className="w-1/2">
                {previousProject ? (
                  <Link
                    to={getLocalizedPath(`/project/${previousProject.id}/`)}
                    className="group inline-flex items-center gap-2 text-left text-ivory hover:text-accent transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4 shrink-0" />
                    <span className="hidden lg:inline text-[1.05rem]">
                      {truncateTitle(previousProject.title)}
                    </span>
                    <span className="lg:hidden text-[1rem]">{currentLang === 'ko' ? '이전' : 'Prev'}</span>
                  </Link>
                ) : (
                  <div />
                )}
              </div>

              <div className="w-1/2">
                {nextProject ? (
                  <Link
                    to={getLocalizedPath(`/project/${nextProject.id}/`)}
                    className="group inline-flex items-center justify-end gap-2 w-full text-right text-ivory hover:text-accent transition-colors"
                  >
                    <span className="hidden lg:inline text-[1.05rem]">
                      {truncateTitle(nextProject.title)}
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

export default ProjectDetail;
