import { useTranslation } from 'react-i18next';
import Logo from './Logo';

const Footer = () => {
  const { t } = useTranslation();
  const email = t('footer.email');

  return (
    <footer className="flex flex-col gap-[3.75rem] bg-primary md:gap-[5.625rem]">
      <div className="container-main flex items-start justify-between gap-3 pt-8 text-sm font-semibold text-background/80 md:gap-6 md:pt-10 md:text-base">
        <span>{t('footer.copyright')}</span>
        <a href={`mailto:${email}`} className="shrink-0 text-right transition-colors hover:text-background">
          {email}
        </a>
      </div>
      <div className="container-main overflow-hidden [&>a]:translate-y-1">
        <Logo variant="red" fullWidth animateSymbol />
      </div>
    </footer>
  );
};

export default Footer;
