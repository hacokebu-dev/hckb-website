import { Link, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Seo from '@/components/Seo';
import { LIST_DESCRIPTION } from '@/lib/siteCopy';
import Layout from '@/components/Layout';
import ListPagination from '@/components/ListPagination';
import ProjectThumbnail from '@/components/ProjectThumbnail';
import { getProjects } from '@/lib/content';
import { listPageItems, listPagePath } from '@/lib/listPages';
import { cn } from '@/lib/utils';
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
            <div className="grid items-start gap-x-8 gap-y-16 md:grid-cols-2">
              {paginatedProjects.map((project, index) => {
                const featured = page === 1 && index === 0;
                return (
                  <Link
                    key={project.id}
                    to={getLocalizedPath(`/project/${project.id}/`)}
                    className={cn('block project-card group', featured && 'md:col-span-2')}
                  >
                    <ProjectThumbnail project={project} width={1280} featured={featured} className={featured ? 'mb-3' : 'mb-6'} />
                    <div className={cn('flex items-start', featured ? 'gap-6' : 'gap-2')}>
                      {featured ? (
                        <span className="hidden shrink-0 text-[6rem] font-extrabold leading-none text-ivory md:block">
                          {project.number}
                        </span>
                      ) : (
                        <span className="hidden w-20 shrink-0 text-[3.8rem] font-extrabold leading-none text-ivory md:block lg:w-24 lg:text-[4.56rem] lg:leading-[0.9]">
                          {project.number}
                        </span>
                      )}
                      <div className={featured ? 'md:pt-1.5' : undefined}>
                        <h2 className={cn('text-[2rem] text-ivory font-medium project-card-title transition-colors', !featured && 'md:text-2xl lg:text-[1.75rem]')}>
                          {project.title}
                        </h2>
                        <p className="text-muted-foreground text-[1.2rem] mt-2">
                          {project.date}
                        </p>
                      </div>
                    </div>
                  </Link>
                );
              })}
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
