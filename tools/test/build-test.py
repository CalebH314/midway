#!/usr/bin/env python3
"""Splice the game body into a runnable test module.  usage: build-test.py <tail.js> <out.mjs>"""
import re, sys, pathlib, hashlib
here = pathlib.Path(__file__).parent
html = (here.parent.parent / 'Arcade.html').read_text()
body = re.search(r'<script type="module">(.*)</script>', html, re.S).group(1)
body = body.replace("import * as THREE from 'three';", '', 1)
hdr = "import * as THREE from './three.mjs';\nimport './dom.mjs';\n"
tail = pathlib.Path(sys.argv[1]).read_text()
pathlib.Path(sys.argv[2]).write_text(hdr + body + '\n' + tail)
print(f'{sys.argv[2]}  (source sha {hashlib.sha1(body.encode()).hexdigest()[:12]})')
