"""Poe kaardipildid ühtse halli taustaga (public/assets/products/kaart/).

Valgel või kreemil taustal tootefotod ja mõõtjoonised: taust eemaldatakse, toode
lõigatakse välja ja keskendatakse ühtsele taustale. Algsed failid jäävad alles.
Käivita kaustast next-app: python3 scripts/kaardipildid.py
"""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as nd

D = 'public/assets/products/'
O = D + 'kaart/'
N = 800
BG = np.array([0xE4, 0xE1, 0xDA], float)
os.makedirs(O, exist_ok=True)


def load(f):
    a = Image.open(D + f).convert('RGBA')
    b = Image.new('RGBA', a.size, 'white')
    b.alpha_composite(a)
    x = np.asarray(b.convert('RGB')).astype(float)
    # kreem ääris (fdfcf3 vms) valgeks
    cream = (x.min(2) > 236) & (x.max(2) - x.min(2) > 4)
    x[cream] = 255
    return x


def place(im, box):
    k = min(box[0] / im.width, box[1] / im.height)
    return im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)


def save(rgb, name):
    Image.fromarray(np.clip(rgb, 0, 255).astype('uint8')).save(O + name, quality=88, method=6)


def part(f, name, mm):
    """Valge detail valgel taustal: mask, siis hallile taustale; kõrgus vastab mõõdule."""
    x = load(f)
    d = 255 - x.min(2)
    m = nd.binary_closing(np.pad(d > 5, 12), iterations=6)[12:-12, 12:-12]
    m = nd.binary_fill_holes(m)
    lab, n = nd.label(m)
    m = lab == 1 + np.argmax(nd.sum(m, lab, range(1, n + 1)))
    ys, xs = np.where(m)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    rgb = Image.fromarray(x[y0:y1, x0:x1].astype('uint8'))
    al = Image.fromarray((m[y0:y1, x0:x1] * 255).astype('uint8'))
    h = N * {40: .5, 60: .6, 80: .7, 100: .8}[mm]
    rgb, al = place(rgb, (N * .7, h)), place(al, (N * .7, h))
    a = nd.gaussian_filter(np.asarray(al).astype(float) / 255, 2.2)
    a = np.clip((a - .5) * 3, 0, 1)[..., None]
    out = np.ones((N, N, 3)) * BG
    H, W = a.shape[:2]
    y, xx = (N - H) // 2, (N - W) // 2
    sh = np.zeros((N, N)); sh[y + 8:y + 8 + H, xx + 8:xx + 8 + W] = a[..., 0]
    out *= 1 - .2 * nd.gaussian_filter(sh, 12)[..., None]
    out[y:y + H, xx:xx + W] = out[y:y + H, xx:xx + W] * (1 - a) + np.asarray(rgb).astype(float) * a
    save(out, name)


def drawing(f, name):
    """Mõõtjoonis: valge ääris maha, joon hallil taustal."""
    x = load(f)
    ys, xs = np.where(x.min(2) < 200)
    im = Image.fromarray(x[ys.min():ys.max() + 1, xs.min():xs.max() + 1].astype('uint8'))
    im = np.asarray(place(im, (N * .68, N * .68))).astype(float) / 255
    out = np.ones((N, N, 3)) * BG
    y, xx = (N - im.shape[0]) // 2, (N - im.shape[1]) // 2
    out[y:y + im.shape[0], xx:xx + im.shape[1]] *= im
    save(out, name)


def photo(f, name, trim=False):
    a = Image.open(D + f).convert('RGB')
    if trim:
        x = np.asarray(a).astype(int)
        ys, xs = np.where(x.min(2) < 225)
        a = a.crop((xs.min() + 2, ys.min() + 2, xs.max() - 1, ys.max() - 1))
    s = min(a.size)
    l, t = (a.width - s) // 2, (a.height - s) // 2
    a.crop((l, t, l + s, t + s)).resize((N, N), Image.LANCZOS).save(O + name, quality=86, method=6)


def corner(mm, name):
    """Nurgaprofiili skeem: võrdne külg, mõõt toote andmetest."""
    im = Image.new('RGB', (N, N), tuple(int(v) for v in BG)); d = ImageDraw.Draw(im)
    L = {10: 300, 15: 380, 20: 460}[mm]; t = 26
    x0, y0 = (N - L) // 2 + 30, (N - L) // 2 - 10
    d.rectangle([x0, y0, x0 + t, y0 + L], fill='black'); d.rectangle([x0, y0 + L - t, x0 + L, y0 + L], fill='black')
    f = ImageFont.truetype('scripts/kaart.ttf', 40) if os.path.exists('scripts/kaart.ttf') else ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 34)
    g = '#777'
    d.line([x0 - 36, y0, x0 - 36, y0 + L], fill=g, width=2)
    for y in (y0, y0 + L): d.line([x0 - 48, y, x0 - 8, y], fill=g, width=2)
    d.line([x0, y0 + L + 36, x0 + L, y0 + L + 36], fill=g, width=2)
    for x in (x0, x0 + L): d.line([x, y0 + L + 8, x, y0 + L + 48], fill=g, width=2)
    d.text((x0 - 56, y0 + L / 2), str(mm), font=f, fill='black', anchor='rm'); d.text((x0 + L / 2, y0 + L + 56), str(mm), font=f, fill='black', anchor='mt')
    im.save(O + name, quality=90, method=6)


for mm in (40, 60, 80, 100):
    for k in ('inner', 'outer', 'endcap', 'connector'):
        src = f'asp{mm}-{k}.png'
        part(src if os.path.exists(D + src) else 'asp60-outer.png', f'asp{mm}-{k}.webp', mm)
drawing('asp115-poranda-varjuprofiil-mootmed-2.webp', 'asp115-joonis.webp')
drawing('asl300-varjuprofiili-tarvik-mootmed-1.webp', 'asl300-joonis.webp')
drawing('asl40-varjuprofiili-tarvik-mootmed-1.webp', 'asl40-joonis.webp')
drawing('asp410-seina-peiteprofiil-mootmed-1.webp', 'asl302-joonis.webp')
drawing('ast14-12-lae-varjuprofiil-mootmed-3.webp', 'asl312-joonis.webp')
photo('RST25_3.jpg', 'asl25-profiilis.webp')
photo('mpv301-led-hajutiga.webp', 'ask100-profiilis.webp')
photo('LPA126_10.jpg', 'lpa126.webp')
photo('hajuti-m-tarvik.webp', 'hajuti-m.webp', trim=True)
for mm in (10, 15, 20): corner(mm, f'dkp{mm}{mm}-skeem.webp')
