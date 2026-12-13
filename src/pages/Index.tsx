import { useEffect, useRef } from 'react';
import Seo from '@/components/Seo';
import { SITE_DESCRIPTION } from '@/lib/siteCopy';
import { useLanguage } from '@/hooks/useLanguage';
import Layout from '@/components/Layout';
import HeroSection from '@/components/landing/HeroSection';
import IntroductionSection from '@/components/landing/IntroductionSection';
import LogoRollingSection from '@/components/landing/LogoRollingSection';
import RecentProjectsSection from '@/components/landing/RecentProjectsSection';
import RecentBlogSection from '@/components/landing/RecentBlogSection';

const Index = () => {
  const { currentLang } = useLanguage();
  const isKo = currentLang === 'ko';
  const navbarCanvasRef = useRef<HTMLCanvasElement>(null);
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    document.title = 'HACO&KEBU';
  }, []);


  return (
    <Layout homeHeroRef={heroRef} navbarBackground={(
      <canvas
        ref={navbarCanvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 block h-full w-full opacity-0 brightness-90 transition-opacity duration-300 motion-reduce:transition-none data-[active=true]:opacity-40"
      />
    )}>
      <Seo title="HACO&KEBU" description={SITE_DESCRIPTION[isKo ? 'ko' : 'en']} path={isKo ? '/ko/' : '/'} />
      <HeroSection sectionRef={heroRef} navbarCanvasRef={navbarCanvasRef} />
      <IntroductionSection />
      <LogoRollingSection />
      <RecentProjectsSection />
      <RecentBlogSection />
    </Layout>
  );
};

export default Index;
