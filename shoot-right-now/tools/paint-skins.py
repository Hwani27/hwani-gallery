#!/usr/bin/env python3
"""(v180) the people's skins at 1024 px: every head drawn afresh, and the cloth
stitched at twice the old size (weave, folds, pockets, seams, laces, fingers).

  python3 tools/paint-skins.py SRC_DIR OUT_DIR

SRC_DIR must hold the flat 512 px skins as they were BEFORE v164
(git show 5e947f21:shoot-right-now/models/characters/skins/NAME.webp): their
colours and camouflage are kept, everything else is painted here. The other
faces of the same man (>_<, a blink, a smile, a shout ...) are a sheet of 128 px
tiles in the upper right quarter of the picture: MOODS here, FACES in rail.js."""
import sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
SRC, OUT = sys.argv[1], sys.argv[2]
ONLY = sys.argv[3].split(",") if len(sys.argv) > 3 else None
# faces of the rig in a 1024 px skin: x0, x1, y0, y1
TOR = {"f": (101, 219, 790, 922), "b": (325, 443, 790, 922), "r": (228, 316, 790, 922), "l": (4, 93, 790, 922), "top": (101, 219, 692, 781), "bot": (101, 219, 933, 1021)}
ARM = [{"f": (835, 894, 602, 764), "o": (899, 958, 602, 764), "b": (963, 1022, 602, 764), "i": (770, 830, 602, 764)},
       {"f": (547, 606, 602, 764), "o": (482, 541, 602, 764), "b": (675, 734, 602, 764), "i": (611, 670, 602, 764)}]
LEG = [{"f": (835, 894, 870, 1018), "o": (898, 958, 870, 1018), "b": (962, 1021, 870, 1018), "i": (771, 830, 870, 1018)},
       {"f": (547, 606, 870, 1018), "o": (483, 542, 870, 1018), "b": (675, 734, 870, 1018), "i": (611, 670, 870, 1018)}]
HEAD = {"r": (18, 134, 132, 250), "f": (134, 251, 132, 250), "l": (251, 368, 132, 250), "b": (389, 507, 132, 250), "top": (133, 251, 5, 123), "bot": (132, 250, 257, 375)}
MODERN = ["rok", "u-army", "u-marine", "u-sf", "u-desert", "u-snow", "u-reserve", "u-cap"]
STYLE = {**{k: "modern" for k in MODERN}, "nk": "north", "nkt": "north", "nko": "officer", "u-1950": "old", "u-guard": "plain", "cmd": "plain", "civ1": "civ", "civ2": "civ", "civ3": "civ", "civ4": "civ"}
FACE = {"civ1": "worried", "civ2": "worried", "civ3": "woman", "civ4": "glasses"}
SKIN, SKIN_D, HAIR = (214, 161, 121), (188, 138, 98), (27, 25, 23)

def noise(h, w, rng, s):
    """soft value noise around 0, features about s px across"""
    n = rng.standard_normal((max(2, int(h / s) + 2), max(2, int(w / s) + 2))).astype(np.float32)
    im = Image.fromarray(n).resize((w, h), Image.BICUBIC)
    return np.asarray(im)

class Skin:
    def __init__(s, path):
        im = Image.open(path).convert("RGB")
        s.a = np.asarray(im.resize((1024, 1024), Image.NEAREST)).astype(np.float32).copy()
    def mul(s, x0, x1, y0, y1, k):
        x0, x1, y0, y1 = (int(round(v)) for v in (x0, x1, y0, y1))
        if x1 > x0 and y1 > y0: s.a[y0:y1, x0:x1] *= k
    def put(s, x0, x1, y0, y1, c, w=1.0):
        x0, x1, y0, y1 = (int(round(v)) for v in (x0, x1, y0, y1))
        if x1 > x0 and y1 > y0: s.a[y0:y1, x0:x1] = s.a[y0:y1, x0:x1] * (1 - w) + np.array(c, np.float32) * w
    def tone(s, r):
        x0, x1, y0, y1 = r
        return s.a[y0 + 16:y1 - 24, x0 + 4:x1 - 4].reshape(-1, 3).mean(0)

# ---------------------------------------------------------------- cloth
def flatten(s, r):
    """the 512 source is a lossy picture of flat squares: take the squeeze noise out, keep the squares"""
    x0, x1, y0, y1 = r
    im = Image.fromarray(np.clip(s.a[y0:y1, x0:x1], 0, 255).astype(np.uint8))
    s.a[y0:y1, x0:x1] = np.asarray(im.filter(ImageFilter.MedianFilter(5))).astype(np.float32)

def finer(s, r, rng, cell=7.4 * 2):
    """digital camouflage at half the old square: along the edges of a patch, small squares swap sides"""
    x0, x1, y0, y1 = r; h, w = y1 - y0, x1 - x0
    a = s.a[y0:y1, x0:x1].copy(); q = cell / 2
    ny, nx = int(np.ceil(h / q)), int(np.ceil(w / q))
    for j in range(ny):
        for i in range(nx):
            if rng.random() > 0.42: continue
            cy, cx = min(h - 1, int((j + .5) * q)), min(w - 1, int((i + .5) * q))
            dx, dy = [(1, 0), (-1, 0), (0, 1), (0, -1)][rng.integers(4)]
            sy, sx = int(cy + dy * q * 1.3), int(cx + dx * q * 1.3)
            if 0 <= sy < h and 0 <= sx < w:
                ya, yb, xa, xb = int(j * q), int((j + 1) * q), int(i * q), int((i + 1) * q)
                s.a[y0 + ya:min(y1, y0 + yb), x0 + xa:min(x1, x0 + xb)] = a[sy, sx]

def cloth(s, r, rng, folds=6, amt=0.10, bare=None):
    """light falling on cloth: darker edges, soft folds that end in a crease, twill, a little wear"""
    x0, x1, y0, y1 = r
    h, w = y1 - y0, x1 - x0
    if bare: h = bare - y0
    Y, X = np.mgrid[0:h, 0:w].astype(np.float32)
    k = 1.05 - 0.17 * np.abs(X / (w - 1) - 0.5) ** 2 * 4
    k *= 1.03 - 0.09 * (Y / h)
    for _ in range(folds):
        cx, cy, sl, ln, wd = rng.uniform(0, w), rng.uniform(0, h), rng.uniform(-0.9, 0.9), rng.uniform(12, 30), rng.uniform(1.6, 3.6)
        d = (Y - cy) - sl * (X - cx) - ((X - cx) / ln) ** 2 * rng.uniform(-5, 5)
        g = np.exp(-((X - cx) / ln) ** 2)
        k += amt * g * (np.exp(-((d + wd) / wd) ** 2) - 1.15 * np.exp(-((d - wd * .8) / (wd * .8)) ** 2))
    k += noise(h, w, rng, 14) * 0.022 + noise(h, w, rng, 3) * 0.014
    k += np.where(((X + Y) % 4) < 1, -0.040, 0.0) + np.where(((X - Y) % 8) < 1, -0.016, 0.006)      # twill
    k[:2] *= 0.86; k[:, :2] *= 0.90; k[:, -2:] *= 0.90
    s.a[y0:y0 + h, x0:x1] *= k[..., None]

def stitch(s, x0, x1, y0, y1, k=1.24):
    """a dashed run of thread along a line one pixel thick"""
    if x1 - x0 > y1 - y0:
        for x in range(int(x0), int(x1) - 2, 5): s.mul(x, x + 3, y0, y0 + 1, k)
    else:
        for y in range(int(y0), int(y1) - 2, 5): s.mul(x0, x0 + 1, y, y + 3, k)
def seam_v(s, x, y0, y1): s.mul(x, x + 2, y0, y1, 0.70); s.mul(x + 2, x + 3, y0, y1, 1.12); stitch(s, x + 5, x + 6, y0, y1); stitch(s, x - 4, x - 3, y0, y1)
def seam_h(s, x0, x1, y): s.mul(x0, x1, y, y + 2, 0.68); s.mul(x0, x1, y + 2, y + 3, 1.12); stitch(s, x0, x1, y + 5, y + 6)

def button(s, x, y, c, r=3):
    Y, X = np.mgrid[-r - 1:r + 2, -r - 1:r + 2]; d = np.hypot(X, Y)
    for m, k in ((d <= r + 1, 0.0), (d <= r, 1.0)):
        for yy, xx in zip(*np.nonzero(m)):
            py, px = y + yy - r - 1, x + xx - r - 1
            if k: s.a[py, px] = np.array(c, np.float32) * (1.25 if (xx + yy) < 2 * r + 1 else 0.85)
            else: s.a[py, px] *= 0.6

def pocket(s, x, y, w, h, btn=None, flap=8):
    x, y, w, h = int(x), int(y), int(w), int(h)
    s.mul(x, x + w, y, y + h, 1.07)
    s.mul(x + 2, x + w + 3, y + h, y + h + 3, 0.62); s.mul(x - 2, x, y + 2, y + h, 0.72); s.mul(x + w, x + w + 3, y + 3, y + h, 0.64)
    s.mul(x, x + w, y, y + 1, 1.22); s.mul(x, x + 1, y, y + h, 1.10)
    stitch(s, x + 3, x + w - 3, y + h - 4, y + h - 3); stitch(s, x + 3, x + 4, y + flap + 4, y + h - 4); stitch(s, x + w - 4, x + w - 3, y + flap + 4, y + h - 4)
    if flap:
        for i in range(w):                                                     # a flap cut to a shallow point
            e = flap + 3 - abs(i - w / 2) / (w / 2) * 3
            s.mul(x + i, x + i + 1, y + e, y + e + 2, 0.56); s.mul(x + i, x + i + 1, y + e + 2, y + e + 5, 0.84); s.mul(x + i, x + i + 1, y + 1, y + e, 1.05)
        stitch(s, x + 3, x + w - 3, y + 3, y + 4)
        s.mul(x + w / 2 - 1, x + w / 2 + 1, y + flap + 6, y + h - 3, 0.88)
    if btn is not None: button(s, x + w // 2, y + flap - 2, btn, 2)

def belt(s, faces, y, h, col, buckle=None):
    c = np.array(col, np.float32)
    for r in faces:
        for j in range(h):
            t = j / (h - 1); s.put(r[0], r[1], y + j, y + j + 1, c * (1.25 - 0.55 * t))
        s.put(r[0], r[1], y, y + 1, c * 1.7); s.put(r[0], r[1], y + h - 1, y + h, c * 0.45); s.mul(r[0], r[1], y + h, y + h + 3, 0.72)
        stitch(s, r[0], r[1], y + 2, y + 3, 1.35); stitch(s, r[0], r[1], y + h - 3, y + h - 2, 1.35)
    if buckle:
        f = faces[0]; m = (f[0] + f[1]) // 2; b = np.array(buckle, np.float32)
        s.put(m - 9, m + 9, y - 2, y + h + 2, b * 0.55); s.put(m - 8, m + 8, y - 1, y + h + 1, b); s.put(m - 8, m + 8, y - 1, y + 1, b * 1.35); s.put(m - 5, m + 5, y + 3, y + h - 3, c * 0.8); s.put(m - 1, m + 6, y + h / 2 - 1, y + h / 2 + 1, b * 1.15)

def boots(s, L, top, col, lace):
    c = np.array(col, np.float32)
    for k, r in L.items():
        h = r[3] - top
        for j in range(h): s.put(r[0], r[1], top + j, top + j + 1, c * (1.22 - 0.30 * j / h))
        s.put(r[0], r[1], top, top + 3, c * 1.65); s.put(r[0], r[1], top + 3, top + 4, c * 0.6); s.mul(r[0], r[1], top - 3, top, 0.62)
        s.put(r[0], r[1], r[3] - 8, r[3], c * 0.42); s.put(r[0], r[1], r[3] - 9, r[3] - 8, c * 1.7)
        for x in range(r[0], r[1], 6): s.put(x, x + 2, r[3] - 5, r[3], c * 0.2)         # the tread
        if k in "oi": s.put(r[0] + 14, r[0] + 16, top + 4, r[3] - 10, c * 0.66); stitch(s, r[0] + 18, r[0] + 19, top + 5, r[3] - 12, 1.5)
    f = L["f"]; m = (f[0] + f[1]) // 2
    s.put(m - 9, m + 9, top + 2, f[3] - 14, c * 0.72)
    for y in range(top + 5, f[3] - 16, 6):
        for i in range(-7, 8):
            d = abs(i) * 0.35; s.put(m + i, m + i + 1, y + d, y + d + 2, lace)
        for q in (-9, 7): s.put(m + q, m + q + 2, y + 2, y + 4, (150, 146, 132))
    s.put(f[0] + 6, f[1] - 6, f[3] - 13, f[3] - 11, c * 1.5)                              # the light on the toecap
    b = L["b"]; mb = (b[0] + b[1]) // 2; s.put(mb - 1, mb + 1, top + 3, b[3] - 9, c * 1.5); s.put(mb - 5, mb + 5, b[3] - 20, b[3] - 9, c * 1.12)

def flag(s, x, y):
    """the Taegukgi as a sleeve patch, 30 x 20, drawn round"""
    k = 6; im = Image.new("RGB", (34 * k, 24 * k), (38, 42, 30)); d = ImageDraw.Draw(im)
    d.rectangle((2 * k, 2 * k, 32 * k - 1, 22 * k - 1), fill=(238, 238, 232))
    cx, cy, R = 17 * k, 12 * k, 5 * k
    t = Image.new("RGB", im.size); m = Image.new("L", im.size, 0); q = ImageDraw.Draw(t)
    q.rectangle((0, 0, im.width, cy), fill=(200, 38, 46)); q.rectangle((0, cy, im.width, im.height), fill=(24, 62, 138))
    q.pieslice((cx - R, cy - R / 2, cx, cy + R / 2), 0, 180, fill=(200, 38, 46)); q.pieslice((cx, cy - R / 2, cx + R, cy + R / 2), 180, 360, fill=(24, 62, 138))
    t = t.rotate(-33.7 + 0, center=(cx, cy), resample=Image.BICUBIC); ImageDraw.Draw(m).ellipse((cx - R, cy - R, cx + R, cy + R), fill=255); im.paste(t, (0, 0), m)
    for sx, sy, br in ((-1, -1, (0, 0, 0)), (1, 1, (1, 1, 1)), (1, -1, (1, 0, 1)), (-1, 1, (0, 1, 0))):
        g = Image.new("L", (6 * k, 6 * k), 0); gd = ImageDraw.Draw(g)
        for i, b in enumerate(br):
            yy = int((1.1 + i * 1.5) * k); gd.rectangle((k, yy, 5 * k, yy + int(.85 * k)), fill=255)
            if b: gd.rectangle((int(2.75 * k), yy, int(3.25 * k), yy + int(.85 * k)), fill=0)
        g = g.rotate(56 if sx * sy < 0 else -56, resample=Image.BICUBIC); px, py = int(cx + sx * 10.5 * k - 3 * k), int(cy + sy * 6.2 * k - 3 * k)
        im.paste((28, 28, 28), (px, py), g)
    a = np.asarray(im.resize((34, 24), Image.LANCZOS)).astype(np.float32)
    s.a[y - 2:y + 22, x - 2:x + 32] = a; s.mul(x - 2, x + 33, y + 22, y + 24, 0.7)

def hand(s, A, y0, glove=None):
    """knuckles, fingers and a thumb on the bare end of an arm"""
    for k, r in A.items():
        x0, x1, _, y1 = r; h, w = y1 - y0, x1 - x0
        base = np.array(glove or SKIN, np.float32)
        for j in range(h): s.put(x0, x1, y0 + j, y0 + j + 1, base * (1.03 - 0.16 * j / h))
        s.mul(x0, x1, y0, y0 + 3, 0.74)
        fx = [x0 + w * i / 4 for i in range(1, 4)]
        if k in "ob":
            for x in fx: s.mul(x - 1, x + 1, y0 + h * .42, y1, 0.66); s.mul(x + 1, x + 2, y0 + h * .42, y1, 1.08)
            for i in range(4): s.mul(x0 + w * i / 4 + 4, x0 + w * (i + 1) / 4 - 4, y0 + h * .34, y0 + h * .42, 1.10)
        elif k == "f":
            s.mul(x0 + w * .30, x0 + w * .30 + 2, y0 + h * .25, y1, 0.68); s.mul(x0 + w * .72, x0 + w * .72 + 2, y0 + h * .25, y1, 0.72); s.put(x0 + w * .38, x0 + w * .62, y1 - 7, y1 - 2, base * 1.16)
        else: s.mul(x0 + 6, x1 - 6, y0 + h * .5, y0 + h * .5 + 2, 0.80); s.mul(x0 + 10, x1 - 14, y0 + h * .72, y0 + h * .72 + 1, 0.84)

# ---------------------------------------------------------------- heads
K = 4                                    # drawn four times too large, then brought down
# (v183) the faces a man can make: brows, eyes, mouth. Tile n of the sheet in
# the skin's upper right corner (four across, 128 px each); rail.js looks them
# up by the same order in FACES. "own" is the brow the person was born with.
MOODS = [("dead",) * 3, ("own", "shut", "own"), ("own", "open", "talk"), ("soft", "open", "smile"),
         ("soft", "open", "smiletalk"), ("soft", "happy", "laugh"), ("angry", "open", "shout"), ("angry", "squint", "grit"),
         ("high", "wide", "oh"), ("sad", "open", "frown"), ("sad", "open", "frowntalk"), ("sly", "lid", "smirk"),
         ("sly", "lid", "smirktalk"), ("soft", "open", "flat"), ("soft", "open", "talk"), ("soft", "shut", "flat")]
def head(kind, mood, rng):
    """the strip right-front-left, the back, the crown and the chin, as one 512 x 384 picture"""
    dead = mood is not None and mood[0] == "dead"
    brow, eye, lips = mood or ("own", "open", "own")
    W, H = 512 * K, 384 * K
    im = Image.new("RGB", (W, H), SKIN); d = ImageDraw.Draw(im)
    R = lambda x0, y0, x1, y1, c: d.rectangle((x0 * K, y0 * K, x1 * K - 1, y1 * K - 1), fill=tuple(int(v) for v in c))
    RR = lambda x0, y0, x1, y1, c, r=3: d.rounded_rectangle((x0 * K, y0 * K, x1 * K - 1, y1 * K - 1), radius=int(r * K), fill=tuple(int(v) for v in c))
    P = lambda pts, c: d.polygon([(x * K, y * K) for x, y in pts], fill=tuple(int(v) for v in c))
    f = HEAD["f"]; fx, fy = f[0], f[2]                                         # face origin; the face is 117 across
    woman = kind == "woman"
    # skin: neck shade, jaw
    R(0, 226, 512, 256, SKIN_D)
    # hair, all round
    hb = 204 if not woman else 246
    R(10, 128, 140, hb if woman else 204, HAIR); R(245, 128, 376, hb if woman else 204, HAIR); R(384, 128, 512, 240 if woman else 196, HAIR); R(125, 0, 260, 128, HAIR)
    # temples: skin in front of the ear, cut on a soft corner
    for q in (0, 1):
        m = (lambda x: x) if not q else (lambda x: 268 + 117 - (x - 1))       # mirrored onto the other side
        def RM(x0, y0, x1, y1, c, r=3):
            a, b = m(x0), m(x1); RR(min(a, b), y0, max(a, b), y1, c, r)
        RM(61, 166, 118, 230, SKIN, 5)
        if not woman: RM(10, 203, 134, 230, SKIN, 2)
        else: RM(84, 200, 121, 246, SKIN, 5)
        # the ear
        RM(68, 178, 87, 206, (196, 142, 103), 6); RM(70, 180, 84, 203, (222, 168, 128), 5); RM(74, 184, 82, 198, (178, 122, 86), 4); RM(76, 187, 82, 195, (206, 152, 112), 3)
    if woman: R(389, 240, 512, 256, SKIN_D); R(10, 246, 376, 256, SKIN_D)
    else: R(389, 196, 512, 256, SKIN); R(10, 226, 512, 256, SKIN_D)
    # the front: hair falls in blunt locks over the forehead
    R(fx, 128, fx + 117, 172, HAIR)
    RR(fx + (12 if woman else 6), 160, fx + (105 if woman else 111), 250, SKIN, 7)
    if woman: R(fx, 128, fx + 13, 244, HAIR); R(fx + 104, 128, fx + 117, 244, HAIR)
    else: R(fx, 204, fx + 117, 250, SKIN)
    for (a, b, y) in ((0, 14, 171), (12, 30, 166), (28, 44, 172), (42, 60, 165), (58, 76, 171), (74, 92, 164), (90, 106, 170), (103, 117, 173)):
        P([(fx + a - 1, 150), (fx + b + 1, 150), (fx + b - 3, y - 4), ((2 * fx + a + b) / 2, y), (fx + a + 3, y - 3)], HAIR)
    R(fx, 128, fx + 117, 154, HAIR)
    # jaw and cheek planes
    RR(fx, 232, fx + 117, 256, SKIN_D, 1); RR(fx + 22, 222, fx + 95, 244, SKIN, 8)
    if woman:                                                                  # long hair down both sides of the face
        for a, b in ((0, 13), (104, 117)): RR(fx + a, 128, fx + b, 247, HAIR, 2)
    for a, b in ((0, 21), (96, 117)) if not woman else ():
        RR(fx + a, 218, fx + b, 252, (199, 147, 108), 6)
    cx = fx + 58.5
    if dead:
        ink = (24, 20, 18)
        for sg in (-1, 1):
            pts = [(cx + sg * 34, 176), (cx + sg * 16, 190), (cx + sg * 34, 204)]
            d.line([(x * K, y * K) for x, y in pts], fill=ink, width=6 * K, joint="curve")
            for x, y in (pts[0], pts[2]): d.ellipse(((x - 3) * K, (y - 3) * K, (x + 3) * K, (y + 3) * K), fill=ink)
            RR(cx + sg * 42 - 7, 208, cx + sg * 42 + 7, 219, (226, 142, 122), 5)
            P([(cx + sg * 14, 170), (cx + sg * 36, 162), (cx + sg * 37, 166), (cx + sg * 15, 175)], HAIR)
        RR(cx - 16, 213, cx + 16, 240, (112, 26, 24), 6); RR(cx - 12, 216, cx + 12, 221, (238, 232, 222), 2); RR(cx - 11, 229, cx + 11, 238, (196, 74, 70), 5)
    else:
        ink = (30, 22, 20)
        L = lambda pts, c, w: (d.line([(x * K, y * K) for x, y in pts], fill=c, width=int(w * K), joint="curve"), [d.ellipse(((x - w / 2) * K, (y - w / 2) * K, (x + w / 2) * K, (y + w / 2) * K), fill=c) for x, y in (pts[0], pts[-1])])
        arc = lambda hw, y0, y1, n=14: [(cx + hw * (2 * i / n - 1), y1 + (y0 - y1) * (2 * i / n - 1) ** 2) for i in range(n + 1)]     # corners at y0, middle at y1
        for sg in (-1, 1):
            ex = cx + sg * 23
            if eye in ("shut", "happy"):
                RR(ex - 13, 182, ex + 13, 202, (203, 150, 111), 7)
                pts = [(ex + 11.5 * t, 194 + (3.5 if eye == "shut" else -8) * (1 - t * t) + (0 if eye == "shut" else 3)) for t in [q / 6 - 1 for q in range(13)]]
                L(pts, ink, 3.2 if eye == "shut" else 4)
                if woman: L([(ex + sg * 11, pts[-1][1]), (ex + sg * 16, pts[-1][1] - 3)], (24, 18, 18), 2)
            else:
                up, lo = {"wide": (176.5, 204), "squint": (185, 200)}.get(eye, (183, 201))
                RR(ex - 13, up - 3, ex + 13, lo + 1, (192, 138, 101), 6)                     # the socket
                RR(ex - 12, up, ex + 12, lo, (244, 241, 234), 5)
                ix = ex - sg * (3.5 if eye != "wide" else 2); t = up - 1 if eye != "wide" else 181.5; b = lo if eye != "wide" else 199.5
                RR(ix - 7, t, ix + 7, b, (52, 32, 22), 5); RR(ix - 4, t + 4, ix + 4, b - 3, (12, 10, 10), 3); RR(ix - 5, b - 7, ix + 5, b - 2, (92, 58, 36), 3); RR(ix - 3, t + 4, ix + 3, b - 5, (12, 10, 10), 3)
                RR(ix - 4.5, t + 2.5, ix - .5, t + 6.5, (255, 255, 255), 1.6)
                if eye == "lid": RR(ex - 13, 181, ex + 13, 189, (201, 148, 109), 3); up = 189
                R(ex - 13, up - 2, ex + 13, up + 1, ink); P([(ex + sg * 11, up - 2), (ex + sg * 16, up - 3), (ex + sg * 12, up + 3)], ink)
                R(ex - 9, lo, ex + 9, lo + 1.4, (176, 122, 88))
                if woman: P([(ex + sg * 11, up - 2), (ex + sg * 18, up - 7), (ex + sg * 13, up + 2)], (24, 18, 18))
            bw = brow if brow != "own" else "frown" if kind == "soldier" else "sad"
            if bw == "sly": bw = "frown" if sg < 0 else "cocked"
            P([(cx + sg * x, y) for x, y in {
                "frown": ((7, 175), (9, 181), (38, 173), (37, 167)),                 # drawn down to the nose
                "angry": ((6, 178), (9, 185), (38, 172), (37, 165)),
                "sad": ((9, 168), (10, 173), (37, 178), (36, 173)),                  # lifted in the middle
                "soft": ((9, 172), (9, 176.5), (22, 173.5), (37, 177), (37, 172.5), (22, 168.5)),
                "cocked": ((9, 171), (9, 176), (24, 171), (38, 175), (38, 170), (24, 165)),
                "high": ((9, 167), (9, 171.5), (22, 168), (37, 172), (37, 167.5), (22, 163))}[bw]], HAIR)
        # the mouth
        red, dk, tooth, tong = ((186, 84, 78), (98, 30, 32), (240, 235, 226), (198, 84, 78)) if woman else ((128, 66, 52), (90, 30, 27), (238, 232, 222), (184, 78, 70))
        def hole(top, bot, teeth=4.5, low=False):
            """an open mouth: its outline, the dark, the upper teeth, the tongue"""
            pts = top + bot[::-1]; m = Image.new("L", im.size, 0); q = ImageDraw.Draw(m); q.polygon([(x * K, y * K) for x, y in pts], fill=255)
            t = Image.new("RGB", im.size, dk); e = ImageDraw.Draw(t); y1 = max(y for _, y in bot); xs = [x for x, _ in pts]; mx = (min(xs) + max(xs)) / 2; w = max(xs) - min(xs)
            e.ellipse(((mx - w * .33) * K, (y1 - 6) * K, (mx + w * .33) * K, (y1 + 9) * K), fill=tong)
            if teeth: e.polygon([(x * K, y * K) for x, y in top] + [(x * K, (y + teeth) * K) for x, y in top[::-1]], fill=tooth)
            if low: e.rectangle(((mx - w * .3) * K, (y1 - 3.4) * K, (mx + w * .3) * K, y1 * K), fill=tooth)
            im.paste(t, (0, 0), m); L(pts + pts[:1], red, 2)
        flat = lambda hw, y: [(cx + hw * (q / 5 - 1), y) for q in range(11)]
        if lips == "own" or (lips == "flat" and woman):
            if kind == "soldier": RR(cx - 14, 223, cx + 14, 228, (128, 66, 52), 2); R(cx - 12, 225, cx + 12, 226, (86, 38, 32)); R(cx - 9, 229.5, cx + 9, 231, (188, 134, 100))
            elif woman: RR(cx - 11, 221, cx + 11, 229, (186, 84, 78), 3.6); R(cx - 9, 224.6, cx + 9, 225.8, (122, 44, 44)); RR(cx - 5, 226.4, cx + 4, 227.8, (222, 132, 122), .7)
            else: RR(cx - 12, 222, cx + 12, 227.5, (150, 82, 66), 2.6); R(cx - 10, 224, cx + 10, 225.2, (98, 44, 38))
        elif lips == "flat": L(arc(12, 223.6, 225.4), (112, 54, 44), 3); R(cx - 7, 229.5, cx + 7, 231, (188, 134, 100))
        elif lips == "talk": hole(arc(11, 221, 219.5), arc(11, 222, 235), 4)
        elif lips == "smile": L(arc(16, 220, 228), (120, 54, 44) if not woman else (186, 70, 68), 3.4); [L([(cx + sg * 17.5, 217.5), (cx + sg * 18.5, 222)], (176, 122, 88), 1.6) for sg in (-1, 1)]
        elif lips == "smiletalk": hole(arc(15, 219, 221.5), arc(15, 219.5, 236))
        elif lips == "laugh": hole(arc(20, 215, 219), arc(20, 215.5, 243), 5.5)
        elif lips == "shout": hole(arc(16, 215.5, 213), arc(17, 229, 245), 5, True)
        elif lips == "grit":
            RR(cx - 18, 217, cx + 18, 233, red, 5); RR(cx - 16, 219, cx + 16, 231, tooth, 3.5); R(cx - 16, 224.6, cx + 16, 225.8, (120, 84, 76))
            for q in range(-2, 3): R(cx + q * 6 - .5, 219, cx + q * 6 + .5, 231, (150, 118, 108))
        elif lips == "oh": hole([(cx - 8 * np.cos(q * np.pi / 10), 227 - 10 * np.sin(q * np.pi / 10)) for q in range(11)], [(cx - 8 * np.cos(q * np.pi / 10), 227 + 11 * np.sin(q * np.pi / 10)) for q in range(11)], 0)
        elif lips == "frown": L(arc(13, 230, 223.5), (118, 54, 46) if not woman else (176, 70, 68), 3.2)
        elif lips == "frowntalk": hole(arc(13, 226, 219.5), arc(14, 234, 235), 4)
        elif lips in ("smirk", "smirktalk"):
            up = [(cx - 12, 226.5), (cx - 6, 227.2), (cx, 226.8), (cx + 6, 225), (cx + 12, 221.6), (cx + 16.5, 217.5)]
            if lips == "smirk": L(up, (118, 54, 46), 3.3)
            else: hole([(x, y - 3) for x, y in up], [(cx - 12, 225.5), (cx - 6, 231), (cx, 233.5), (cx + 7, 233), (cx + 13, 228), (cx + 16.5, 216)], 4)
            L([(cx + 18, 214.5), (cx + 20, 219)], (176, 122, 88), 1.6)
        if woman or lips in ("smile", "smiletalk", "laugh"):
            for sg in (-1, 1): RR(cx + sg * (32 if woman else 36) - 8, 207, cx + sg * (32 if woman else 36) + 8, 216, (224, 154, 126) if woman else (221, 154, 118), 4.5)
    # the nose
    RR(cx - 6, 184, cx + 5, 208, (205, 152, 112), 3); RR(cx + 2, 188, cx + 7, 210, (180, 128, 92), 2); RR(cx - 7, 203, cx + 7, 211, (208, 154, 114), 4)
    RR(cx - 5, 200, cx - 1, 205, (232, 184, 146), 2)
    if kind == "glasses" and not dead:
        fr = (44, 48, 50)
        for sg in (-1, 1):
            ex = cx + sg * 23
            d.rounded_rectangle(((ex - 18) * K, 176 * K, (ex + 18) * K, 207 * K), radius=6 * K, outline=fr, width=int(3.2 * K))
            P([(ex - 9, 205), (ex - 3, 205), (ex + 5, 179), (ex, 179)], (250, 250, 246)) if False else None
        R(cx - 6, 187, cx + 6, 190, fr); R(HEAD["r"][0] + 50, 186, fx + 6, 189.4, fr); R(fx + 111, 186, HEAD["l"][1] - 50, 189.4, fr)
    a = np.asarray(im.resize((512, 384), Image.LANCZOS)).astype(np.float32).copy()
    # strands in the hair, pores and a soft light on the skin
    lum = a.mean(2); hair = lum < 44
    X = np.arange(512)[None, :]; st = noise(384, 512, rng, 2.2) * 0; 
    col = rng.standard_normal(512); col2 = rng.standard_normal((48, 512)); wav = np.repeat(col2, 8, 0)
    st = (np.sin(np.arange(512) * 1.05 + col * 1.6)[None, :] * 9 + wav * 4)
    sheen = np.exp(-((np.arange(384)[:, None] - 146) / 7.0) ** 2) * 22
    a[hair] += (st + sheen * (0.6 + 0.4 * np.sin(np.arange(512) * .55)[None, :]))[hair][:, None] * np.array([1.0, .92, .84])
    skin = (np.abs(a - np.array(SKIN)).sum(1 if a.ndim == 2 else 2) < 60)
    a[skin] *= (1 + noise(384, 512, rng, 9) * 0.014 + noise(384, 512, rng, 1.6) * 0.012)[skin][:, None]
    y = np.arange(384)[:, None]; g = 1.045 - 0.10 * np.clip((y - 160) / 90, 0, 1)
    a[128:256] *= np.broadcast_to(g[128:256], (128, 512))[..., None]
    # under the chin and the crown's own whorl
    b = HEAD["bot"]; a[b[2] - 4:b[3] + 4, b[0] - 4:b[1] + 4] = np.array(SKIN_D) * (0.94 + noise(b[3] - b[2] + 8, b[1] - b[0] + 8, rng, 10)[..., None] * 0.015)
    return np.clip(a, 0, 255)

# ---------------------------------------------------------------- the whole man
def paint(name, style):
    s = Skin(os.path.join(SRC, name + ".webp")); rng = np.random.default_rng(sum(map(ord, name)))
    T = TOR; body = [T["f"], T["l"], T["b"], T["r"]]
    allf = body + [T["top"], T["bot"]] + [r for A in ARM for r in A.values()] + [r for L in LEG for r in L.values()]
    for r in allf: flatten(s, r)
    if name == "civ4":                                        # the old file had slipped to neon: a teal jumper over a cream shirt, blue slacks
        a = s.a; neon = (a[..., 1] > 170) & (a[..., 2] > 160) & (a[..., 0] < 130); a[neon] = (66, 158, 150)
        for L in LEG:
            for r in L.values(): s.put(r[0], r[1], r[2], r[2] + 16, (43, 90, 134))
    camo = style == "modern" and name not in ("u-sf",)
    HY = {}                                                   # where the sleeve ends and the hand begins
    for n, A in enumerate(ARM):
        o = A["f"]; col = s.a[o[2]:o[3], o[0] + 10:o[1] - 10].mean(1); sk = np.abs(col - np.array(SKIN)).sum(1) < 50
        HY[n] = o[3] - int(np.argmin(sk[::-1])) if sk[-6] else None
        if HY[n] is not None and HY[n] < o[2] + 60: HY[n] = o[2] + 118 if style != "civ" else HY[n]
    if name == "civ4": HY = {0: 742, 1: 742}
    dark = s.tone(LEG[0]["f"]) * 0.42
    if camo:
        for n, r in [(None, r) for r in body + [T["top"], T["bot"]] + [r for L in LEG for r in L.values()]] + [(n, r) for n, A in enumerate(ARM) for r in A.values()]:
            finer(s, (r[0], r[1], r[2], HY[n] if n is not None and HY[n] else r[3]), rng)
    for r in body: cloth(s, r, rng)
    cloth(s, T["top"], rng, folds=3); cloth(s, T["bot"], rng, folds=2)
    for n, A in enumerate(ARM):
        for r in A.values(): cloth(s, r, rng, folds=5, bare=HY[n])
    for L in LEG:
        for r in L.values(): cloth(s, r, rng, folds=6, amt=0.12)
    if style not in ("plain", "civ"):
        for A in ARM:
            for k, r in A.items():
                seam_h(s, r[0], r[1], r[2] + 12)
                seam_h(s, r[0], r[1], r[2] + (124 if name in ("rok", "u-cap", "nk", "nkt", "nko", "u-1950") else 120))
            b = A["b"]; pocket(s, b[0] + 14, b[2] + 64, 30, 30, flap=0)
            for y in range(70, 92, 7): stitch(s, b[0] + 18, b[0] + 40, b[2] + y, b[2] + y + 1, 1.15)
            seam_v(s, A["i"][0] + 28, A["i"][2] + 18, A["i"][2] + 118)
        for L in LEG:
            seam_v(s, L["o"][0] + 7, L["o"][2] + 4, L["o"][3] - 34); seam_v(s, L["i"][0] + 28, L["i"][2] + 4, L["i"][3] - 34)
            f = L["f"]
            for dy in (0, 5, 10): s.mul(f[0] + 9 + dy, f[1] - 12 + dy / 2, f[2] + 62 + dy, f[2] + 64 + dy, 0.80); s.mul(f[0] + 9 + dy, f[1] - 12, f[2] + 64 + dy, f[2] + 65 + dy, 1.08)
            for r in L.values(): s.a[r[3] - 52:r[3] - 26, r[0]:r[1]] = s.a[r[3] - 52:r[3] - 26, r[0]:r[1]] * 0.86 + np.array((150, 134, 104)) * 0.14      # dust
    if style == "civ":
        for A in ARM:
            for k, r in A.items():
                col = s.a[r[2]:r[3], r[0] + 20].copy(); d = np.abs(np.diff(col, axis=0)).sum(1); e = int(np.argmax(d[10:-10])) + 10
                if d[e] > 60: seam_h(s, r[0], r[1], r[2] + e - 5)
        for L in LEG: seam_v(s, L["o"][0] + 7, L["o"][2] + 4, L["o"][3] - 26); seam_v(s, L["i"][0] + 28, L["i"][2] + 4, L["i"][3] - 26)
        seam_v(s, (T["f"][0] + T["f"][1]) // 2, T["f"][2] + 16, T["f"][3] - 26) if name in ("civ2", "civ4") else None
    for n, A in enumerate(ARM):
        if HY[n] is not None: hand(s, A, HY[n] if style != "civ" else max(HY[n], A["f"][3] - 40))
    if style == "modern":
        f, b = T["f"], T["b"]
        for r in (f, b):
            for y in range(r[2] + 28, r[2] + 96, 12):
                s.mul(r[0] + 10, r[1] - 10, y, y + 5, 1.16); s.mul(r[0] + 10, r[1] - 10, y + 5, y + 7, 0.66); s.mul(r[0] + 10, r[1] - 10, y, y + 1, 1.12)
                for x in range(r[0] + 17, r[1] - 10, 16): s.mul(x, x + 2, y - 1, y + 6, 0.70)
        s.put(f[0] + 14, f[0] + 50, f[2] + 11, f[2] + 23, s.tone(f) * 0.42)
        for i, x in enumerate(range(f[0] + 18, f[0] + 46, 10)):                                                                      # a stitched name
            s.put(x, x + 7, f[2] + 14, f[2] + 15, (196, 196, 180)); s.put(x + (i % 2) * 5, x + (i % 2) * 5 + 2, f[2] + 14, f[2] + 20, (196, 196, 180)); s.put(x, x + 7, f[2] + 18, f[2] + 19, (196, 196, 180))
        belt(s, body, 910, 10, dark, (92, 96, 86))
        for L in LEG:
            o = L["o"]; pocket(s, o[0] + 14, o[2] + 36, 34, 34, tuple(dark * .8), 9)
            k = L["f"]; s.put(k[0] + 11, k[1] - 11, k[2] + 53, k[2] + 79, dark * 1.25, 0.9); s.mul(k[0] + 11, k[1] - 11, k[2] + 53, k[2] + 55, 1.6); s.mul(k[0] + 11, k[1] - 11, k[2] + 77, k[2] + 79, 0.6)
            for y in (61, 68): s.mul(k[0] + 16, k[1] - 16, k[2] + y, k[2] + y + 2, 0.6); s.mul(k[0] + 16, k[1] - 16, k[2] + y + 2, k[2] + y + 3, 1.3)
            for y in (57, 73): s.put(k[0], k[0] + 11, k[2] + y, k[2] + y + 4, dark); s.put(k[1] - 11, k[1], k[2] + y, k[2] + y + 4, dark)
            boots(s, L, 990, (66, 54, 42) if name == "u-desert" else (42, 39, 36), (128, 120, 104))
        flag(s, ARM[0]["o"][0] + 15, ARM[0]["o"][2] + 28)
        o = ARM[1]["o"]; x, y = o[0] + 18, o[2] + 24                                                                               # a unit shield
        c = s.tone(LEG[0]["f"]) * 1.35
        for j in range(28):
            hw = 12 if j < 16 else 12 - (j - 16) * 0.95; m = x + 12
            s.put(m - hw, m + hw, y + j, y + j + 1, dark); 
            if 2 <= j < 25: s.put(m - hw + 2, m + hw - 2, y + j, y + j + 1, c)
        for j in range(7): s.put(x + 12 - j * .8 - 1, x + 12 + j * .8 + 1, y + 6 + j, y + 7 + j, (206, 178, 88))
        for j in range(6): s.put(x + 7, x + 17, y + 14 + j, y + 15 + j, (206, 178, 88), 1 if j % 3 else 0)
    elif style in ("north", "officer"):
        f, b = T["f"], T["b"]; brass = (206, 164, 74)
        for px in (f[0] + 12, f[1] - 44): pocket(s, px, f[2] + 28, 32, 32, brass, 10); pocket(s, px, f[2] + 76, 32, 28, brass, 9)
        m = (f[0] + f[1]) // 2; s.mul(m - 7, m - 5, f[2] + 10, f[3] - 30, 0.7); s.mul(m + 6, m + 7, f[2] + 10, f[3] - 30, 1.12)
        for y in range(f[2] + 22, f[3] - 30, 17): button(s, m, y, brass, 3)
        seam_h(s, b[0], b[1], b[2] + 28); seam_v(s, (b[0] + b[1]) // 2, b[2] + 32, b[3])
        for x in (f[0] + 34, f[1] - 51):
            s.put(x, x + 17, f[2], f[2] + 11, (150, 34, 30)); s.put(x, x + 17, f[2] + 10, f[2] + 11, (96, 18, 16)); s.put(x, x + 17, f[2], f[2] + 1, (188, 60, 50)); s.put(x + 7, x + 10, f[2] + 4, f[2] + 7, brass)
        belt(s, body, 894, 14, (74, 46, 26), brass)
        if style == "north":
            for r, xs in ((f, (24, 86)), (b, (28, 82))):
                for x in xs:
                    s.put(r[0] + x, r[0] + x + 8, r[2], 894, (86, 63, 36)); s.put(r[0] + x, r[0] + x + 1, r[2], 894, (128, 98, 60)); s.put(r[0] + x + 7, r[0] + x + 8, r[2], 894, (52, 36, 20)); s.mul(r[0] + x + 8, r[0] + x + 11, r[2], 894, 0.68)
                    stitch(s, r[0] + x + 2, r[0] + x + 3, r[2], 894, 1.3); stitch(s, r[0] + x + 5, r[0] + x + 6, r[2], 894, 1.3)
            for A in ARM:
                o = A["o"]; s.put(o[0] + 18, o[0] + 42, o[2], o[2] + 11, (150, 34, 30)); s.put(o[0] + 18, o[0] + 42, o[2] + 4, o[2] + 6, brass); s.put(o[0] + 28, o[0] + 32, o[2] + 7, o[2] + 10, brass); s.mul(o[0] + 18, o[0] + 43, o[2] + 11, o[2] + 13, 0.7)
        for L in LEG:
            o = L["o"]; pocket(s, o[0] + 16, o[2] + 20, 30, 28, brass, 9)
            boots(s, L, 976 if style == "north" else 960, (48, 36, 29) if style == "north" else (28, 26, 26), (158, 136, 98) if style == "north" else (40, 38, 38))
    elif style == "old":
        f = T["f"]; pocket(s, f[0] + 14, f[2] + 28, 30, 30, (60, 50, 30), 10); pocket(s, f[1] - 44, f[2] + 28, 30, 30, (60, 50, 30), 10)
        belt(s, body, 898, 12, (112, 104, 70), (60, 58, 48))
        for L in LEG: boots(s, L, 984, (92, 58, 35), (190, 170, 130))
    elif style == "civ":
        for L in LEG:                                                     # the source's own shoes: a sole and a toe line
            for r in L.values(): s.mul(r[0], r[1], r[3] - 4, r[3], 0.55); s.mul(r[0], r[1], r[3] - 6, r[3] - 5, 1.08)
    # the head, and the sheet of faces beside it
    kind = FACE.get(name, "soldier")
    s.a[0:384, 0:512] = head(kind, None, np.random.default_rng(7))
    for i, m in enumerate(MOODS):                               # only the front of the head: 129..257 x 127..255, its neighbours' edges for a margin
        x, y = 512 + 128 * (i % 4), 128 * (i // 4); s.a[y:y + 128, x:x + 128] = head(kind, m, np.random.default_rng(7))[127:255, 129:257]
    bleed(s)
    Image.fromarray(np.clip(s.a, 0, 255).astype(np.uint8)).save(os.path.join(OUT, name + ".webp"), "WEBP", quality=74, method=6)

def bleed(s):
    """grow every face outwards over the empty ground, so that a far, small picture of the skin never mixes the ground into its edges"""
    m = np.zeros((1024, 1024), bool)
    F = list(TOR.values()) + [r for A in ARM for r in A.values()] + [r for L in LEG for r in L.values()]
    F += [(771, 830, 803, 862), (835, 894, 803, 862), (483, 542, 803, 862), (547, 606, 803, 862), (770, 830, 537, 596), (835, 894, 537, 596), (482, 541, 537, 596), (546, 605, 537, 596)]
    for x0, x1, y0, y1 in F: m[y0 + 1:y1 - 1, x0 + 1:x1 - 1] = True
    m[0:384] = True; m[384:512, 512:] = True
    a = s.a
    for _ in range(14):
        for ax, sh in ((1, 1), (1, -1), (0, 1), (0, -1)):
            sm, sa = np.roll(m, sh, ax), np.roll(a, sh, ax); g = sm & ~m
            a[g] = sa[g]; m |= g

os.makedirs(OUT, exist_ok=True)
for n, st in STYLE.items():
    if not ONLY or n in ONLY: paint(n, st)
