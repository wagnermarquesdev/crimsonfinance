"""Gera ícones (normal, redondo e adaptativo) e telas de abertura do app Android a partir do logo."""
import os, struct, subprocess, tempfile

RES = 'android/app/src/main/res'
LOGO = '<path d="M42 20a16 16 0 1 0 0 24" fill="none" stroke="#e11d48" stroke-width="7" stroke-linecap="round"/><circle cx="44" cy="32" r="4" fill="#fb7185"/>'

def render(svg, w, h, out):
    with tempfile.NamedTemporaryFile('w', suffix='.svg', delete=False) as f:
        f.write(svg)
    subprocess.run(['rsvg-convert', '-w', str(w), '-h', str(h), f.name, '-o', out], check=True)
    os.unlink(f.name)

def size_of(path):
    d = open(path, 'rb').read(24)
    return struct.unpack('>II', d[16:24])

square = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#18181b"/>{LOGO}</svg>'
round_ = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="32" fill="#18181b"/>{LOGO}</svg>'
# Adaptativo: 108dp com área segura de 66dp no centro (o sistema recorta em círculo, gota, quadrado...).
foreground = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108"><g transform="translate(24 24) scale(0.9375)">{LOGO}</g></svg>'

for dens in ['mdpi', 'hdpi', 'xhdpi', 'xxhdpi', 'xxxhdpi']:
    d = f'{RES}/mipmap-{dens}'
    w, _ = size_of(f'{d}/ic_launcher.png')
    render(square, w, w, f'{d}/ic_launcher.png')
    render(round_, w, w, f'{d}/ic_launcher_round.png')
    fw, _ = size_of(f'{d}/ic_launcher_foreground.png')
    render(foreground, fw, fw, f'{d}/ic_launcher_foreground.png')

for folder in sorted(os.listdir(RES)):
    p = f'{RES}/{folder}/splash.png'
    if folder.startswith('drawable') and os.path.exists(p):
        w, h = size_of(p)
        s = min(w, h) * 0.32
        x, y = (w - s) / 2, (h - s) / 2
        svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}"><rect width="{w}" height="{h}" fill="#09090b"/>'
               f'<g transform="translate({x} {y}) scale({s / 64})">{LOGO}</g></svg>')
        render(svg, w, h, p)

with open(f'{RES}/values/ic_launcher_background.xml', 'w') as f:
    f.write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#18181B</color>\n</resources>\n')
print('ícones e splash gerados')
