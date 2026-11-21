import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

const UNICORN_SCRIPT_ID = 'unicorn-studio-script';
const UNICORN_SCRIPT_SRC = 'https://cdn.jsdelivr.net/gh/hiunicornstudio/unicornstudio.js@v2.0.0/dist/unicornStudio.umd.js';

type UnicornStudioWindow = Window & { UnicornStudio?: { init?: () => unknown } };

const HeroSection = () => {
  const { t } = useTranslation();
  const containerRef = useRef<HTMLDivElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  
  useEffect(() => {
    const initUnicornStudio = () => {
      const us = (window as UnicornStudioWindow).UnicornStudio;
      if (us && typeof us.init === 'function') {
        Promise.resolve(us.init()).then(() => {
          setIsLoaded(true);
        }).catch(() => {
          // cache error is a known library issue; canvas may still render
          setIsLoaded(true);
        });
      }
    };

    if ((window as UnicornStudioWindow).UnicornStudio) {
      initUnicornStudio();
      return;
    }

    // Loaded only on the home page (not from index.html), so other pages don't pay for it.
    let script = document.getElementById(UNICORN_SCRIPT_ID) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = UNICORN_SCRIPT_ID;
      script.src = UNICORN_SCRIPT_SRC;
      script.async = true;
      document.body.appendChild(script);
    }
    const onLoad = () => initUnicornStudio();
    const onError = () => setIsLoaded(true);
    script.addEventListener('load', onLoad);
    script.addEventListener('error', onError);
    return () => {
      script?.removeEventListener('load', onLoad);
      script?.removeEventListener('error', onError);
    };
  }, []);
  
  return (
    <section className="relative h-[780px] w-full overflow-hidden flex items-center justify-center bg-background">
      {/* Unicorn Studio Background */}
      <div 
        ref={containerRef}
        data-us-project="HglN3zIeCBisiuYg6E4k" 
        className={`absolute inset-0 w-full h-full transition-opacity duration-[1.5s] ease-out ${isLoaded ? 'opacity-100' : 'opacity-0'}`}
        style={{ width: '100%', height: '100%' }}
      >
        {/* 구글 봇을 위한 정적 백업 이미지 */}
        <noscript>
          <img src="/og-image.jpg" alt="HACO &amp; KEBU Hero Background" className="w-full h-full object-cover" />
        </noscript>
      </div>
      
      {/* Overlay for better text readability */}
      <div className="absolute inset-0 bg-background/20" />
      
      {/* Content */}
      <div className="relative z-10 text-center px-8 -mt-[2.5rem]">
        <h1 
          className="text-[5rem] md:text-[6rem] font-extrabold text-ivory max-w-4xl whitespace-pre-line break-keep text-balance leading-[1.2] md:leading-[1.3]"
        >
          <span className="sr-only">HACO &amp; KEBU: </span>
          {t('hero.title')}
        </h1>
      </div>
    </section>
  );
};

export default HeroSection;
