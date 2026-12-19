# 그림 카드 작성 가이드

이 사이트의 모든 항목은 **그림 → 이름** 순서로 읽힙니다. 사용자는 그림을 보고 “이거!” 하고 이름을 찾습니다.
카드에 쓴 내용은 모두 카드에 바로 보입니다. 확대해야만 보이는 정보는 없습니다.
카드 제목은 이름을 복사하고 모서리 버튼은 상세 보기를 엽니다. 그림 안에서는 예시를 직접 조작할 수 있습니다.
동작을 기대하게 만드는 UI라면 그 그림 자체를 실제로 동작하게 만듭니다(아래 “동작하는 그림”).

## 구조

사이트는 `public/`이 그대로 배포됩니다(빌드 단계 없음, Cloudflare Workers 정적 자산). 주소 규칙:
`public/<주제>/<페이지>.html` → `/<주제>/<페이지>`, `public/<주제>/index.html` → `/<주제>/`, `public/index.html` → `/`.
링크와 자산은 항상 절대 경로(`/assets/style.css`, `/ui-ux/components#modal`)로 씁니다. `.html`은 붙이지 않습니다.

| 주제 (폴더) | 페이지 |
| --- | --- |
| `ui-ux` UI/UX | components · layouts · foundations · patterns · principles · styles · code · prompts |
| `dev` 개발 도구 | git · terminal · editor · devtools |
| `web` 웹·서비스 | http · architecture · rendering · deploy |
| `ai` AI·바이브코딩 | llm · agents · workflow |
| `data` 데이터 | sql · regex · structures · formats |

주제와 페이지 목록(상단 내비)은 `public/assets/app.js`의 `SITE` 한 곳에 있습니다. 페이지를 더하면 거기에도 더합니다.
공용 파일: `public/assets/style.css`(디자인 토큰 + 그림 키트), `public/assets/app.js`(내비, 검색, 저장, 상세 보기),
`public/assets/search-index.js`(생성물, 검색창이나 저장 목록을 열 때 불러옴). 주제 홈의 카드 수(`<em data-count="/dev/git">`)도 `build_index.py`가 HTML에 직접 써 넣습니다. 페이지 전용 CSS는 그 페이지 `<head>`의 `<style>`에, 클래스 이름에 페이지 접두사를 붙여 넣습니다.

```bash
node tools/serve.mjs                       # http://127.0.0.1:8080/ 미리보기 (운영과 같은 주소 규칙)
python3 tools/build_index.py               # Ctrl+K 전체 검색 색인 + 주제 홈 카드 수 + sitemap.xml
node tools/qa.mjs /dev/git --clip "#branches" --shot /tmp/x.png   # 스크린샷 + 넘침 검사
node tools/qa.mjs /dev/git --dark --width 390                     # 다크 · 모바일
```

`qa.mjs`는 그림 넘침(`overflow`), 주인공 표시 없는 그림(`noSubject`), 키보드로 열 버튼이 없는 카드(`noOpenButton`), 가로 넘침(`docOverflowX`),
중복 ID(`duplicateIds`), 제목·설명·canonical 문제(`meta`), JS 오류(`errors`)를 JSON으로 알려 줍니다. 목록은 모두 비어 있어야 합니다.
`sitemap.xml`의 `lastmod`는 페이지 파일의 마지막 커밋 날짜(커밋하지 않은 변경이 있으면 오늘)라서, 페이지를 고치지 않고 다시 빌드하면 바뀌지 않습니다.

## 페이지 뼈대

```bash
python3 tools/new_page.py dev git "Git 그림 사전" "merge, rebase, reset" "01 · Git" \
  "HEAD와 스테이징, merge와 rebase, reset과 revert, stash까지 Git 용어 40여 개를 커밋 그래프로 보고 이름을 찾아요."
```

공용 머리말·상단 바·검색창·바닥글이 들어간 빈 페이지를 만들고, `<!-- SECTIONS -->` 자리에 섹션을 채웁니다.
UI/UX가 아닌 주제에는 직접 해보기 파일(`ui-demos.css`, `ui-demos.js`)을 넣지 않습니다.

- 제목 형식: `페이지 이름 — 짧은 설명 · Cheatsheets`, 60자 이내(검색 결과에서 잘리지 않게). `og:title`은 ` · Cheatsheets`를 뺀 같은 문장.
- `meta description`/`og:description`: 80~150자. 제목을 되풀이하지 말고 페이지가 다루는 대표 용어와 카드 수를 적습니다.
- 페이지 위의 한 줄 설명(`.page-hero p`)은 제목과 달라도 됩니다.

```html
<section class="sec" id="branches">
  <header class="sec-h"><h2 data-short="브랜치">브랜치</h2><p>한 줄 설명.</p></header>
  <div class="figs"> …figure… </div>
</section>
```

`data-short`는 상단 섹션 칩에 쓰이는 짧은 이름입니다.

## 그림 카드

```html
<figure class="fig" id="bottom-sheet" data-k="바텀시트 bottom sheet 아래서 올라오는 창 action sheet">
  <div class="stage"> …그림… </div>
  <figcaption>
    <h3>Bottom sheet<small>바텀 시트 · Action sheet</small></h3>
    <p>화면 아래에서 올라오는 패널. 모바일 공유·옵션.</p>
    <div class="detail">…선택: 카드 아래에 이어지는 상세(ul, .say, .dd). “이름만” 보기에서는 숨김…</div>
  </figcaption>
</figure>
```

- `h3` 첫 텍스트 = **AI에게 그대로 말할 이름**(영문 표준 명칭). `small` = 한글 이름 · 별칭.
- `p`는 한 줄(약 45자 이내). 숫자·기준이 있으면 여기에.
- `data-k`에는 이름을 모르는 사람이 이 그림을 찾을 때 칠 법한 말을 넣습니다. 화면에는 안 보이고 검색에만 쓰입니다.
  생김새(아래서 올라오는, 회색 막대, 점 세 개), 겪는 증상(새로고침하면 사라짐, 글자 깨짐), 하려는 일(순서 바꾸기), 줄임말·구어(비번, 디비)를 넣습니다.
  화면·버튼·기능처럼 어느 카드에나 맞는 말은 넣지 않습니다. 순위만 흐려집니다.
- `id`는 섹션, 카드, SVG를 통틀어 페이지 안에서 고유한 kebab-case로 정합니다. 저장 목록과 공유 링크는 페이지 경로와 카드 ID를 사용합니다.
- 카드에는 `h3`가 있어야 합니다. `app.js`가 제목에 이름 복사, 오른쪽 위에 상세 보기(`.fig-open`), 제목 옆에 링크 복사와 저장 버튼을 붙입니다. `.detail`에 `<div class="say"><b>AI에게</b> “예문”</div>`을 넣으면 문장 복사 버튼이 생깁니다.
- 주제 홈의 검색 예시는 버튼 문구와 `data-open-palette`를 일치시키고 대상 카드의 `data-k`에 해당 문구를 추가합니다. `tools/qa-all.mjs`의 예시별 첫 결과도 확인하세요.
- 전체 검색은 제목, 별칭, `data-k`와 `figcaption` 바로 아래의 첫 `p`를 색인합니다.
  검색어의 조사·어미(아래에서 → 아래, 올라오는 → 올라)와 “이름, 뭐야” 같은 군말은 떼고 찾으며, 단어를 더 많이 포함한 카드가 먼저 나옵니다. 세 단어 이상이면 한 단어가 빠진 카드도 보여 줍니다.
  “밑 → 아래”, “비번 → 비밀번호” 같은 사이트 공통 동의어는 `app.js`의 `SEARCH_SYN`에 있습니다. 한 카드에만 해당하는 말은 그 카드의 `data-k`에 넣습니다. 주제 홈의 비교 카드는 `vs-`로 시작하는 ID를 쓰면 홈의 비교 목록에도 나타납니다.

## 아트보드

그림은 **고정 크기 아트보드**에 그리고, `app.js`가 카드 폭에 맞춰 통째로 확대·축소합니다(SVG viewBox처럼).
그러니 px로 자유롭게 그리세요.

| 그리드 | 아트보드 폭 | 용도 |
| --- | --- | --- |
| `.figs` | 240px | 기본, 한 줄에 4개 |
| `.figs.m` | 260px | 한 줄에 3~4개 |
| `.figs.l` | 320px | 한 줄에 3개, 화면 전체 목업 |
| `.figs.xl` | 440px | 한 줄에 2개, 해부도·큰 비교 |

| 스테이지 | 비율 | 아트보드(240 기준) |
| --- | --- | --- |
| `.stage` | 4:3 | 240×180 (안쪽 212×152) |
| `.stage.w` | 16:10 | 240×150 |
| `.stage.wide` | 2:1 | 240×120 |
| `.stage.sq` | 1:1 | 240×240 |
| `.stage.tall` | 3:4 | 240×320 |
| `.stage.auto` | 내용 높이 | — |

수식어: `.top`(위쪽 정렬), `.fill`(여백 0), `.plain`(점 배경 없음), `.split`(좌우 비교, 안에 `.half` 2개), `.split.v`(위아래), `.split.three`.
카드 하나만 더 크게 그리고 싶으면 `style="--ref:200px"`처럼 아트보드 폭을 바꿉니다(작을수록 크게 보임).

## 주인공 표시 — 가장 중요한 규칙

그림 속에서 **이름의 주인공만** 주황으로 표시하고 나머지는 회색 맥락으로 둡니다.

| 클래스 | 효과 |
| --- | --- |
| `.hl` | 주황 링(테두리) — 기본. UI/UX 페이지에서는 링을 그리지 않음(실제 UI의 포커스·선택처럼 보여서), 주인공 표시로만 남음 |
| `.hl-f` | 주황 채움 + 흰 글씨 |
| `.hl-s` | 옅은 주황 배경 + 주황 테두리 |
| `.hl-t` | 주황 글씨 |
| `.ln.sub`, `.glyph.sub`, `.bar.sub`, `.wf > i.sub / .ss` | 막대·도형을 주황으로 |

비교 그림은 `.vlabel.no`(Don’t) / `.vlabel.ok`(Do) / `.vlabel.sub` / `.vlabel`(중립) 라벨을 왼쪽 위에, `.vlabel.r`이면 오른쪽 위에.

## 그림 키트 (`.stage` 안에서)

- 배치: `.row` `.col` `.g0~g14` `.grow` `.between` `.ctr` `.end` `.start` `.w100` `.hf` `.abs` `.wrapr`
- 글자: `.tx`(10.5px) + `.b` `.t`(제목) `.h`(헤드라인 16px) `.mute` `.s`(작게) `.wrap` `.r` `.g` `.bl` `.sub`
- 자리표시 줄: `<span class="ln" style="--w:60%">` + `.t`(제목 줄) `.k`(진한 줄) `.s`(옅은 줄) `.sub` · 묶음 `.lines`
- 면: `.m`(카드 면) + `.p` `.p2` `.lift`(떠 있는 그림자) `.flat` `.fill` · `.scr`(브라우저 창, 안에 `.body`) · `.phone`(.sm/.lg, 안에 `.body`) · `.ov`(어두운 스크림) · `.img`(사진 자리)
- 컨트롤: `.btn` + `.o` `.s` `.g` `.l` `.d` `.a` `.sm` `.lg` `.pill` `.ic` `.round` `.dis` · `.inp` + `.f`(포커스) `.e`(에러) `.ta` · `.lbl` `.help(.e)` · `.chip(.on)` · `.badge` + `.g .r .a .b .k`, 점 `<i class="d">` · `.cnt`(알림 숫자) · `.av` + `.c2~c5` `.sm` `.lg` `.xl` `.sq`, 묶음 `.stack` · `.sw(.on)` `.cb(.on/.mix)` `.rd(.on)` · `.bar > i`(`--v:60%`) · `.spinner` `.skel` `.divider` `.vdiv` `.kbd` `.caret` · `.menu > .li(.on/.sel/.r)` · `.tabs > .tab(.on)` · `.glyph`(아이콘 자리)
- 표: `.stage` 안의 `<table>`은 작은 표로 자동 축소, 숫자 칸은 `.num`
- 와이어프레임: `<div class="wf" style="grid-template-columns:…">` 안에 `<i>라벨</i>`, `<i class="k">`, `<i class="sub">`, `<i class="ss">`, `<i class="b">`
- 주석: `<span class="dim-x" style="left:..;top:..;width:..px"><b>24px</b></span>`, `.dim-y`, `.gap-fill`(빗금 간격), `.pin`(번호 원, `.sub`), `.callout`(작은 라벨), `.legend`
- 움직임: `.dots3`(입력 중 점 3개), `.caretblink`, `.spinner`, `.skel`, keyframes `spin` `shimmer` `pulse` `bob` `blink`. 움직임 줄이기 설정은 전역에서 처리됩니다.
- 아이콘: `<i class="ico 이름"></i>` (+ `.xs .sm .lg .xl .xxl .flip`). 이름은 `tools/build_icons.py` 참고(아이콘을 더하면 `python3 tools/build_icons.py`로 style.css를 다시 씁니다) — search plus minus x check chev-* menu more more-v grip bell user users settings home heart heart-f star star-f trash edit copy share upload download calendar clock mail lock eye filter sort sliders grid list image file folder arrow-* send mic clip info alert check-circle x-circle help sun moon globe cart bookmark thumb refresh stop sparkles chart trend play play-f link external logout pin zap shield chat sidebar expand command layers box credit tag bold italic align-left wifi-off cookie quote gift cursor hand
- 차트·도형: 인라인 `<svg viewBox>`에 `var(--m-ink)` `var(--m-fill-2)` `var(--m-fill-3)` `var(--sub)` `var(--dim)` `var(--blue)` `var(--green)` `var(--red)` 색을 씁니다(다크 모드 자동 대응).

### 도식 키트 — 터미널 · 코드 창 · 흐름도

- 터미널(항상 어두움): `<div class="term"><div class="tb">zsh — ~/app</div><div class="bd"><span class="l"><span class="tk-p">~/app $</span> <span class="tk-c">git</span> commit <span class="tk-f">-m</span> <span class="tk-s">"메시지"</span></span><span class="l tk-m">출력</span></div></div>`.
  깜빡이는 커서 `<span class="tc"></span>`.
- 코드 창(테마 따라감): `<div class="cw"><div class="tb">app.js</div><div class="bd"><span class="cl"><i>1</i>코드</span></div></div>`.
  줄 상태 `.cl.add`(초록) `.cl.del`(빨강) `.cl.on`(주인공 줄).
- 글자 색 토큰(터미널·코드 공용): `.tk-p`(프롬프트) `.tk-c`(명령) `.tk-f`(옵션·함수 이름) `.tk-s`(문자열) `.tk-n`(숫자) `.tk-k`(키워드) `.tk-fn`(함수) `.tk-v`(변수) `.tk-m`(흐린 글) `.tk-e`(오류) `.tk-g`(성공).
  주인공은 `.hl`(링) 또는 `.hl-f`(주황 채움)로 감쌉니다.
- 상자: `.nd`(+ `.k` 진함, `.f` 회색 면, `.dash` 점선, `.pill`, `.sm`, `.lg`, `.db` 데이터베이스 원통, `.col` 두 줄 + `<small>`). 주인공 상자는 `.nd.hl-s` 또는 `.nd.hl-f`.
- 묶음: `<div class="grp"><span class="gl">서버</span>…</div>`, 주인공 묶음은 `.grp.sub`.
- 화살표: `<span class="ar"></span>` →, `.ar.l` ←, `.ar.lr` ↔(안에 `<i></i>` 하나), `.ar.d` ↓, `.ar.u` ↑. 길이는 `style="--len:40px"`,
  라벨은 `<span class="ar"><b>GET</b></span>`, 주인공은 `.ar.sub`, 점선은 `.ar.dash`.
- 메시지 칩: `<span class="pkt">200 OK</span>`(+ `.sub`, `.k`). 고정폭 글꼴만 필요하면 `.mono`.
- 곡선·그래프(Git 그래프, 트리, 차트)는 인라인 SVG로 그리고 색은 `var(--m-ink)` `var(--m-fill-3)` `var(--sub)` 등 변수만 씁니다.
- `.stage .row`는 세로 가운데 정렬이라 빈 막대(내용 없는 flex 자식)는 높이가 0이 됩니다. 막대를 늘리려면 `style="align-items:stretch"`.
- SVG 안에서 `var(--sub)`로 칠한 주인공 도형은 `<g class="sub">`로 감싸 두면 QA가 주인공으로 인식합니다(`.sub` 자체는 SVG 색을 바꾸지 않음).
  페이지 CSS에서 `svg text{fill:…}`처럼 쓰면 `fill` 속성을 덮으니 `text:not([fill])`로 씁니다.
- 원 문자(①②)는 작게 쓰면 Pretendard에서 깨져 보입니다. 번호는 `.pin` 또는 그냥 숫자로.
- 그림 안의 `<code>`는 공용 배지 스타일이 꺼진 고정폭 글자일 뿐입니다. 꾸미려면 `.pkt`나 `.hl-s`를 붙입니다.
- `.ctr`는 grid(가운데 한 덩어리)입니다. 가로로 가운데 정렬하려면 `.row` + `style="justify-content:center"`.

### 겹치면 안 되는 클래스 이름

키트와 페이지 틀이 이미 쓰는 이름입니다. 새 변형(modifier)에 이 이름을 붙이지 마세요:
`.wrap`(페이지 컨테이너) · `.m`(표면 상자) · `.i`(SVG 아이콘) · `.ic`(아이콘 버튼) · `.copy`(코드 복사 버튼은 `button.copy`) ·
`.more`·`.detail`(카드 상세) · `.card`·`.grid`(텍스트 블록) · `.sub`(주인공 색). 페이지 전용 클래스는 항상 페이지 접두사(`cpa-`, `ly-` …)를 붙입니다.
`.stage`에 인라인 `padding`을 주지 마세요. 여백은 아트보드(`.art`)가 관리합니다.

## 동작하는 그림 (UI/UX)

예시는 따로 만든 위젯이 아니라 **카드의 그림 그대로**입니다. `public/assets/ui-demos.js`에서
`demo('카드-id', art => { … })`로 그림(`.art`) 안의 부품을 찾아 동작을 붙입니다.
그래서 해보는 모습이 그림과 똑같은 크기·색·키트로 보입니다. 새 HTML을 그리지 말고 그림 속 요소를 쓰세요.

- 그림이 바뀌면 예시 코드의 선택자도 함께 확인합니다(`npm run qa`가 카드마다 모든 부품을 눌러 봅니다).
- 안내 문장, 해보기 표시, 초기화 버튼을 붙이지 않습니다. 그림이 실제 UI처럼 생겼으면 사용자는 알아서 누릅니다.
  눌러서 바뀐 카드는 화면 밖으로 나가면 처음 그림으로 조용히 돌아갑니다.
- 닫거나 비우는 동작(오버레이 닫기, 칩 모두 지우기)이 막다른 상태가 되지 않게 합니다: `layer`는 닫힌 뒤 그림을 누르면 다시 열리고,
  그 밖의 빈 상태는 `restore(art)`로 다음 클릭에 그림을 되살립니다.
- 부품 도우미: `act`(누르기·Enter·Space), `choose`(하나 고르기), `toggle`(켜고 끄기), `field`(그린 입력칸을 실제 입력칸으로),
  `knob`·`stretch`·`pointer`(끌기, 줌 배율 자동 보정), `layer`(열린 채 그린 오버레이를 닫기·Esc·스크림, 닫은 뒤 그림을 누르면 다시 열림),
  `menuOf`·`listbox`(그린 메뉴·선택 목록), `atoast`·`tip`(그림 크기의 토스트·툴팁), `gone`·`pop`·`shake`.
- 주인공 표시는 그림의 `.hl`을 그대로 둡니다. 예시가 `.hl`을 지우지 않게 하세요.
- 같은 ID가 페이지마다 다른 그림이면 마지막 인자로 페이지를 지정합니다: `demo('scrim', art => { … }, 'foundations')`.
- 값만 비교하는 표·척도(간격 스케일, 그림자 단계 등)에는 예시를 붙이지 않습니다.

## 문장

- 해요체·명사형으로 짧게. 그림이 말하게 하고 글은 이름표 역할만.
- 그림 속 글자는 실제 한국어 UI 문구로 짧게(버튼, 메뉴, 라벨). 그 외 본문은 `.ln` 막대로.
- 그림 속에 이모지를 아이콘으로 쓰지 않습니다(이 사이트가 권하는 규칙과 같게).
- 표·코드·프롬프트처럼 원래 글인 내용은 `.grid > .card`, `.tbl-wrap > table`, `pre[data-lang]`, `.prompt > pre`를 씁니다.
