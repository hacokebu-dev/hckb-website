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
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    document.title = 'HACO&KEBU';
  }, []);


  return (
    <Layout homeHeroRef={heroRef}>
      <Seo title="HACO&KEBU" description={SITE_DESCRIPTION[isKo ? 'ko' : 'en']} path={isKo ? '/ko/' : '/'} />
      <HeroSection sectionRef={heroRef} />
      <IntroductionSection />
      <LogoRollingSection />
      <RecentProjectsSection />
      <RecentBlogSection />
    </Layout>
  );
};

export default Index;
