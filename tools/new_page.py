"""Create an empty page that shares the site chrome (head, topbar, palette, footer).
Usage: python3 tools/new_page.py <topic> <slug|index> "<페이지 제목>" "<한 줄 설명>" "<eyebrow>"
  e.g. python3 tools/new_page.py dev git "Git 그림 사전" "브랜치 그래프로 보는 merge, rebase, reset" "01 · Git"
Writes public/<topic>/<slug>.html (refuses to overwrite). Fill the <!-- SECTIONS --> marker.
The chrome is copied from public/ui-ux/components.html, so fix chrome there and re-run for new pages only."""
import sys, re, pathlib, html

ROOT = pathlib.Path(__file__).resolve().parent.parent / 'public'
BASE = 'https://cheatsheets.euiyun.com'
topic, slug, title, desc, eyebrow = sys.argv[1:6]
out = ROOT / topic / (slug + '.html')
if out.exists(): sys.exit(f'{out} exists')
src = (ROOT / 'ui-ux' / 'components.html').read_text(encoding='utf-8')
head = src[:src.index('<header class="page-hero">')]
if topic != 'ui-ux':
    head = re.sub(r'<!-- Google Tag Manager -->.*?<!-- End Google Tag Manager -->\n', '', head, flags=re.S)
foot = src[src.index('</div>\n</main>'):]
url = f'{BASE}/{topic}/' + ('' if slug == 'index' else slug)
e = lambda s: html.escape(s, quote=True)
head = re.sub(r'<title>.*?</title>', f'<title>{e(title)} — {e(desc)} · Cheatsheets</title>', head)
head = re.sub(r'(<meta name="description" content=")[^"]*', lambda m: m.group(1) + e(desc), head)
head = re.sub(r'(<link rel="canonical" href=")[^"]*', lambda m: m.group(1) + url, head)
head = re.sub(r'(<meta property="og:title" content=")[^"]*', lambda m: m.group(1) + e(title + ' — ' + desc), head)
head = re.sub(r'(<meta property="og:description" content=")[^"]*', lambda m: m.group(1) + e(desc), head)
head = re.sub(r'(<meta property="og:url" content=")[^"]*', lambda m: m.group(1) + url, head)
head = head.replace(f'{BASE}/ui-ux/og.jpg', f'{BASE}/og.jpg')
body = f'''<header class="page-hero">
  <span class="eyebrow">{e(eyebrow)}</span>
  <h1>{e(title)}</h1>
  <p>{e(desc)}</p>
  <div class="stats" id="pageStats"></div>
</header>

<!-- SECTIONS -->

'''
page = head + body + foot
if slug == 'index':
    page = page.replace('<script src="/assets/app.js"></script>', '<script src="/assets/search-index.js"></script>\n<script src="/assets/app.js"></script>')
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(page, encoding='utf-8')
print(out)
