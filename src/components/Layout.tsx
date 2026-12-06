import { ReactNode } from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import HreflangTags from './HreflangTags';

interface LayoutProps {
  children: ReactNode;
  alternatePaths?: Partial<Record<'en' | 'ko', string>>;
}

const Layout = ({ children, alternatePaths }: LayoutProps) => {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <HreflangTags alternatePaths={alternatePaths} />
      <Navbar />
      <main className="flex-1 pt-16">
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default Layout;
