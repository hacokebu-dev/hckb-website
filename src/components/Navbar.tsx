import { useState, useEffect, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Menu, X } from 'lucide-react';
import Logo from './Logo';
import LanguageSelector from './LanguageSelector';
import { useLanguage } from '@/hooks/useLanguage';

const Navbar = ({ background }: { background?: ReactNode }) => {
  const { t } = useTranslation();
  const location = useLocation();
  const { getLocalizedPath } = useLanguage();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isActive = (path: string) => {
    const currentPath = location.pathname;
    const localizedPath = getLocalizedPath(path);

    if (path === '/') {
      return currentPath === '/' || currentPath === '/ko';
    }

    return currentPath.includes(path);
  };

  const normalizePath = (path: string) => {
    if (path.length > 1 && path.endsWith('/')) {
      return path.slice(0, -1);
    }
    return path;
  };

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    const targetPath = normalizePath(getLocalizedPath(path));
    const currentPath = normalizePath(location.pathname);

    if (targetPath === currentPath && window.scrollY > 0) {
      e.preventDefault();
      window.scrollTo(0, 0);
      window.location.reload();
    }
  };

  const navItems = [
    { path: '/', label: t('nav.home') },
    { path: '/project', label: t('nav.project') },
    { path: '/blog', label: t('nav.blog') },
  ];

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md">
        {background}
        <div className="container-main relative">
          <div className={`flex items-center justify-between transition-all duration-300 ${isScrolled ? 'h-[60px]' : 'h-[100px]'}`}>
            <Logo />

            {/* Desktop Navigation */}
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={getLocalizedPath(item.path)}
                onClick={(e) => handleNavClick(e, item.path)}
                className={`hidden md:block text-[1.25rem] transition-colors ${isActive(item.path) ? 'text-accent font-extrabold' : 'text-ivory font-medium hover:text-accent'
                  }`}
              >
                {item.label}
              </Link>
            ))}
            <div className="hidden md:block">
              <LanguageSelector />
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden text-ivory"
              aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isMobileMenuOpen}
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu - nav 외부로 이동 */}
      {isMobileMenuOpen && (
        <>
          {/* Backdrop - 클릭 시 메뉴 닫기 */}
          <div
            className={`md:hidden fixed inset-0 bg-black/50 z-40 ${isScrolled ? 'top-[60px]' : 'top-[100px]'}`}
            onClick={() => setIsMobileMenuOpen(false)}
            aria-hidden="true"
          />

          <div className={`md:hidden fixed left-0 right-0 bg-background border-t border-border z-50 ${isScrolled ? 'top-[60px]' : 'top-[100px]'}`}>
            <div className="container-main py-4 flex flex-col gap-4 items-center text-center">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={getLocalizedPath(item.path)}
                  onClick={(e) => {
                    setIsMobileMenuOpen(false);
                    handleNavClick(e, item.path);
                  }}
                  className={`text-base font-medium py-2 transition-colors ${isActive(item.path) ? 'text-accent' : 'text-ivory'
                    }`}
                >
                  {item.label}
                </Link>
              ))}
              <div className="pt-4 border-t border-border w-full flex justify-center">
                <LanguageSelector />
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
};

export default Navbar;
