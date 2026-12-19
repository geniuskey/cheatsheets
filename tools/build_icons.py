"""Generate the mask-icon block at the end of public/assets/style.css.
Usage: python3 tools/build_icons.py   (rewrites the block between the ICONS markers)

Icon paths come from Lucide (https://lucide.dev, ISC License, (c) Lucide Icons and
Contributors), some of them derived from Feather (MIT License, (c) Cole Bemis).
See public/assets/Lucide-LICENSE.txt."""
import pathlib, re
ICONS = {
 'search':"<circle cx='11' cy='11' r='7'/><path d='m20 20-3.5-3.5'/>",
 'plus':"<path d='M12 5v14M5 12h14'/>", 'minus':"<path d='M5 12h14'/>",
 'x':"<path d='M18 6 6 18M6 6l12 12'/>", 'check':"<path d='M20 6 9 17l-5-5'/>",
 'chev-down':"<path d='m6 9 6 6 6-6'/>", 'chev-up':"<path d='m18 15-6-6-6 6'/>",
 'chev-right':"<path d='m9 18 6-6-6-6'/>", 'chev-left':"<path d='m15 18-6-6 6-6'/>",
 'menu':"<path d='M4 6h16M4 12h16M4 18h16'/>",
 'more':"<circle cx='5' cy='12' r='1.6'/><circle cx='12' cy='12' r='1.6'/><circle cx='19' cy='12' r='1.6'/>",
 'more-v':"<circle cx='12' cy='5' r='1.6'/><circle cx='12' cy='12' r='1.6'/><circle cx='12' cy='19' r='1.6'/>",
 'grip':"<circle cx='9' cy='6' r='1.4'/><circle cx='15' cy='6' r='1.4'/><circle cx='9' cy='12' r='1.4'/><circle cx='15' cy='12' r='1.4'/><circle cx='9' cy='18' r='1.4'/><circle cx='15' cy='18' r='1.4'/>",
 'bell':"<path d='M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9'/><path d='M10.3 21a1.94 1.94 0 0 0 3.4 0'/>",
 'user':"<circle cx='12' cy='8' r='4'/><path d='M4 21a8 8 0 0 1 16 0'/>",
 'users':"<circle cx='9' cy='8' r='4'/><path d='M1 21a8 8 0 0 1 16 0M17 4a4 4 0 0 1 0 8M23 21a8 8 0 0 0-4-7'/>",
 'settings':"<circle cx='12' cy='12' r='3'/><path d='M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z'/>",
 'home':"<path d='M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z'/>",
 'heart':"<path d='M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z'/>",
 'star':"<path d='m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z'/>",
 'star-f':"<path fill='black' d='m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z'/>",
 'heart-f':"<path fill='black' d='M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z'/>",
 'play-f':"<path fill='black' d='m6 3 14 9-14 9z'/>",
 'trash':"<path d='M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6'/>",
 'edit':"<path d='M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z'/>",
 'copy':"<rect x='9' y='9' width='13' height='13' rx='2'/><path d='M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1'/>",
 'share':"<circle cx='18' cy='5' r='3'/><circle cx='6' cy='12' r='3'/><circle cx='18' cy='19' r='3'/><path d='m8.6 13.5 6.8 4M15.4 6.5l-6.8 4'/>",
 'upload':"<path d='M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12'/>",
 'download':"<path d='M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3'/>",
 'calendar':"<rect x='3' y='4' width='18' height='18' rx='2'/><path d='M16 2v4M8 2v4M3 10h18'/>",
 'clock':"<circle cx='12' cy='12' r='9'/><path d='M12 7v5l3 2'/>",
 'mail':"<rect x='2' y='4' width='20' height='16' rx='2'/><path d='m22 7-10 6L2 7'/>",
 'lock':"<rect x='3' y='11' width='18' height='11' rx='2'/><path d='M7 11V7a5 5 0 0 1 10 0v4'/>",
 'eye':"<path d='M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z'/><circle cx='12' cy='12' r='3'/>",
 'filter':"<path d='M22 3H2l8 9.46V19l4 2v-8.54z'/>",
 'sort':"<path d='m21 16-4 4-4-4M17 20V4M3 8l4-4 4 4M7 4v16'/>",
 'sliders':"<path d='M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6'/>",
 'grid':"<rect x='3' y='3' width='7' height='7' rx='1'/><rect x='14' y='3' width='7' height='7' rx='1'/><rect x='3' y='14' width='7' height='7' rx='1'/><rect x='14' y='14' width='7' height='7' rx='1'/>",
 'list':"<path d='M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01'/>",
 'image':"<rect x='3' y='3' width='18' height='18' rx='2'/><circle cx='9' cy='9' r='2'/><path d='m21 15-5-5L5 21'/>",
 'file':"<path d='M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z'/><path d='M14 2v6h6'/>",
 'folder':"<path d='M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z'/>",
 'arrow-up':"<path d='M12 19V5M5 12l7-7 7 7'/>", 'arrow-right':"<path d='M5 12h14M12 5l7 7-7 7'/>",
 'arrow-down':"<path d='M12 5v14M19 12l-7 7-7-7'/>", 'arrow-left':"<path d='M19 12H5M12 19l-7-7 7-7'/>",
 'send':"<path d='m22 2-7 20-4-9-9-4z'/><path d='M22 2 11 13'/>",
 'mic':"<rect x='9' y='2' width='6' height='12' rx='3'/><path d='M19 10v1a7 7 0 0 1-14 0v-1M12 18v4'/>",
 'clip':"<path d='m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48'/>",
 'info':"<circle cx='12' cy='12' r='10'/><path d='M12 16v-4M12 8h.01'/>",
 'alert':"<path d='M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z'/><path d='M12 9v4M12 17h.01'/>",
 'check-circle':"<circle cx='12' cy='12' r='10'/><path d='m9 12 2 2 4-4'/>",
 'x-circle':"<circle cx='12' cy='12' r='10'/><path d='m15 9-6 6M9 9l6 6'/>",
 'help':"<circle cx='12' cy='12' r='10'/><path d='M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01'/>",
 'sun':"<circle cx='12' cy='12' r='4'/><path d='M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4'/>",
 'moon':"<path d='M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z'/>",
 'globe':"<circle cx='12' cy='12' r='10'/><path d='M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z'/>",
 'cart':"<circle cx='9' cy='21' r='1'/><circle cx='20' cy='21' r='1'/><path d='M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6'/>",
 'bookmark':"<path d='m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z'/>",
 'thumb':"<path d='M7 10v12M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z'/>",
 'refresh':"<path d='M21 12a9 9 0 1 1-3-6.7L21 8'/><path d='M21 3v5h-5'/>",
 'stop':"<rect x='6' y='6' width='12' height='12' rx='2'/>",
 'sparkles':"<path d='M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z'/><path d='M19 3v4M21 5h-4'/>",
 'chart':"<path d='M3 3v18h18M7 16v-4M12 16V8M17 16v-7'/>",
 'trend':"<path d='m22 7-8.5 8.5-5-5L2 17'/><path d='M16 7h6v6'/>",
 'play':"<path d='m6 3 14 9-14 9z'/>",
 'link':"<path d='M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71'/><path d='M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71'/>",
 'external':"<path d='M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6'/>",
 'logout':"<path d='M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9'/>",
 'pin':"<path d='M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z'/><circle cx='12' cy='10' r='3'/>",
 'zap':"<path d='M13 2 3 14h9l-1 8 10-12h-9z'/>",
 'shield':"<path d='M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z'/>",
 'chat':"<path d='M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z'/>",
 'sidebar':"<rect x='3' y='3' width='18' height='18' rx='2'/><path d='M9 3v18'/>",
 'expand':"<path d='M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7'/>",
 'command':"<path d='M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3'/>",
 'layers':"<path d='m12 2 10 5-10 5L2 7z'/><path d='m2 17 10 5 10-5M2 12l10 5 10-5'/>",
 'box':"<path d='M21 8 12 3 3 8v8l9 5 9-5z'/><path d='m3 8 9 5 9-5M12 13v8'/>",
 'credit':"<rect x='2' y='5' width='20' height='14' rx='2'/><path d='M2 10h20'/>",
 'tag':"<path d='M20.59 13.41 13.42 20.58a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z'/><path d='M7 7h.01'/>",
 'bold':"<path d='M6 4h8a4 4 0 0 1 0 8H6zM6 12h9a4 4 0 0 1 0 8H6z'/>",
 'italic':"<path d='M19 4h-9M14 20H5M15 4 9 20'/>",
 'align-left':"<path d='M21 6H3M15 12H3M17 18H3'/>",
 'wifi-off':"<path d='m2 2 20 20M8.5 16.5a5 5 0 0 1 7 0M5 13a10 10 0 0 1 5.17-2.8M19 13a10 10 0 0 0-2.17-1.6M2 8.82a15 15 0 0 1 4.17-2.65M22 8.82a15 15 0 0 0-11.29-3.76M12 20h.01'/>",
 'cookie':"<path d='M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5'/><path d='M8.5 8.5h.01M16 15.5h.01M12 12h.01M11 17h.01M7 14h.01'/>",
 'quote':"<path d='M3 21c3 0 7-1 7-8V5H3v8h4c0 4-2 5-4 5M14 21c3 0 7-1 7-8V5h-7v8h4c0 4-2 5-4 5'/>",
 'gift':"<rect x='3' y='8' width='18' height='4' rx='1'/><path d='M12 8v13M19 12v9H5v-9M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5'/>",
 'cursor':"<path d='m4 4 7 17 2.5-7.5L21 11z'/>",
 'hand':"<path d='M18 11V6a2 2 0 0 0-4 0v5M14 10V4a2 2 0 0 0-4 0v6M10 10.5V6a2 2 0 0 0-4 0v8'/><path d='M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15'/>",
}
def enc(inner):
    svg = ("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' "
           "stroke-width='2' stroke-linecap='round' stroke-linejoin='round'>" + inner + "</svg>")
    return svg.replace('<','%3C').replace('>','%3E').replace('"',"'").replace('#','%23')
lines = ["/* ICONS:BEGIN — generated by tools/build_icons.py; use <i class=\"ico search\"></i> */",
 "/* Icons: Lucide (ISC, (c) Lucide Icons and Contributors) and Feather (MIT, (c) Cole Bemis). License: /assets/Lucide-LICENSE.txt */",
 ".ico{display:inline-block;width:12px;height:12px;flex:none;background:currentColor;-webkit-mask:var(--ic) center/contain no-repeat;mask:var(--ic) center/contain no-repeat;vertical-align:middle}",
 ".ico.xs{width:8px;height:8px}.ico.sm{width:10px;height:10px}.ico.lg{width:16px;height:16px}.ico.xl{width:22px;height:22px}.ico.xxl{width:32px;height:32px}.ico.flip{transform:rotate(180deg)}"]
for k,v in ICONS.items():
    lines.append('.ico.%s{--ic:url("data:image/svg+xml,%s")}' % (k, enc(v)))
lines.append("/* ICONS:END */")
block = "\n".join(lines)
p = pathlib.Path(__file__).resolve().parent.parent / 'public' / 'assets' / 'style.css'
css = p.read_text()
if '/* ICONS:BEGIN' in css:
    css = re.sub(r'/\* ICONS:BEGIN.*?/\* ICONS:END \*/', lambda m: block, css, flags=re.S)
else:
    css = css.rstrip() + "\n\n" + block + "\n"
p.write_text(css)
print(len(ICONS), 'icons')
