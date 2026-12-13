import { ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Project } from '@/lib/content';
import { cn } from '@/lib/utils';

interface ProjectThumbnailProps {
  project: Pick<Project, 'title' | 'thumbnail' | 'thumbnailWebp'>;
  className?: string;
  width?: number;
  featured?: boolean;
}

export default function ProjectThumbnail({ project, className, width = 640, featured = false }: ProjectThumbnailProps) {
  const { t } = useTranslation();
  const thumbnail = project.thumbnailWebp || project.thumbnail;
  const name = project.title.split(/[:：]|\s[—–]\s/, 1)[0].trim() || project.title;

  return (
    <div className={cn('project-thumbnail relative aspect-[8/5] w-full bg-muted', className)}>
      <img
        src={thumbnail}
        alt={project.title}
        loading="lazy"
        width={width}
        height={width * 5 / 8}
        className="w-full h-full object-cover"
      />
      <div
        aria-hidden="true"
        className={cn(
          'project-thumbnail-overlay pointer-events-none absolute inset-0 overflow-hidden bg-primary p-5 text-left text-primary-foreground',
          featured ? 'md:p-8 lg:p-12 xl:p-14' : 'lg:p-6',
        )}
      >
        <span className={cn(
          'relative z-10 block max-w-full break-words text-[clamp(1.875rem,3.2vw,3.75rem)] font-bold leading-[1.05]',
          featured && 'md:text-[clamp(2.75rem,6.4vw,6rem)]',
        )}>
          {name}
        </span>
        <div className={cn(
          'absolute inset-x-5 bottom-5',
          featured
            ? 'md:inset-x-8 md:bottom-8 lg:inset-x-12 lg:bottom-12 xl:inset-x-14 xl:bottom-14'
            : 'lg:inset-x-6 lg:bottom-1 min-[1150px]:bottom-5 xl:bottom-8',
        )}>
          <img
            src={thumbnail}
            alt=""
            loading="lazy"
            width={192}
            height={120}
            className={cn(
              'block aspect-[8/5] h-[84px] w-auto object-cover',
              featured ? 'md:h-[clamp(7rem,13vw,12rem)]' : 'lg:h-[104px]',
            )}
          />
          <span className={cn(
            'absolute bottom-0 right-0 inline-flex items-center gap-2 bg-primary pl-2 pt-1 text-lg font-semibold',
            featured && 'md:gap-3 md:text-2xl',
          )}>
            {t('recentProjects.open')}
            <ArrowRight className={cn('size-4', featured && 'md:size-5')} />
          </span>
        </div>
      </div>
    </div>
  );
}
