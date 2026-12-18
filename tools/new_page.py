"""Create an empty page that shares the site chrome (head, topbar, palette, footer).
Usage: python3 tools/new_page.py <topic> <slug|index> "<페이지 제목>" "<짧은 설명>" "<eyebrow>" "<검색 설명>"
  e.g. python3 tools/new_page.py dev git "Git 그림 사전" "merge, rebase, reset" "01 · Git" \
         "HEAD와 스테이징, merge와 rebase, reset과 revert, stash까지 Git 용어 40여 개를 커밋 그래프로 보고 이름을 찾아요."
  <짧은 설명>  goes after the title in <title> and og:title, and under the page heading.
  <검색 설명>  is the meta description (80–150 characters): what the page covers, not a repeat of the title.
Writes public/<topic>/<slug>.html (refuses to overwrite). Fill the <!-- SECTIONS --> marker.
The chrome is copied from public/ui-ux/components.html, so fix chrome there and re-run for new pages only.
Only UI/UX pages keep the live-example assets (ui-demos.css, ui-demos.js)."""
import sys, re, pathlib, html

ROOT = pathlib.Path(__file__).resolve().parent.parent / 'public'
BASE = 'https://cheatsheets.euiyun.com'
if len(sys.argv) != 7: sys.exit(__doc__)
topic, slug, title, short, eyebrow, desc = sys.argv[1:7]
out = ROOT / topic / (slug + '.html')
if out.exists(): sys.exit(f'{out} exists')
full_title = f'{title} — {short}'
if len(full_title) + len(' · Cheatsheets') > 60: print(f'warning: <title> is over 60 characters; shorten "{short}"', file=sys.stderr)
if not 80 <= len(desc) <= 160: print(f'warning: description is {len(desc)} characters; aim for 80–150', file=sys.stderr)

src = (ROOT / 'ui-ux' / 'components.html').read_text(encoding='utf-8')
head = src[:src.index('<header class="page-hero">')]
foot = src[src.index('</div>\n</main>'):]
url = f'{BASE}/{topic}/' + ('' if slug == 'index' else slug)
e = lambda s: html.escape(s, quote=True)
def sub(pattern, value, text):
    text, n = re.subn(pattern, lambda m: m.group(1) + value, text)
    if n != 1: sys.exit(f'template changed: {pattern!r} matched {n} times in ui-ux/components.html')
    return text
head = sub(r'(<title>)[^<]*', f'{e(full_title)} · Cheatsheets', head)
head = sub(r'(<meta name="description" content=")[^"]*', e(desc), head)
head = sub(r'(<link rel="canonical" href=")[^"]*', url, head)
head = sub(r'(<meta property="og:title" content=")[^"]*', e(full_title), head)
head = sub(r'(<meta property="og:description" content=")[^"]*', e(desc), head)
head = sub(r'(<meta property="og:url" content=")[^"]*', url, head)
head = head.replace(f'{BASE}/ui-ux/og.jpg', f'{BASE}/og.jpg')
if topic != 'ui-ux':
    head = head.replace('<link rel="stylesheet" href="/assets/ui-demos.css">\n', '')
    foot = foot.replace('<script src="/assets/ui-demos.js"></script>\n', '')
body = f'''<header class="page-hero">
  <span class="eyebrow">{e(eyebrow)}</span>
  <h1>{e(title)}</h1>
  <p>{e(short)}</p>
  <div class="stats" id="pageStats"></div>
</header>

<!-- SECTIONS -->

'''
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(head + body + foot, encoding='utf-8')
print(out)
