import { useState, useEffect, type RefObject } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Menu, X } from 'lucide-react';
import Logo from './Logo';
import LanguageSelector from './LanguageSelector';
import { useLanguage } from '@/hooks/useLanguage';

const MOBILE_NAV_REVEAL_DISTANCE = 32;
const MOBILE_NAV_REVEAL_DELAY = 200;

const Navbar = ({ homeHeroRef }: { homeHeroRef?: RefObject<HTMLElement> }) => {
  const { t } = useTranslation();
  const location = useLocation();
  const { getLocalizedPath } = useLanguage();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [hasRevealedMobileNav, setHasRevealedMobileNav] = useState(false);
  const [hasPassedHero, setHasPassedHero] = useState(false);
  const hideOnMobile = homeHeroRef && !hasRevealedMobileNav;
  const fadeIntoHero = homeHeroRef && !hasPassedHero;

  useEffect(() => {
    const hero = homeHeroRef?.current;
    const mobile = window.matchMedia('(max-width: 767px)');
    let revealTimer: number | undefined;
    let revealed = false;

    const reveal = () => {
      revealed = true;
      setHasRevealedMobileNav(true);
    };

    const handleScroll = () => {
      const scrollY = window.scrollY;
      setIsScrolled(scrollY > 50);
      window.clearTimeout(revealTimer);
      if (!hero || !mobile.matches) return;

      if (scrollY <= 0) {
        if (revealed) {
          revealed = false;
          setHasRevealedMobileNav(false);
          setIsMobileMenuOpen(false);
        }
        return;
      }

      if (revealed) return;

      if (hero.getBoundingClientRect().bottom <= 0) reveal();
      else if (scrollY >= MOBILE_NAV_REVEAL_DISTANCE) {
        revealTimer = window.setTimeout(reveal, MOBILE_NAV_REVEAL_DELAY);
      }
    };

    const heroObserver = hero ? new IntersectionObserver(([entry]) => {
      setHasPassedHero(entry.boundingClientRect.bottom <= (entry.rootBounds?.top ?? 0));
    }, { threshold: Number.EPSILON }) : null;
    if (hero) heroObserver?.observe(hero);

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    mobile.addEventListener('change', handleScroll);
    return () => {
      window.clearTimeout(revealTimer);
      heroObserver?.disconnect();
      window.removeEventListener('scroll', handleScroll);
      mobile.removeEventListener('change', handleScroll);
    };
  }, [homeHeroRef]);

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
      <nav
        className={`fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md transition-[transform,visibility] duration-300 md:transition-none motion-reduce:transition-none
          ${hideOnMobile ? 'invisible pointer-events-none -translate-y-full md:visible md:pointer-events-auto md:translate-y-0' : ''}
          ${fadeIntoHero ? 'md:bg-transparent md:backdrop-blur-none' : ''}`}
      >
        {homeHeroRef && (
          <div
            aria-hidden="true"
            className={`home-navbar-gradient pointer-events-none absolute inset-x-0 -bottom-6 top-0 hidden transition-opacity duration-300 motion-reduce:transition-none md:block ${fadeIntoHero ? 'opacity-100' : 'opacity-0'}`}
          />
        )}
        <div className="container-main relative">
          <div className={`flex h-[60px] items-center justify-between transition-[height] duration-300 motion-reduce:transition-none ${isScrolled ? '' : 'md:h-[100px]'}`}>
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
      {isMobileMenuOpen && !hideOnMobile && (
        <>
          {/* Backdrop - 클릭 시 메뉴 닫기 */}
          <div
            className="md:hidden fixed inset-0 top-[60px] bg-black/50 z-40"
            onClick={() => setIsMobileMenuOpen(false)}
            aria-hidden="true"
          />

          <div className="md:hidden fixed left-0 right-0 top-[60px] bg-background border-t border-border z-50">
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
