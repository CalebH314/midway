#!/usr/bin/env python3
"""Bake Arcade.html into a single dependency-free page at .midway/serve/index.html.

three.js is inlined as a data: module, so the served page fetches nothing at runtime.
That removes the last thing that can break the link without us doing anything wrong.
"""
import base64, pathlib, re, sys

here = pathlib.Path(__file__).parent
src  = (here.parent / 'Arcade.html').read_text()
three = (here / 'three.module.js').read_text()

marker = re.search(r'<script type="importmap">\s*\{.*?\}\s*</script>', src, re.S)
if not marker:
    sys.exit('could not find the importmap block in Arcade.html')

data_url = 'data:text/javascript;base64,' + base64.b64encode(three.encode()).decode()
replacement = (
    '<!-- three.js r160 inlined as a data: module — the page fetches nothing at\n'
    '     runtime, so no CDN outage can take the link down. Rebuild with .midway/build.py -->\n'
    '<script type="importmap">\n{"imports":{"three":"' + data_url + '"}}\n</script>'
)
out = src[:marker.start()] + replacement + src[marker.end():]

dest = here.parent / 'index.html'
dest.write_text(out)
left = [u for u in re.findall(r'https?://[^"\' )]+', out)]
print(f'built {dest}  ({dest.stat().st_size/1e6:.2f} MB)  external refs: {len(left)}')
if left:
    print('  WARNING still references:', left[:5])
