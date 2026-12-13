import { Fragment, useEffect, useState, type CSSProperties, type RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronDown } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';
import HeroShaderCanvas from './HeroShaderCanvas';

const TITLE_CHARACTER_INTERVAL = 95;
const TITLE_LINE_PAUSE = 260;
const TITLE_HOLD = 1800;
const TITLE_ERASE_INTERVAL = 65;
const TITLE_SWITCH_PAUSE = 300;
const TITLE_CURSOR_LEAD = 240;
const HANGUL_START = 0xac00;
const HANGUL_END = 0xd7a3;
const HANGUL_INITIALS = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const HANGUL_COMPOUND_VOWELS: Partial<Record<number, number>> = {
  9: 8, 10: 8, 11: 8, 14: 13, 15: 13, 16: 13, 19: 18,
};
const HANGUL_COMPOUND_FINALS: Partial<Record<number, number>> = {
  3: 1, 5: 4, 6: 4, 9: 8, 10: 8, 11: 8, 12: 8, 13: 8, 14: 8, 15: 8, 18: 17,
};

function getHangulComposition(character: string) {
  const codePoint = character.codePointAt(0);
  if (codePoint < HANGUL_START || codePoint > HANGUL_END) return [];

  // Hangul syllables are encoded as 19 initials × 21 vowels × 28 finals.
  const syllable = codePoint - HANGUL_START;
  const initial = Math.floor(syllable / (21 * 28));
  const vowel = Math.floor(syllable / 28) % 21;
  const final = syllable % 28;
  const base = codePoint - final;
  const frames = [HANGUL_INITIALS[initial]];
  const firstVowel = HANGUL_COMPOUND_VOWELS[vowel];
  const firstFinal = HANGUL_COMPOUND_FINALS[final];

  if (firstVowel !== undefined) frames.push(String.fromCodePoint(base - (vowel - firstVowel) * 28));
  if (final) frames.push(String.fromCodePoint(base));
  if (firstFinal !== undefined) frames.push(String.fromCodePoint(base + firstFinal));

  return frames;
}

function getTitleTiming(title: string) {
  let nextKeystroke = TITLE_CURSOR_LEAD;
  let characterCount = 0;
  let typingComplete = 0;
  const lines = title.split('\n').map(line => {
    const words = line.trim().split(/\s+/);
    return words.map((word, wordIndex) =>
      Array.from(word).map((character, characterIndex, characters) => {
        const frames = getHangulComposition(character);
        const start = nextKeystroke;
        const complete = start + frames.length * TITLE_CHARACTER_INTERVAL;
        const endsLine = wordIndex === words.length - 1 && characterIndex === characters.length - 1;
        const interval = endsLine ? TITLE_LINE_PAUSE : TITLE_CHARACTER_INTERVAL;
        nextKeystroke = complete + interval;
        typingComplete = complete;

        return { character, frames, start, complete, interval, index: characterCount++ };
      }),
    );
  });

  return { lines, characterCount, eraseStart: typingComplete + TITLE_HOLD };
}

function HeroTypingTitle({ title, alternateTitle, language }: {
  title: string;
  alternateTitle: string;
  language: 'en' | 'ko';
}) {
  const [showAlternate, setShowAlternate] = useState(false);
  const { lines, characterCount, eraseStart } = getTitleTiming(showAlternate ? alternateTitle : title);
  const switchDelay = eraseStart + characterCount * TITLE_ERASE_INTERVAL + TITLE_SWITCH_PAUSE;

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
    let timer: number;

    const scheduleSwitch = () => {
      window.clearTimeout(timer);
      if (motion.matches) {
        timer = window.setTimeout(() => setShowAlternate(previous => !previous), switchDelay);
      } else {
        setShowAlternate(false);
      }
    };

    scheduleSwitch();
    motion.addEventListener('change', scheduleSwitch);
    return () => {
      window.clearTimeout(timer);
      motion.removeEventListener('change', scheduleSwitch);
    };
  }, [showAlternate, switchDelay]);

  return (
    <h1 className="text-[min(5rem,20vw,12svh)] md:text-[6rem] font-extrabold text-ivory max-w-4xl whitespace-pre-line break-keep text-balance leading-[1.2] md:leading-[1.3]">
      <span className="sr-only">HACO &amp; KEBU: {title}</span>
      <span aria-hidden="true" className="hidden motion-reduce:block">{title}</span>
      <span
        key={String(showAlternate)}
        aria-hidden="true"
        className="block motion-reduce:hidden"
        lang={showAlternate ? (language === 'en' ? 'ko' : 'en') : language}
      >
        {lines.map((words, lineIndex) => (
          <span key={lineIndex} className="hero-title-line block">
            {words.map((word, wordIndex) => (
              <Fragment key={wordIndex}>
                {wordIndex > 0 && ' '}
                <span className="hero-title-word whitespace-nowrap">
                  {word.map(({ character, frames, start, complete, interval, index }) => {
                    const eraseCursor = eraseStart + (characterCount - index - 1) * TITLE_ERASE_INTERVAL;
                    const isLast = index === characterCount - 1;

                    return (
                      <span
                        key={index}
                        className={frames.length ? 'hero-title-character hero-title-syllable' : 'hero-title-character'}
                        style={{
                          '--hero-type-start': `${start}ms`,
                          '--hero-type-delay': `${complete}ms`,
                          '--hero-cursor-duration': `${complete - start + (isLast ? 0 : interval)}ms`,
                          '--hero-erase-cursor': `${eraseCursor}ms`,
                          '--hero-erase-delay': `${eraseCursor + TITLE_ERASE_INTERVAL}ms`,
                          '--hero-erase-interval': `${TITLE_ERASE_INTERVAL}ms`,
                          '--hero-hold-blink': `${TITLE_HOLD / 3}ms`,
                        } as CSSProperties}
                      >
                        <span className="hero-title-glyph">{character}</span>
                        {frames.map((frame, frameIndex) => (
                          <span
                            key={frameIndex}
                            className="hero-title-composition"
                            data-glyph={frame}
                            style={{
                              '--hero-composition-delay': `${start + frameIndex * TITLE_CHARACTER_INTERVAL}ms`,
                              '--hero-keystroke-duration': `${TITLE_CHARACTER_INTERVAL}ms`,
                            } as CSSProperties}
                          />
                        ))}
                      </span>
                    );
                  })}
                </span>
              </Fragment>
            ))}
          </span>
        ))}
      </span>
    </h1>
  );
}

const HeroSection = ({ sectionRef, navbarCanvasRef }: {
  sectionRef: RefObject<HTMLElement>;
  navbarCanvasRef: RefObject<HTMLCanvasElement>;
}) => {
  const { t } = useTranslation();
  const { currentLang } = useLanguage();

  const scrollToIntroduction = () => {
    const intro = document.getElementById('home-introduction');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    intro?.focus({ preventScroll: true });
    intro?.scrollIntoView({ block: 'start', behavior: reduceMotion ? 'instant' : 'smooth' });
  };

  return (
    <section ref={sectionRef} className="relative flex min-h-[100svh] w-full items-center justify-center overflow-hidden bg-background py-12 md:h-[780px] md:min-h-0 md:py-0">
      <HeroShaderCanvas navbarCanvasRef={navbarCanvasRef} />
      
      {/* Overlay for better text readability */}
      <div className="absolute inset-0 bg-background/20" />
      
      {/* Content */}
      <div className="relative z-10 px-8 text-center md:-mt-[2.5rem]">
        <HeroTypingTitle
          key={currentLang}
          language={currentLang}
          title={t('hero.title', { lng: currentLang })}
          alternateTitle={t('hero.title', { lng: currentLang === 'en' ? 'ko' : 'en' })}
        />
      </div>
      <button
        type="button"
        aria-label={t('hero.scrollCue', { lng: currentLang })}
        onClick={scrollToIntroduction}
        className="absolute bottom-2 left-1/2 z-10 grid size-11 -translate-x-1/2 place-items-center rounded-full text-ivory/80 hover:text-ivory focus-visible:outline focus-visible:outline-1 focus-visible:outline-ivory md:hidden"
      >
        <ChevronDown className="hero-scroll-chevron size-7" aria-hidden="true" />
      </button>
    </section>
  );
};

export default HeroSection;
