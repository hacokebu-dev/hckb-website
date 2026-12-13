import { useTranslation } from 'react-i18next';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { useToast } from '@/hooks/use-toast';

const IntroductionSection = () => {
  const { t } = useTranslation();
  const { toast } = useToast();

  const email = 'hacokebu@gmail.com';

  const handleCopyEmail = async () => {
    await navigator.clipboard.writeText(email);
    toast({
      description: t('intro.section3.emailCopied'),
    });
  };

  const renderEmailText = () => {
    const text = t('intro.section3.description2');
    const parts = text.split('{email}');

    return (
      <>
        {parts[0]}
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={handleCopyEmail}
                className="underline underline-offset-4 hover:text-ivory transition-colors cursor-pointer"
              >
                {email}
              </button>
            </TooltipTrigger>
            <TooltipContent>
              <p>{t('intro.section3.emailTooltip')}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
        {parts[1]}
      </>
    );
  };

  return (
    <section id="home-introduction" tabIndex={-1} className="relative z-20 scroll-mt-[60px] bg-background focus:outline-none md:-mt-[72px]">
      <div className="container-main">
        {/* Section 01 */}
        <div className="py-[3.5rem] md:py-[5rem]">
          <div className="flex flex-col md:flex-row gap-8 md:gap-16 items-start">
            <div className="section-number shrink-0">01</div>
            <div className="flex-1 pt-[0.2rem] pb-2">
              <p className="text-[1.5rem] md:text-[2rem] leading-[2.2rem] md:leading-[2.8rem] text-secondary break-keep">
                <span className="whitespace-nowrap">{t('intro.section1.name')}</span>{' '}
                <span className="text-[1rem] md:text-[1.25rem] whitespace-nowrap">{t('intro.section1.pronunciation')}</span>
                {t('intro.section1.description')}
              </p>
            </div>
          </div>
        </div>

        {/* Section 02 */}
        <div className="border-t border-ivory/50 py-[3.5rem] md:py-[5rem]">
          <div className="flex flex-col md:flex-row gap-8 md:gap-16 items-start">
            <div className="section-number shrink-0">02</div>
            <div className="flex-1 pt-[0.2rem] pb-2">
              <p className="text-[1.5rem] md:text-[2rem] leading-[2.2rem] md:leading-[2.8rem] text-secondary break-keep">
                {t('intro.section2.description')}
              </p>
            </div>
          </div>
        </div>

        {/* Section 03 */}
        <div className="border-t border-ivory/50 py-[3.5rem] md:py-[5rem]">
          <div className="flex flex-col md:flex-row gap-8 md:gap-16 items-start">
            <div className="section-number shrink-0">03</div>
            <div className="flex-1 pt-[0.2rem] pb-2 space-y-4">
              <p className="text-[1.5rem] md:text-[2rem] leading-[2.2rem] md:leading-[2.8rem] text-secondary break-keep">
                {t('intro.section3.description1')}{' '}
                {renderEmailText()}
              </p>
              <p className="text-sm text-muted-foreground leading-relaxed break-keep">
                {t('intro.section3.note')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default IntroductionSection;
