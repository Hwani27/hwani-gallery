#!/usr/bin/env python3
"""(v164) stitch the uniforms: pockets, seams, belts, cuffs, boots, folds and a
twill weave painted over the flat soldier skins. The camouflage and colours of
each skin stay as they are.

  python3 tools/paint-uniforms.py SRC_DIR OUT_DIR

SRC_DIR must hold the skins as they were BEFORE v164 (git show 5e947f21:...):
the painter adds to what it is given, so never run it on its own output."""
import sys, os
import numpy as np
from PIL import Image

SRC, OUT = sys.argv[1], sys.argv[2]
# faces of the Kenney rig in a 512 px skin: x0, x1, y0, y1
TOR = {"f": (51, 110, 395, 462), "b": (163, 222, 395, 462), "r": (114, 159, 395, 462), "l": (2, 47, 395, 462), "top": (51, 110, 346, 391)}
ARM = [{"f": (418, 448, 301, 383), "o": (450, 480, 301, 383), "b": (482, 512, 301, 383), "i": (385, 416, 301, 383)},   # +x: his left
       {"f": (274, 304, 301, 383), "o": (241, 272, 301, 383), "b": (338, 368, 301, 383), "i": (306, 336, 301, 383)}]
LEG = [{"f": (418, 448, 435, 509), "o": (449, 480, 435, 509), "b": (481, 511, 435, 509), "i": (386, 416, 435, 509)},
       {"f": (273, 304, 435, 509), "o": (242, 272, 435, 509), "b": (337, 368, 435, 509), "i": (306, 336, 435, 509)}]
MODERN = ["rok", "u-army", "u-marine", "u-sf", "u-desert", "u-snow", "u-reserve", "u-cap"]
NORTH = ["nk", "nkt"]
STYLE = {**{k: "modern" for k in MODERN}, **{k: "north" for k in NORTH}, "nko": "officer", "u-1950": "old", "u-guard": "plain", "cmd": "plain"}

class Skin:
    def __init__(s, path):
        im = Image.open(path)
        s.alpha = im.getchannel("A") if im.mode == "RGBA" else None
        s.a = np.asarray(im.convert("RGB")).astype(np.float32)
    def mul(s, x0, x1, y0, y1, k):
        x0, x1, y0, y1 = int(x0), int(x1), int(y0), int(y1)
        if x1 > x0 and y1 > y0: s.a[y0:y1, x0:x1] *= k
    def put(s, x0, x1, y0, y1, c, w=1.0):
        x0, x1, y0, y1 = int(x0), int(x1), int(y0), int(y1)
        if x1 > x0 and y1 > y0: s.a[y0:y1, x0:x1] = s.a[y0:y1, x0:x1] * (1 - w) + np.array(c, np.float32) * w
    def tone(s, r):
        x0, x1, y0, y1 = r
        return s.a[y0 + 8:y1 - 12, x0 + 2:x1 - 2].reshape(-1, 3).mean(0)
    def save(s, path):
        im = Image.fromarray(np.clip(s.a, 0, 255).astype(np.uint8))
        if s.alpha: im.putalpha(s.alpha)
        im.save(path, "WEBP", quality=88, method=6)

def cloth(s, r, rng, y1=None, folds=6, amt=0.10):
    """light falling on cloth: darker towards the edges, a few soft diagonal folds, twill"""
    x0, x1, y0, yb = r; yb = y1 or yb
    h, w = yb - y0, x1 - x0
    if h < 3: return
    Y, X = np.mgrid[0:h, 0:w].astype(np.float32)
    k = 1.05 - 0.17 * np.abs(X / (w - 1) - 0.5) ** 2 * 4
    k *= 1.03 - 0.09 * (Y / h)
    for _ in range(folds):
        cx, cy, sl, ln = rng.uniform(0, w), rng.uniform(0, h), rng.uniform(-0.9, 0.9), rng.uniform(5, 14)
        d = (Y - cy) - sl * (X - cx)
        g = np.exp(-((X - cx) / ln) ** 2)
        k += amt * g * (np.exp(-((d + 1.2) / 1.3) ** 2) - 1.1 * np.exp(-((d - 1.2) / 1.3) ** 2))
    k += np.where(((X + Y) % 3) == 0, -0.035, 0.012)          # twill
    s.a[y0:yb, x0:x1] *= k[..., None]

def seam_v(s, x, y0, y1): s.mul(x, x + 1, y0, y1, 0.72); s.mul(x + 1, x + 2, y0, y1, 1.10)
def seam_h(s, x0, x1, y): s.mul(x0, x1, y, y + 1, 0.70); s.mul(x0, x1, y + 1, y + 2, 1.10)

def pocket(s, x, y, w, h, btn=None, flap=4):
    s.mul(x, x + w, y, y + h, 1.07)
    s.mul(x, x + w, y + h, y + h + 1, 0.60); s.mul(x - 1, x, y + 1, y + h, 0.70); s.mul(x + w, x + w + 1, y + 1, y + h, 0.66)
    s.mul(x, x + w, y, y + 1, 1.16); s.mul(x, x + w, y + flap, y + flap + 1, 0.60); s.mul(x, x + w, y + flap + 1, y + flap + 2, 0.86)
    if btn: s.put(x + w // 2 - 1, x + w // 2 + 1, y + flap - 2, y + flap, btn)

def belt(s, faces, y, h, col, buckle=None):
    c = np.array(col, np.float32)
    for r in faces:
        s.put(r[0], r[1], y, y + h, c); s.put(r[0], r[1], y, y + 1, c * 1.45); s.put(r[0], r[1], y + h - 1, y + h, c * 0.55); s.mul(r[0], r[1], y + h, y + h + 1, 0.7)
    if buckle:
        f = faces[0]; m = (f[0] + f[1]) // 2; b = np.array(buckle, np.float32)
        s.put(m - 4, m + 4, y - 1, y + h + 1, b); s.put(m - 4, m + 4, y - 1, y, b * 1.3); s.put(m - 2, m + 2, y + 1, y + h - 1, b * 0.55)

def boots(s, L, top, col, lace):
    c = np.array(col, np.float32)
    for k, r in L.items():
        s.put(r[0], r[1], top, r[3], c); s.put(r[0], r[1], top, top + 1, c * 1.7); s.mul(r[0], r[1], top - 1, top, 0.6)
        s.put(r[0], r[1], r[3] - 3, r[3], c * 0.45); s.put(r[0], r[1], r[3] - 4, r[3] - 3, c * 1.35)
    f = L["f"]; m = (f[0] + f[1]) // 2
    s.put(m - 4, m + 4, top + 1, f[3] - 4, c * 0.8)
    for y in range(top + 2, f[3] - 5, 3): s.put(m - 4, m + 4, y, y + 1, lace)
    b = L["b"]; mb = (b[0] + b[1]) // 2; s.put(mb, mb + 1, top + 1, b[3] - 4, c * 1.5)

def flag(s, x, y):
    """the Taegukgi as a sleeve patch, 14 x 10"""
    s.put(x - 1, x + 15, y - 1, y + 11, (38, 42, 30)); s.put(x, x + 14, y, y + 10, (236, 236, 230))
    s.put(x + 5, x + 9, y + 2, y + 5, (196, 40, 46)); s.put(x + 4, x + 10, y + 3, y + 5, (196, 40, 46))
    s.put(x + 4, x + 10, y + 5, y + 7, (28, 66, 140)); s.put(x + 5, x + 9, y + 5, y + 8, (28, 66, 140))
    for px, py in ((1, 1), (11, 1), (1, 8), (11, 8)): s.put(x + px, x + px + 2, y + py, y + py + 1, (30, 30, 30))

def paint(name, style):
    for suf in ("", "-dead"):
        p = os.path.join(SRC, name + suf + ".webp")
        if not os.path.exists(p): continue
        s = Skin(p); rng = np.random.default_rng(sum(map(ord, name)))
        T = TOR; body = [T["f"], T["l"], T["b"], T["r"]]
        dark = s.tone(LEG[0]["f"]) * 0.42
        for r in body: cloth(s, r, rng)
        cloth(s, T["top"], rng, folds=3)
        for A in ARM:
            for r in A.values(): cloth(s, r, rng, folds=5)
        for L in LEG:
            for r in L.values(): cloth(s, r, rng, folds=6, amt=0.12)
        if style != "plain":
            for A in ARM:                                     # shoulder seam, elbow, cuff
                for k, r in A.items():
                    seam_h(s, r[0], r[1], r[2] + 6); 
                    cy = r[2] + (62 if name in ("rok", "u-cap", "nk", "nkt", "nko", "u-1950") else 60)
                    seam_h(s, r[0], r[1], cy)
                b = A["b"]; pocket(s, b[0] + 7, b[2] + 32, 15, 15, flap=0)
                seam_v(s, A["i"][0] + 14, A["i"][2] + 8, A["i"][2] + 60)
            for L in LEG:                                     # side seam, knee, dusty hem
                seam_v(s, L["o"][0] + 3, L["o"][2] + 2, L["o"][3] - 17); seam_v(s, L["i"][0] + 14, L["i"][2] + 2, L["i"][3] - 17)
                f = L["f"]
                for dy in (0, 3): s.mul(f[0] + 5, f[1] - 5, f[2] + 32 + dy, f[2] + 33 + dy, 0.76)
        if style == "modern":
            f, b = T["f"], T["b"]
            for r in (f, b):                                  # webbing rows on the carrier
                for y in range(r[2] + 14, r[2] + 48, 6): s.mul(r[0] + 5, r[1] - 5, y, y + 2, 1.16); s.mul(r[0] + 5, r[1] - 5, y + 2, y + 3, 0.68)
                for x in range(r[0] + 9, r[1] - 6, 8): s.mul(x, x + 1, r[2] + 14, r[2] + 47, 0.80)
            s.put(f[0] + 7, f[0] + 25, f[2] + 6, f[2] + 11, s.tone(f) * 0.45); s.put(f[0] + 9, f[0] + 23, f[2] + 8, f[2] + 9, (196, 196, 180))   # name tape
            belt(s, body, 455, 5, dark, (70, 74, 66))
            for L in LEG:
                o = L["o"]; pocket(s, o[0] + 7, o[2] + 18, 17, 17, tuple(dark), 5)
                k = L["f"]; s.put(k[0] + 6, k[1] - 6, k[2] + 27, k[2] + 39, dark * 1.25, 0.85); s.mul(k[0] + 6, k[1] - 6, k[2] + 27, k[2] + 28, 1.5); s.mul(k[0] + 9, k[1] - 9, k[2] + 32, k[2] + 33, 0.6)   # knee pad
                boots(s, L, 495, (58, 48, 38) if name in ("u-desert",) else (34, 32, 30), (120, 112, 96))
            flag(s, ARM[0]["o"][0] + 8, ARM[0]["o"][2] + 14)
            o = ARM[1]["o"]; s.put(o[0] + 9, o[0] + 21, o[2] + 12, o[2] + 25, dark); s.put(o[0] + 10, o[0] + 20, o[2] + 13, o[2] + 24, s.tone(LEG[0]["f"]) * 1.35); s.put(o[0] + 13, o[0] + 17, o[2] + 15, o[2] + 22, (196, 170, 84))
        elif style in ("north", "officer"):
            f, b = T["f"], T["b"]
            brass = (206, 164, 74)
            pocket(s, f[0] + 6, f[2] + 14, 16, 16, brass, 5); pocket(s, f[1] - 22, f[2] + 14, 16, 16, brass, 5)
            pocket(s, f[0] + 6, f[2] + 38, 16, 14, brass, 4); pocket(s, f[1] - 22, f[2] + 38, 16, 14, brass, 4)
            seam_h(s, b[0], b[1], b[2] + 14); seam_v(s, (b[0] + b[1]) // 2, b[2] + 15, b[3])
            s.put(f[0] + 18, f[0] + 25, f[2], f[2] + 5, (150, 34, 30)); s.put(f[1] - 25, f[1] - 18, f[2], f[2] + 5, (150, 34, 30))      # collar tabs
            s.put(f[0] + 21, f[0] + 22, f[2] + 2, f[2] + 3, brass); s.put(f[1] - 22, f[1] - 21, f[2] + 2, f[2] + 3, brass)
            belt(s, body, 447, 7, (74, 46, 26), brass)
            if style == "north":                              # ammunition braces over the shoulders
                for r, xs in ((f, (12, 43)), (b, (14, 41))):
                    for x in xs: s.put(r[0] + x, r[0] + x + 4, r[2], 447, (82, 60, 34)); s.put(r[0] + x, r[0] + x + 1, r[2], 447, (122, 92, 56)); s.mul(r[0] + x + 4, r[0] + x + 5, r[2], 447, 0.6)
                for A in ARM:
                    o = A["o"]; s.put(o[0] + 9, o[0] + 21, o[2], o[2] + 5, (150, 34, 30)); s.put(o[0] + 9, o[0] + 21, o[2] + 2, o[2] + 3, brass)
            for L in LEG:
                o = L["o"]; pocket(s, o[0] + 8, o[2] + 10, 15, 14, brass, 4)
                boots(s, L, 488 if style == "north" else 480, (40, 30, 24) if style == "north" else (22, 20, 20), (150, 128, 92) if style == "north" else (22, 20, 20))
        elif style == "old":
            f = T["f"]; pocket(s, f[0] + 7, f[2] + 14, 15, 15, (60, 50, 30), 5); pocket(s, f[1] - 22, f[2] + 14, 15, 15, (60, 50, 30), 5)
            belt(s, body, 449, 6, (112, 104, 70), (60, 58, 48))
            for L in LEG: boots(s, L, 492, (86, 54, 32), (190, 170, 130))
        s.save(os.path.join(OUT, name + suf + ".webp"))

os.makedirs(OUT, exist_ok=True)
for n, st in STYLE.items(): paint(n, st)
