import { Link, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Seo from '@/components/Seo';
import { LIST_DESCRIPTION } from '@/lib/siteCopy';
import Layout from '@/components/Layout';
import ListPagination from '@/components/ListPagination';
import { getProjects } from '@/lib/content';
import { listPageItems, listPagePath } from '@/lib/listPages';
import { useLanguage } from '@/hooks/useLanguage';
import { useListPage } from '@/hooks/useListPage';
import NotFound from './NotFound';

const ProjectList = () => {
  const { t } = useTranslation();
  const { getLocalizedPath, currentLang } = useLanguage();
  const allProjects = getProjects(currentLang);
  const counts = { en: getProjects('en').length, ko: getProjects('ko').length };
  const { page, canonical, alternates, totalPages, notFound, redirect } = useListPage(
    'project', currentLang, counts, allProjects.length,
  );
  const paginatedProjects = listPageItems('project', allProjects, page);
  const hrefFor = (number: number) => listPagePath('project', currentLang, number);

  if (notFound) return <NotFound />;
  if (redirect) return <Navigate to={redirect} replace />;

  return (
    <Layout alternatePaths={alternates}>
      <Seo title={currentLang === 'ko' ? '프로젝트 | HACO&KEBU' : 'Projects | HACO&KEBU'} description={LIST_DESCRIPTION.project[currentLang]} path={canonical} />
      <div className="py-12 md:py-16">
        <div className="container-main">
          {paginatedProjects.length > 0 ? (
            <div className="space-y-16">
              {paginatedProjects.map((project) => (
                <Link
                  key={project.id}
                  to={getLocalizedPath(`/project/${project.id}`)}
                  className="block project-card group"
                >
                  <div
                    className="w-full bg-muted mb-6"
                    style={{ aspectRatio: '16 / 10' }}
                  >
                    <img
                      src={project.thumbnailWebp || project.thumbnail}
                      alt={project.title}
                      loading="lazy"
                      width={1280}
                      height={800}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex items-center gap-6">
                    <span className="hidden md:block text-[6rem] font-extrabold text-ivory">
                      {project.number}
                    </span>
                    <div>
                      <h2 className="text-[2rem] text-ivory font-medium project-card-title transition-colors">
                        {project.title}
                      </h2>
                      <p className="text-muted-foreground text-[1.2rem] mt-2">
                        {project.date}
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-lg">{t('projectList.empty')}</p>
          )}

          <ListPagination page={page} totalPages={totalPages} hrefFor={hrefFor} className="mt-16" />
        </div>
      </div>
    </Layout>
  );
};

export default ProjectList;
