import { useTranslation } from 'react-i18next';
import Logo from './Logo';

const Footer = () => {
  const { t } = useTranslation();
  const email = t('footer.email');

  return (
    <footer className="flex flex-col-reverse gap-8 bg-primary pt-8 md:flex-col md:gap-[5.625rem] md:pt-0">
      <div className="container-main flex flex-col items-center gap-2 pb-14 text-center text-sm font-semibold text-background/80 md:flex-row md:items-start md:justify-between md:gap-6 md:pb-0 md:pt-10 md:text-left md:text-base">
        <span>{t('footer.copyright')}</span>
        <a href={`mailto:${email}`} className="shrink-0 transition-colors hover:text-background md:text-right">
          {email}
        </a>
      </div>
      <div className="container-main md:overflow-hidden md:[&>a]:aspect-[220/30.54] md:[&>a]:translate-y-1 md:[&>a]:overflow-hidden">
        <Logo variant="red" fullWidth animateSymbol />
      </div>
    </footer>
  );
};

export default Footer;
