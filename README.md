# Cheatsheets

그림 보고 이름을 찾는 바이브코더용 시각 사전. 머릿속 그림을 정확한 이름으로 바꿔 AI에게 말하세요.

**👉 https://cheatsheets.euiyun.com**

카드의 그림과 이름을 훑어보고 제목을 누르면 이름이 복사됩니다. **자세히**로 전환하면 읽던 카드에서 설명과 예문을 볼 수 있습니다. 별도 번들링 없이 동작하는 정적 사이트입니다.

## 주제

| 주제 | 페이지 |
| --- | --- |
| [UI/UX](https://cheatsheets.euiyun.com/ui-ux/) | 컴포넌트, 레이아웃, 디자인 기초, UX 패턴, UX 원칙, 스타일·모션, 코드, 프롬프트 |
| [개발 도구](https://cheatsheets.euiyun.com/dev/) | Git, 터미널, 에디터, 브라우저 개발자 도구 |
| [웹·서비스](https://cheatsheets.euiyun.com/web/) | URL·HTTP, 서비스 구조, 렌더링·성능, 배포·운영 |
| [AI·바이브코딩](https://cheatsheets.euiyun.com/ai/) | LLM 기초, 에이전트, 작업 흐름 |
| [데이터](https://cheatsheets.euiyun.com/data/) | SQL, 정규식, 자료구조, 데이터 형식 |

예전 주소(`pages.euiyun.com/ui-ux-cheatsheet/…`)와 그 시절 앵커(`#components`, `#ux-laws` 등)는 새 주소로 자동 연결됩니다.

## 기능

- 홈에서 전체 목차를 열어 세부 페이지로 바로 이동하거나 헷갈리는 개념 비교 모아 보기
- `Ctrl/⌘ + K`로 영문명, 한글명, 설명, “아래서 올라오는 창” 같은 묘사 검색. 상위 카드의 그림을 미리 볼 수 있습니다.
- 그림 카드의 북마크를 눌러 저장하고 상단의 **저장한 카드**에서 다시 찾기. 저장 목록은 해당 브라우저와 사이트 주소에서만 유지됩니다.
- `/`로 이 페이지 검색 열기. 검색창에서 전체와 이 페이지를 전환하고, Enter로 선택한 결과로 이동합니다. 페이지 필터는 `?q=`로 공유할 수 있습니다.
- 제목은 이름 복사, 예문의 **문장 복사**는 AI에게 할 말만 복사. 모서리 버튼으로 상세 보기를 열고 `←` `→`로 이웃 카드를 봅니다.
- UI/UX 카드의 그림은 실제처럼 동작: 버튼·입력칸·메뉴를 그 자리에서 눌러 보기. 안내 문구나 초기화 버튼 없이, 닫은 창은 그림을 누르면 다시 열리고 화면 밖으로 나간 카드는 처음 그림으로 돌아갑니다
- “이름만” 보기로 그림과 이름만 빠르게 훑기
- 다크 모드(`?theme=dark`), 모바일, 인쇄, 체크리스트 진행 상황 저장

## 로컬에서 보기

Node.js 22.19 이상, Python 3, 그리고 검사용으로 Chrome(또는 Chromium)이 필요합니다.

```bash
node tools/serve.mjs      # http://127.0.0.1:8080/ (운영과 같은 주소 규칙)
```

## 만들기

`public/`이 그대로 배포됩니다. 그림 카드 작성 규칙, 목업·도식 키트, 새 페이지 만드는 법은 [AUTHORING.md](AUTHORING.md)에 있습니다.

```bash
python3 tools/new_page.py <주제> <페이지> "<제목>" "<짧은 설명>" "<eyebrow>" "<검색 설명>"   # 빈 페이지 만들기
python3 tools/build_index.py     # 검색 색인, 주제 홈의 카드 수, sitemap.xml 갱신 (= npm run build)
python3 tools/build_icons.py     # 아이콘 마스크를 public/assets/style.css에 생성
node tools/qa.mjs /dev/git --shot out.png --clip "#rebase" [--dark] [--width 390]
                                 # 헤드리스 Chrome: 넘침·주인공 표시 누락·제목/설명·콘솔 오류 검사
node tools/qa-all.mjs            # 모든 페이지의 라이트·다크·모바일 화면과 주요 검색·저장 동작 검사 (= npm run qa)
```

Chrome을 찾지 못하면 `CHROME_PATH=/경로/chrome node tools/qa-all.mjs`처럼 실행 파일을 알려 주세요.

## 배포

Cloudflare Workers 정적 자산(`wrangler.jsonc`)으로 `cheatsheets.euiyun.com`에 배포합니다.
처음 한 번 `npm ci`로 버전이 고정된 wrangler를 설치합니다.
`npm run deploy`는 색인을 만들고 전체 검사를 통과한 뒤 `wrangler deploy`를 실행합니다(`npm run deploy:preview`는 미리보기 버전만 올림).
색인을 만든 뒤 바뀐 파일(`search-index.js`, 주제 홈, `sitemap.xml`)은 함께 커밋합니다.

## 기여

오류나 추가하고 싶은 내용은 Issue나 Pull Request로 보내 주세요.
Pull Request마다 GitHub Actions가 생성물이 최신인지 확인하고 `tools/qa-all.mjs` 전체 검사를 실행합니다.

---

© 2026 [Euiyun Lab](https://euiyun.com)

- **콘텐츠**: 글(설명·예문·프롬프트), 그림 카드, 도식, 이미지는 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.ko)([LICENSE-CONTENT](LICENSE-CONTENT))입니다. 출처를 밝히면 상업적 이용과 수정도 자유롭습니다. 표기 예: “Cheatsheets by Euiyun Lab (https://cheatsheets.euiyun.com), CC BY 4.0”
- **코드**: `tools/`, `public/assets/`의 JS·CSS, HTML 마크업과 스크립트는 [MIT License](LICENSE)입니다.

사이트에 포함된 Pretendard Variable 1.3.9 글꼴에는 [SIL Open Font License 1.1](public/assets/Pretendard-LICENSE.txt)이 적용됩니다.
아이콘은 [Lucide](https://lucide.dev)(ISC License)에서 가져왔으며, 그중 일부는 [Feather](https://feathericons.com)(MIT License)에서 유래했습니다. 라이선스 전문은 [Lucide-LICENSE.txt](public/assets/Lucide-LICENSE.txt)에 있습니다.
