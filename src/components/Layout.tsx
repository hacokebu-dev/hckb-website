import type { ReactNode, RefObject } from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import HreflangTags from './HreflangTags';

interface LayoutProps {
  children: ReactNode;
  alternatePaths?: Partial<Record<'en' | 'ko', string>>;
  navbarBackground?: ReactNode;
  homeHeroRef?: RefObject<HTMLElement>;
}

const Layout = ({ children, alternatePaths, navbarBackground, homeHeroRef }: LayoutProps) => {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <HreflangTags alternatePaths={alternatePaths} />
      <Navbar background={navbarBackground} homeHeroRef={homeHeroRef} />
      <main className={`flex-1 md:pt-16 ${homeHeroRef ? 'pt-0' : 'pt-[60px]'}`}>
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default Layout;
