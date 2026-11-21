---
id: making-of-streakdial
title: 피젯 토이 앱, 〈스트릭 다이얼〉 제작기
date: 26년 4월 5일
category: 제작기
description: "디터 람스의 미니멀 철학과 아날로그 조그 다이얼의 물성을 재해석하여 손끝의 촉감과 안정적인 리듬에 집중한 피젯 토이 앱 제작기입니다."
---

사실 〈스트릭 다이얼〉은 '꼭 이걸 만들어야겠다'라는 생각으로 시작한 프로젝트는 아니었다. 오히려 '앱으로 가볍게 만들어 볼 거 없나?' 하며 아이디어를 고르다 떠오른 결과물에 가깝다.

<img src="/assets/fs/fs1.webp" alt="손가락 끝에 올려 돌리는 분홍색 피젯 스피너">
<figcaption>피젯 스피너</figcaption>
&nbsp;

처음 머릿속을 스친 건 ‘피젯 스피너’였다. 하지만 찾아보니 이미 시장에는 셀 수 없이 많은 피젯 스피너 앱들이 나와 있었다. 하지만 '피젯 스피너'라는 아이템 자체가 가진 가벼운 구조는 매력적이라고 생각되어 고민을 이어가던 중 문득 어릴 적 내가 좋아했던 '조그 다이얼(Jog Dial)'이 떠올랐다. 

<img src="/assets/fs/fs2.webp" alt="큰 튜닝 다이얼이 달린 파이오니어 빈티지 오디오 리시버">
<figcaption>다이얼이 많이 달린 오디오 장치</figcaption>
&nbsp;

오디오 장비에 달려 있던, 끝없이 돌아가던 다이얼. 나는 단순히 손가락으로 튕겨서 돌리는 방식이 아니라, 조그 다이얼처럼 내가 직접 돌리는 '손맛'이 살아있는 장난감 앱을 만들어 보면 어떨까 싶었다.
&nbsp;

&nbsp; 

## 간결함과 매력 사이의 줄타기

구조가 단순한만큼 내가 생각한 작동을 구현하는 것은 크게 어렵지 않았지만, 디자인이 문제였다. 처음에는 평소 내가 좋아하고 자주 쓰는 스타일대로 간결한 디자인을 생각했다. 그런데 기능도 단순한데 디자인까지 간결하니 제품으로서의 매력을 드러내기 쉽지 않겠다는 생각이 들었다. 그래서 디자인에 힘을 좀 줘보기로 결심했다. 간결한 제품에 완성도 높은 디자인의 제품을 떠올리자 자연스레 ‘디터 람스(Dieter Rams, 1932~)’가 떠올랐다. 

<img src="/assets/fs/sd_04.webp" alt="디터 람스와 그가 디자인한 브라운 라디오와 턴테이블">
&nbsp;
그의 제품을 모티브 삼아, 화면 너머로 '물성'이 느껴지는 디자인을 목표로 삼았다. 회사에서라면 해볼 일이 없는 디자인이라는 점도 도전 의식을 높였다. 그래서 나름의 노력을 쏟아부었다. 물론 늘 그렇듯 계획대로 완벽하게 되지는 않았지만.
&nbsp;

<img src="/assets/fs/fs3.webp" alt="스트릭 다이얼의 금속 질감 패널과 LED 탭 메뉴">
배경에는 금속 질감이 느껴지도록 텍스처를 입혔고, 엣지 부분에는 아주 약하게나마 반사각을 표현했다. 버튼을 탭하면 작은 LED가 켜지고 꺼지는 듯한 묘사도 더했다.
&nbsp;

&nbsp; 

## SVG의 한계를 만나다

작업 과정에서 예상치 못한 복병을 만났다. 나는 강박적으로 모든 애셋을 SVG로 만들었는데, 플러터(Flutter)에서 SVG를 완벽하게 렌더링하지 못한다는 사실을 알게 된 것이다. 특히 그림자 표현이 문제였다.

<img src="/assets/fs/fs4.webp" alt="스트릭 다이얼 설정 탭의 ON/OFF 토글 스위치 디자인">
원래 계획대로라면 LED가 켜졌을 때 빛이 은은하게 퍼져야 하는데, 그걸 구현할 방법이 없었다. (사실 불가능은 아니지만, 배보다 배꼽이 더 큰 작업이 필요했다.) 결국 두께 있는 선과 그라디언트를 이용해 빛이 나는 '느낌'만 겨우 냈다. LED야 워낙 작은 요소라 티가 덜 나긴 했는데, 설정 탭의 스위치는 크기가 크다 보니 동일한 문제가 훨씬 크게 느껴졌다. 공들여 그린 그래픽이 가짜처럼 보이게 된 점이 못내 아쉬움으로 남았다.
&nbsp;

&nbsp; 

## 아날로그 게이지 만들기

<img src="/assets/fs/fs5.webp" alt="스트릭 다이얼 상단의 붉은 실선 아날로그 숫자 게이지">

그림자 효과처럼 기술적 제약이 아닌, 내 능력 부족으로 애를 먹었던 부분은 앱 상단의 아날로그 스타일의 게이지였다. 그래픽만 보면 단순해 보여 코드로 충분히 구현할 수 있을 줄 알았는데, 생각처럼 쉽게 풀리진 않았다. 이런 저런 시도를 실패하고, 결국 약간의 편법을 썼다. 게이지 판을 직접 이미지로 그려서 배치하고, 그 위로 숫자만 지나가게 만든 것이다. 그래서 앱을 자세히 보면 가운데 붉은 실선이 숫자 아래에 깔려 있는 것을 확인할 수 있다.
&nbsp;

&nbsp; 

## 마치며

〈스트릭 다이얼〉은 내가 처음으로 기획부터 완성까지 온전히 끝낸 앱 프로젝트라 개인적으로 의미가 깊다. 디자인적으로도 기능적으로도 아쉬운 부분은 있지만, 직접 돌려봤을 때 느껴지는 그 특유의 재미만큼은 만족스럽다. 실제 사용자들의 반응을 보며 개선할 날이 기다려진다.
&nbsp;

&nbsp; 
<hr>
<br>

〈스트릭 다이얼〉 다운로드 링크

<a href="https://apps.apple.com/kr/app/%EC%8A%A4%ED%8A%B8%EB%A6%AD-%EB%8B%A4%EC%9D%B4%EC%96%BC-%EB%AF%B8%EB%8B%88%EB%A9%80-%ED%94%BC%EC%A0%AF-%ED%86%A0%EC%9D%B4/id6760454698" target="_blank" rel="noopener noreferrer" class="store-badge-link">
  <img src="/assets/dl.webp" alt="App Store에서 다운로드" class="store-badge" />
</a>
<a href="https://play.google.com/store/apps/details?id=com.hckb.streakdial" target="_blank" rel="noopener noreferrer" class="store-badge-link">
  <img src="/assets/dl_aos.webp" alt="Google Play에서 다운로드" class="store-badge" />
</a>

&nbsp; 
<hr>
<br>

## 새 글이 올라오면 알려드릴게요

· <a href="https://docs.google.com/forms/d/e/1FAIpQLScyHuizTnOoWGSPrmEpZFMyyVwV7yFAOE-V315bViF04uWnZA/viewform?usp=publish-editor" target="_blank">뉴스레터 신청</a>

· <a href="https://hacokebu.com/ko/rss.xml" target="_blank">RSS 구독</a>

