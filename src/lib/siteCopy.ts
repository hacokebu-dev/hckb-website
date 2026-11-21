// Page descriptions shared by the app (<Seo>) and scripts/generate-prerender-pages.ts.
type Lang = 'en' | 'ko';

export const SITE_DESCRIPTION: Record<Lang, string> = {
    en: 'HACO & KEBU makes small digital tools and toys: iOS apps, web services and browser extensions, with the stories behind how they were made.',
    ko: '하코케부는 작지만 쓸모 있는 디지털 도구와 장난감을 만듭니다. iOS 앱, 웹 서비스, 브라우저 확장 프로그램과 그 제작기를 소개합니다.',
};
export const LIST_DESCRIPTION = {
    blog: {
        en: 'Making-of stories and notes from HACO & KEBU: how our apps were designed and built, App Store review tips and indie developer notes.',
        ko: '하코케부의 앱 제작기와 노트. 앱을 기획하고 만든 과정, 앱스토어 심사와 개발자 등록 경험 등 1인 개발 기록을 담았습니다.',
    },
    project: {
        en: 'Apps, web services and browser extensions made by HACO & KEBU, from fidget toys and party games to tools for editors.',
        ko: '하코케부가 만든 iOS 앱, 웹 서비스, 크롬 확장 프로그램 목록. 피젯 토이, 파티 게임부터 편집자를 위한 도구까지 소개합니다.',
    },
};
