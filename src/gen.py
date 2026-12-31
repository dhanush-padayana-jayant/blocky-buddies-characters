"""SVG character generator: two art styles (blocky, cute), four expressions."""
import os, subprocess, sys, json
sys.path.insert(0, os.path.dirname(__file__))
from roster import ROSTER

W, H = 400, 720
EXPRS = ["happy", "sad", "surprised", "angry"]
STYLES = ["blocky", "cute"]

def _rgb(h):
    h = h.lstrip("#")
    if len(h) == 3: h = "".join(c*2 for c in h)
    return [int(h[i:i+2], 16) for i in (0, 2, 4)]
def shade(h, f):
    r = _rgb(h)
    r = [round(c + (255 - c) * f) if f > 0 else round(c * (1 + f)) for c in r]
    return "#%02x%02x%02x" % tuple(max(0, min(255, c)) for c in r)

class P:
    def __init__(self, style):
        self.style, self.defs, self.out, self.n = style, {}, [], 0
    def uid(self): self.n += 1; return f"u{self.n}"
    def grad(self, c):
        k = "g" + c.lstrip("#")
        if k not in self.defs:
            if self.style == "blocky":
                self.defs[k] = (f'<linearGradient id="{k}" x1="0" y1="0" x2="1" y2="0">'
                                f'<stop offset="0" stop-color="{shade(c,.14)}"/><stop offset=".55" stop-color="{c}"/>'
                                f'<stop offset="1" stop-color="{shade(c,-.2)}"/></linearGradient>')
            else:
                self.defs[k] = (f'<linearGradient id="{k}" x1="0" y1="0" x2="0" y2="1">'
                                f'<stop offset="0" stop-color="{shade(c,.16)}"/><stop offset="1" stop-color="{c}"/></linearGradient>')
        return f"url(#{k})"
    def add(self, s): self.out.append(s)
    def sw(self, c):  # outline
        return f'stroke="{shade(c,-.5)}" stroke-width="{2.4 if self.style=="cute" else 2}" stroke-linejoin="round"'
    def rect(self, x, y, w, h, c, rx=0, op=1, line=True):
        self.add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{self.grad(c)}" '
                 f'{self.sw(c) if line else ""} opacity="{op}"/>')
    def ell(self, cx, cy, rx, ry, c, line=True, op=1):
        self.add(f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="{self.grad(c)}" {self.sw(c) if line else ""} opacity="{op}"/>')
    def poly(self, pts, c, line=True, op=1):
        self.add(f'<polygon points="{" ".join(f"{x},{y}" for x,y in pts)}" fill="{self.grad(c)}" {self.sw(c) if line else ""} opacity="{op}"/>')
    def path(self, d, c, line=True, op=1, flat=False):
        fill = c if flat else self.grad(c)
        self.add(f'<path d="{d}" fill="{fill}" {self.sw(c) if line else ""} opacity="{op}"/>')
    def raw(self, s): self.add(s)

# ---------------- layout per style ----------------
def layout(style):
    if style == "blocky":
        return dict(head=("rect", 122, 98, 156, 158, 30), torso=(128, 262, 144, 204, 8), armw=58, armtop=262, armlen=192,
                    leg_y=466, leg_h=200, legw=72, legx=(128, 200), eye_dx=38, eye_y=178, mouth_y=222,
                    hc=(200, 183), shoulder=(100, 300), cx=200)
    return dict(head=("ell", 200, 215, 120, 106), torso=(148, 318, 104, 168, 38), armw=30, armtop=336, armlen=150,
                leg_y=484, leg_h=170, legw=38, legx=(158, 204), eye_dx=44, eye_y=226, mouth_y=266,
                hc=(200, 215), shoulder=(160, 345), cx=200)

# ---------------- head helpers ----------------
def head_box(L):
    h = L["head"]
    if h[0] == "rect": return (h[1], h[2], h[3], h[4])
    return (h[1]-h[3], h[2]-h[4], 2*h[3], 2*h[4])

def head_shape(p, L, c, extra="", scale=1.0):
    h = L["head"]
    if h[0] == "rect":
        _, x, y, w, hh, rx = h; d = (scale-1)*w/2
        return f'<rect x="{x-d}" y="{y-d}" width="{w+2*d}" height="{hh+2*d}" rx="{rx}" {extra}/>'
    _, cx, cy, rx, ry = h
    return f'<ellipse cx="{cx}" cy="{cy}" rx="{rx*scale}" ry="{ry*scale}" {extra}/>'

def clip_head(p, L, region):  # clip to head shape (slightly enlarged) intersected with region rect y0..y1
    cid = p.uid()
    p.defs[cid] = f'<clipPath id="{cid}">{head_shape(p, L, "#000", scale=1.03)}</clipPath>'
    return cid

# ---------------- face ----------------
def face(p, L, ch, expr):
    cx, ey, my, dx = L["cx"], L["eye_y"], L["mouth_y"], L["eye_dx"]
    cute = p.style == "cute"
    kind = ch.get("eyes", "normal")
    ink = "#2a1d1a"
    eyecol = ch.get("eye", "#3a2a22")
    rx, ry = (15, 21) if cute else (9, 13)
    if expr == "surprised": rx, ry = rx*1.25, ry*1.25
    if expr == "angry": ry *= .78
    if expr == "sad": ry *= 1.0
    s = []
    if kind == "robot":
        glow = {"happy": ch["eye"], "sad": "#6a8cff", "surprised": "#ffe14d", "angry": "#ff4040"}[expr]
        for sx in (-1, 1):
            x = cx + sx*dx
            s.append(f'<rect x="{x-rx-3}" y="{ey-ry-2}" width="{2*rx+6}" height="{2*ry+4}" rx="5" fill="#16202b"/>'
                     f'<rect x="{x-rx}" y="{ey-ry+2}" width="{2*rx}" height="{2*ry-4}" rx="4" fill="{glow}"/>'
                     f'<rect x="{x-rx+3}" y="{ey-ry+5}" width="{rx*.8}" height="{ry*.5}" rx="2" fill="#ffffff" opacity=".75"/>')
        mw = 34 if cute else 28
        base = f'stroke="#16202b" stroke-width="5" stroke-linecap="round" fill="none"'
        if expr == "happy": s.append(f'<path d="M{cx-mw/2} {my-4} Q{cx} {my+16} {cx+mw/2} {my-4}" {base}/>')
        elif expr == "sad": s.append(f'<path d="M{cx-mw/2} {my+8} Q{cx} {my-8} {cx+mw/2} {my+8}" {base}/>')
        elif expr == "surprised": s.append(f'<rect x="{cx-9}" y="{my-8}" width="18" height="22" rx="6" fill="#16202b"/>')
        else: s.append(f'<path d="M{cx-mw/2} {my+4} l8 -8 l8 8 l8 -8 l8 8" {base}/>')
        return "".join(s)
    # eyes
    for sx in (-1, 1):
        x = cx + sx*dx
        if kind == "alien":
            arx, ary = rx*1.5, ry*1.7
            s.append(f'<ellipse cx="{x}" cy="{ey+2}" rx="{arx}" ry="{ary}" fill="#0b0b12" transform="rotate({sx*-14} {x} {ey})"/>'
                     f'<ellipse cx="{x-sx*-3}" cy="{ey-6}" rx="{arx*.28}" ry="{ary*.3}" fill="#fff" opacity=".85" />')
            continue
        if expr == "happy" and cute and ch.get("happyclosed"):
            pass
        s.append(f'<ellipse cx="{x}" cy="{ey}" rx="{rx+ (3 if cute else 2)}" ry="{ry+ (3 if cute else 2)}" fill="#fff"/>')
        s.append(f'<ellipse cx="{x}" cy="{ey+ (2 if cute else 1)}" rx="{rx*.82}" ry="{ry*.85}" fill="{eyecol if kind!="ghost" else "#1c2233"}"/>')
        s.append(f'<ellipse cx="{x-rx*.3}" cy="{ey-ry*.3}" rx="{rx*.28}" ry="{rx*.28}" fill="#fff"/>')
        if cute: s.append(f'<circle cx="{x+rx*.35}" cy="{ey+ry*.35}" r="{rx*.14}" fill="#fff" opacity=".9"/>')
        if expr == "angry":  # lids
            sl = -1 if sx < 0 else 1
            s.append(f'<path d="M{x-rx-5} {ey-ry-2+ (0)} L{x+rx+5} {ey-ry-2}" stroke="none"/>')
        if ch.get("lashes") and cute:
            s.append(f'<path d="M{x-rx-4} {ey-ry+2} q-6 -2 -9 -8 M{x+rx+4} {ey-ry+2} q6 -2 9 -8" stroke="{ink}" stroke-width="3" stroke-linecap="round" fill="none"/>')
        if expr == "sad":
            s.append(f'<path d="M{x+ (rx if sx>0 else -rx)*0.6} {ey+ry+4} q4 12 0 18 q-6 -4 0 -18z" fill="#7cc8ff" opacity=".9"/>' if sx > 0 else "")
    # brows
    bc = shade(ch.get("hair", "#3a2a22"), -.25) if ch.get("hair") and ch["hair"] not in ("#d9dde3", "#e6e8ee", "#cfd3d9", "#cfd9f5") else "#8b8f99"
    if kind in ("ghost",): bc = "#8a97bd"
    if kind == "alien": bc = "none"
    bw = 6 if not cute else 5
    by = ey - ry - (14 if cute else 12)
    for sx in (-1, 1):
        x = cx + sx*dx; bl = rx + 8
        if expr == "happy": a, b = (-2, -2)
        elif expr == "sad": a, b = ((4, -6) if sx < 0 else (-6, 4)); a, b = (a, b) if sx < 0 else (b, a)
        elif expr == "surprised": a, b = (-8, -8)
        else: a, b = ((-6, 5) if sx < 0 else (5, -6))
        if sx < 0:
            y1, y2 = by + (a if expr in ("sad", "angry") else a), by + (b if expr in ("sad", "angry") else b)
        else:
            y1, y2 = by + (a if expr in ("sad", "angry") else a), by + (b if expr in ("sad", "angry") else b)
        if expr == "sad":   # inner end up
            yin, yout = by - 5, by + 3
            y1, y2 = (yout, yin) if sx < 0 else (yin, yout)
        if expr == "angry":  # inner end down
            yin, yout = by + 6, by - 5
            y1, y2 = (yout, yin) if sx < 0 else (yin, yout)
        if bc != "none":
            s.append(f'<line x1="{x-bl}" y1="{y1}" x2="{x+bl}" y2="{y2}" stroke="{bc}" stroke-width="{bw}" stroke-linecap="round"/>')
    # cheeks
    if cute and kind not in ("alien",):
        for sx in (-1, 1):
            s.append(f'<ellipse cx="{cx+sx*(dx+20)}" cy="{my-6}" rx="16" ry="9" fill="#ff7b8a" opacity="{.35 if expr!="angry" else .15}"/>')
    # mouth
    mw = 30 if cute else 26
    ink2 = "#3a1010"
    mc = "#9c2a3a"
    if expr == "happy":
        s.append(f'<path d="M{cx-mw} {my-6} Q{cx} {my+ (30 if cute else 26)} {cx+mw} {my-6} Z" fill="{mc}" stroke="{ink2}" stroke-width="3" stroke-linejoin="round"/>'
                 f'<path d="M{cx-mw*.55} {my+1} Q{cx} {my+ (10) } {cx+mw*.55} {my+1} L{cx+mw*.5} {my+4} Q{cx} {my+12} {cx-mw*.5} {my+4}Z" fill="#fff"/>')
    elif expr == "sad":
        s.append(f'<path d="M{cx-mw*.7} {my+10} Q{cx} {my-8} {cx+mw*.7} {my+10}" fill="none" stroke="{ink2}" stroke-width="4" stroke-linecap="round"/>')
    elif expr == "surprised":
        s.append(f'<ellipse cx="{cx}" cy="{my+4}" rx="{ 11 if cute else 10}" ry="{ 15 if cute else 14}" fill="{mc}" stroke="{ink2}" stroke-width="3"/>')
    else:
        s.append(f'<path d="M{cx-mw*.65} {my+10} L{cx-mw*.2} {my+3} L{cx+mw*.2} {my+9} L{cx+mw*.65} {my+2}" fill="none" stroke="{ink2}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>')
    if ch.get("role") == "villain" and expr in ("happy",):
        s.append(f'<path d="M{cx-mw*.5} {my+3} l6 10 l6 -10z M{cx+mw*.5-12} {my+3} l6 10 l6 -10z" fill="#fff"/>')
    return "".join(s)

# ---------------- hair ----------------
def hair_back(p, L, ch):
    hs, hc = ch.get("hairstyle"), ch.get("hair")
    x, y, w, h = head_box(L); cx = x + w/2
    cute = p.style == "cute"
    if hs == "long":
        p.rect(x-12, y+h*.25, w+24, h*(1.3 if not cute else 1.1), hc, rx=26 if not cute else 50)
    elif hs == "bob":
        p.rect(x-8, y+h*.2, w+16, h*.72, hc, rx=30 if not cute else 50)
    elif hs == "pigtails":
        for sx in (-1, 1):
            p.ell(cx+sx*(w/2+16), y+h*.62, 24 if cute else 20, 56 if cute else 52, hc)
    elif hs == "ponytail":
        p.path(f"M{cx+w/2-6} {y+h*.2} q{44} {10} {34} {80} q-{4} 46 -{24} 62 q8 -50 -{18} -86z", hc)
    elif hs == "hood":
        p.rect(x-18, y-20, w+36, h+120 if not cute else h+80, hc, rx=50)

def hair_front(p, L, ch):
    hs, hc = ch.get("hairstyle"), ch.get("hair")
    x, y, w, h = head_box(L); cx = x + w/2
    cute = p.style == "cute"
    if hs in (None, "none", "bald"): 
        if hs == "bald":  # side hair tufts only (elder)
            for sx in (-1, 1):
                p.ell(cx+sx*(w/2-4), y+h*.45, 9, 22, ch["hair"])
        return
    cid = clip_head(p, L, None)
    frac = {"spiky": .33, "short": .30, "long": .34, "ponytail": .32, "bun": .31, "pigtails": .32, "bob": .36, "tuft": .22, "hood": .46}.get(hs, .3)
    top = y - 14
    bot = y + h*frac
    g = p.grad(hc)
    p.raw(f'<g clip-path="url(#{cid})">')
    p.raw(f'<rect x="{x-20}" y="{top}" width="{w+40}" height="{bot-top}" fill="{g}"/>')
    # fringe scallops
    n = 5
    for i in range(n):
        fx = x + (i+.5)*w/n
        p.raw(f'<circle cx="{fx}" cy="{bot}" r="{w/n*.62}" fill="{g}"/>')
    p.raw('</g>')
    if hs == "spiky":
        base = y + 6
        pts = []
        k = 6
        pts.append((x+4, base+16))
        for i in range(k):
            a = x + 4 + i*(w-8)/k
            b = x + 4 + (i+.5)*(w-8)/k
            pts += [(a, base+10 if i else base+16), (b, y-34 - (14 if i % 2 == 0 else 0))]
        pts += [(x+w-4, base+16), (x+w-4, base+30), (x+4, base+30)]
        p.poly(pts, hc)
        p.raw(f'<g clip-path="url(#{cid})"><rect x="{x-20}" y="{y-20}" width="{w+40}" height="{h*frac+6}" fill="{g}"/></g>')
    if hs == "bun":
        p.ell(cx, y-14, 28 if cute else 24, 24 if cute else 20, hc)
    if hs == "tuft":
        p.path(f"M{cx-8} {y-6} q8 -34 22 -10 q-6 4 -4 10z", hc)
    if hs == "ponytail":
        pass

# ---------------- body ----------------
def body(p, L, ch, expr):
    cute = p.style == "cute"
    sk, top, top2, bot, shoes = ch["skin"], ch["top"], ch["top2"], ch["bottom"], ch["shoes"]
    out = ch["outfit"]; acc = ch.get("acc", [])
    tx, ty, tw, th, trx = L["torso"]
    cx = L["cx"]
    ghost = ch.get("ghost")
    # ---- behind layers ----
    for a in acc:
        if a.startswith("cape"):
            cc = "#c8323a" if a == "cape_red" else "#4b1e78"
            p.path(f"M{tx-10} {ty+10} L{tx+tw+10} {ty+10} L{tx+tw+36} {ty+th+150} Q{cx} {ty+th+190} {tx-36} {ty+th+150} Z", cc)
        if a == "fairywings":
            for sx in (-1, 1):
                p.path(f"M{cx+sx*20} {ty+10} q{sx*150} -150 {sx*120} -30 q{sx*0} 60 {sx*-110} 90z", "#bfeeff", op=.8)
                p.path(f"M{cx+sx*20} {ty+60} q{sx*110} -20 {sx*90} 60 q{sx*-30} 40 {sx*-90} -20z", "#d9f7e8", op=.8)
        if a == "dragonwings":
            for sx in (-1, 1):
                p.path(f"M{cx+sx*26} {ty+20} L{cx+sx*150} {ty-70} L{cx+sx*130} {ty+10} L{cx+sx*165} {ty+50} L{cx+sx*120} {ty+50} L{cx+sx*110} {ty+95} Z", "#b8402a")
        if a == "dragontail":
            p.path(f"M{cx+tw/2-10} {L['leg_y']-10} q70 20 70 -50 q0 -40 40 -42 q-26 18 -22 46 q4 66 -88 70z", "#e8552a")
            p.poly([(cx+tw/2+110, L['leg_y']-100), (cx+tw/2+136, L['leg_y']-132), (cx+tw/2+130, L['leg_y']-92)], "#ffd447")
    hair_back(p, L, ch)
    # ---- legs ----
    ly, lh, lw = L["leg_y"], L["leg_h"], L["legw"]
    dress_like = out in ("dress", "gown", "robe", "ghost")
    if not ghost:
        for lx in L["legx"]:
            if out in ("dress", "gown"):
                p.rect(lx, ly, lw, lh-34, sk, rx=lw//3 if cute else 4)
            elif out == "robe":
                p.rect(lx, ly, lw, lh-34, sk, rx=4)
            else:
                p.rect(lx, ly, lw, lh-32, bot, rx=lw//3 if cute else 4)
            sy = ly + lh - 36
            if cute:
                p.ell(lx+lw/2, sy+18, lw/2+10, 20, shoes)
            else:
                p.rect(lx-2, sy, lw+4, 36, shoes, rx=6)
    # ---- torso ----
    if out in ("dress", "gown", "robe", "ghost"):
        # skirt/robe
        if out == "dress": hem = ly + (70 if not cute else 60); flare = 34
        elif out == "gown": hem = ly + lh - 40; flare = 70
        elif out == "robe": hem = ly + lh - 30; flare = 48
        else: hem = ly + lh + 6; flare = 40
        waist = ty + th - 36
        sk_c = bot if out != "ghost" else top
        d = f"M{tx+6} {waist} L{tx+tw-6} {waist} L{tx+tw+flare} {hem} "
        if out == "ghost":
            n = 6; seg = (tw+2*flare)/n
            for i in range(n):
                d += f"q{-seg/4} 26 {-seg/2} 0 q{-seg/4} -26 {-seg/2} 0 " if False else f"q{-seg/4} 22 {-seg/2} 0 t{-seg/2} 0 "
        else:
            d += f"Q{cx} {hem+16} {tx-flare} {hem} "
        d += "Z"
        p.rect(tx, ty, tw, th-6, top, rx=trx, op=(.92 if ghost else 1))
        p.path(d, sk_c, op=(.92 if ghost else 1))
        if out in ("dress", "gown"):
            p.rect(tx, waist-6, tw, 14, top2 if out == "gown" else shade(bot, -.1), rx=6)
        if out == "robe":
            p.rect(tx, waist-6, tw, 14, top2, rx=4)
    else:
        p.rect(tx, ty, tw, th, top, rx=trx)
    # ---- outfit details ----
    detail(p, L, ch)
    # ---- arms ----
    ay, aw, al = L["armtop"], L["armw"], L["armlen"]
    sleeve = ch["sleeve"]
    sl_len = al * (0.82 if sleeve == "long" else 0.38)
    sc = top if out not in ("apron", "armor", "robot") else {"apron": top, "armor": top, "robot": top}[out]
    if out == "ninja": sc = top
    sleeve_c = top2 if out == "plaid" and False else sc
    if ghost: sleeve_c = top
    for sx in (-1, 1):
        if cute:
            x0, y0 = cx + sx*(tw/2 + 2), ay + 4
            if sx < 0 and False: pass
            hx, hy = cx + sx*(tw/2 + 34), ay + al - 10
            # skin forearm then sleeve on top
            p.add(f'<line x1="{x0}" y1="{y0}" x2="{hx}" y2="{hy}" stroke="{shade(sk,-.5)}" stroke-width="{aw+4}" stroke-linecap="round"/>')
            p.add(f'<line x1="{x0}" y1="{y0}" x2="{hx}" y2="{hy}" stroke="{sk}" stroke-width="{aw}" stroke-linecap="round"/>')
            t = sl_len/al
            ex, ey2 = x0 + (hx-x0)*t, y0 + (hy-y0)*t
            p.add(f'<line x1="{x0}" y1="{y0}" x2="{ex}" y2="{ey2}" stroke="{shade(sleeve_c,-.5)}" stroke-width="{aw+4}" stroke-linecap="round"/>')
            p.add(f'<line x1="{x0}" y1="{y0}" x2="{ex}" y2="{ey2}" stroke="{sleeve_c}" stroke-width="{aw}" stroke-linecap="round"/>')
            p.ell(hx, hy+6, aw*.55, aw*.55, sk)
        else:
            ax = tx - aw if sx < 0 else tx + tw
            p.rect(ax, ay, aw, al, sk, rx=6)
            p.rect(ax, ay, aw, sl_len, sleeve_c, rx=6)
            if out == "armor":
                p.rect(ax-4, ay-6, aw+8, 30, shade(top, .1), rx=10)
            if out == "robe" or ch.get("cuff"):
                pass
    if out == "armor" and cute:
        for sx in (-1, 1): p.ell(cx+sx*(tw/2+6), ay+8, 24, 18, shade(top, .1))
    # ---- head ----
    h = L["head"]
    p.raw(head_shape(p, L, sk, extra=f'fill="{p.grad(sk)}" {p.sw(sk)}'))
    # ears
    x, y, w, hh = head_box(L)
    if not (ch.get("hairstyle") == "hood"):
        for sx in (-1, 1):
            if cute: p.ell(x + (0 if sx < 0 else w), y+hh*.55, 12, 16, sk)
            else: p.rect(x-8 if sx < 0 else x+w, y+hh*.4, 8, 30, sk, rx=3)
    p.raw(head_shape(p, L, sk, extra=f'fill="{p.grad(sk)}" {p.sw(sk)}'))
    if ch.get("id") == "zorp": pass
    accessories(p, L, ch, "pre")
    p.raw(face(p, L, ch, expr))
    hair_front(p, L, ch)
    accessories(p, L, ch)

def detail(p, L, ch):
    cute = p.style == "cute"
    tx, ty, tw, th, trx = L["torso"]; cx = L["cx"]
    out, top, top2 = ch["outfit"], ch["top"], ch["top2"]
    if out == "blazer" or out == "blazer2":
        p.poly([(cx-24, ty), (cx+24, ty), (cx, ty+60)], "#ffffff")
        if out == "blazer": p.poly([(cx-8, ty+14), (cx+8, ty+14), (cx+11, ty+70), (cx, ty+80), (cx-11, ty+70)], top2)
        else: p.rect(cx-8, ty+16, 16, 16, top2, rx=8)
        for i in range(2): p.ell(cx, ty+ (96+30*i if not cute else 92+26*i), 6, 6, "#ffd447")
    if out == "apron":
        p.rect(tx+10, ty+30, tw-20, th-24, "#ffffff", rx=8)
        p.rect(cx-24, ty+th-70, 48, 34, "#ececec", rx=6)
        p.rect(cx-16, ty, 32, 40, "#ffffff", rx=4)
    if out == "armor":
        p.rect(tx+14, ty+12, tw-28, th*.5, shade(top, .18), rx=10)
        p.rect(tx, ty+th-52, tw, 18, "#8a5a2b", rx=4)
        p.rect(cx-14, ty+th-54, 28, 22, "#ffd447", rx=4)
        p.add(f'<path d="M{cx} {ty+24} l0 {th*.4}" stroke="{shade(top,-.35)}" stroke-width="3"/>')
    if out == "robe":
        p.add(f'<path d="M{cx-26} {ty} L{cx} {ty+50} L{cx+26} {ty}" fill="none" stroke="{top2}" stroke-width="6"/>')
        p.add(f'<text x="{cx}" y="{ty+ (th*.55)}" font-size="34" text-anchor="middle" fill="{top2}">★</text>')
    if out == "stripes":
        for i in range(5): p.add(f'<rect x="{tx}" y="{ty+18+i*40}" width="{tw}" height="16" fill="{top2}" opacity=".95"/>')
        p.add(f'<rect x="{tx}" y="{ty}" width="{tw}" height="{th}" rx="{trx}" fill="none" stroke="{shade(top,-.5)}" stroke-width="2"/>')
    if out == "hoodie":
        p.path(f"M{cx-46} {ty-4} Q{cx} {ty+60} {cx+46} {ty-4} Z", shade(top, -.12))
        p.rect(cx-40, ty+th-80, 80, 40, shade(top, -.1), rx=10)
        for sx in (-1, 1): p.add(f'<line x1="{cx+sx*10}" y1="{ty+30}" x2="{cx+sx*10}" y2="{ty+80}" stroke="{top2}" stroke-width="4" stroke-linecap="round"/>')
    if out == "plaid":
        for i in range(1, 6): p.add(f'<line x1="{tx+i*tw/6}" y1="{ty+2}" x2="{tx+i*tw/6}" y2="{ty+th-2}" stroke="{top2}" stroke-width="7" opacity=".55"/>')
        for i in range(1, 6): p.add(f'<line x1="{tx+2}" y1="{ty+i*th/6}" x2="{tx+tw-2}" y2="{ty+i*th/6}" stroke="{top2}" stroke-width="7" opacity=".55"/>')
        p.poly([(cx-20, ty), (cx+20, ty), (cx, ty+28)], shade(top, .25))
    if out == "cardigan":
        p.rect(cx-30, ty, 60, th, top2, rx=6)
        p.add(f'<line x1="{cx}" y1="{ty}" x2="{cx}" y2="{ty+th}" stroke="{shade(top,-.4)}" stroke-width="4"/>')
        for i in range(3): p.ell(cx+ 0, ty+50+i*44, 5, 5, "#3a2a1c")
    if out == "tshirt":
        if ch["id"] in ("rex", "mia"): p.add(f'<text x="{cx}" y="{ty+ (th*.6)}" font-size="{44 if not cute else 40}" text-anchor="middle" fill="{ "#e8552a" if ch["id"]=="mia" else top2}">★</text>')
        elif ch["id"] == "bobo": p.ell(cx, ty+ th*.5, 20, 20, "#ffd447"); p.add(f'<circle cx="{cx-6}" cy="{ty+th*.5-4}" r="3" fill="#2a1d1a"/><circle cx="{cx+6}" cy="{ty+th*.5-4}" r="3" fill="#2a1d1a"/><path d="M{cx-8} {ty+th*.5+6} q8 8 16 0" stroke="#2a1d1a" stroke-width="2.5" fill="none"/>')
    if out in ("dress", "gown"):
        if ch["id"] == "luna": p.add(f'<text x="{cx}" y="{ty+ (th*.6)}" font-size="34" text-anchor="middle" fill="{top2}">☾</text>')
        else: p.poly([(cx-22, ty), (cx+22, ty), (cx, ty+26)], top2)
    if out == "robot":
        p.rect(cx-40, ty+24, 80, 64, "#2b3643", rx=8)
        p.ell(cx-18, ty+56, 8, 8, "#35e0ff"); p.ell(cx+4, ty+56, 8, 8, "#ffe14d"); p.ell(cx+26, ty+56, 8, 8, "#ff5d5d")
        p.rect(tx+8, ty+th-40, tw-16, 10, "#5d6a79", rx=3)
    if out == "ninja":
        p.rect(tx, ty+th-52, tw, 16, top2, rx=4)
        p.poly([(cx-12, ty+th-40), (cx-34, ty+th+10), (cx-14, ty+th+6)], top2)
        p.poly([(cx+4, ty+th-40), (cx+30, ty+th+16), (cx+12, ty+th+8)], top2)
    if out == "suit":
        p.rect(tx+30, ty+24, tw-60, th*.4, top2, rx=10)
        p.add(f'<path d="M{cx-18} {ty+60} h36" stroke="{top}" stroke-width="5"/>')
    if out == "ghost":
        pass

def accessories(p, L, ch, phase="post"):
    cute = p.style == "cute"
    x, y, w, h = head_box(L); cx = x + w/2
    ey, dx = L["eye_y"], L["eye_dx"]
    acc = ch.get("acc", [])
    hc = ch.get("hair")
    for a in acc:
        if (a in ("beard", "longbeard")) != (phase == "pre"): continue
        if a == "glasses":
            r = (23 if cute else 17)
            for sx in (-1, 1):
                p.add(f'<circle cx="{cx+sx*dx}" cy="{ey}" r="{r}" fill="#ffffff" fill-opacity=".18" stroke="#3a3a46" stroke-width="3.5"/>')
            p.add(f'<line x1="{cx-dx+r}" y1="{ey}" x2="{cx+dx-r}" y2="{ey}" stroke="#3a3a46" stroke-width="3.5"/>')
        if a == "beard":
            p.path(f"M{x+6} {y+h*.7} Q{x+8} {y+h+10} {cx} {y+h+14} Q{x+w-8} {y+h+10} {x+w-6} {y+h*.7} Q{cx} {y+h*.84} {x+6} {y+h*.7} Z", hc)
            p.add(f'<path d="M{cx-26} {L["mouth_y"]-4} Q{cx} {L["mouth_y"]+20} {cx+26} {L["mouth_y"]-4}" fill="none"/>')
        if a == "longbeard":
            p.path(f"M{x+4} {y+h*.7} Q{x+10} {y+h+110} {cx} {y+h+130} Q{x+w-10} {y+h+110} {x+w-4} {y+h*.7} Q{cx} {y+h*.86} {x+4} {y+h*.7} Z", hc)
        if a == "mustache":
            mc = hc if hc not in ("#cfd3d9",) else "#aeb3bb"
            p.path(f"M{cx} {L['mouth_y']-14} q-30 -12 -44 4 q18 14 44 2 q26 12 44 -2 q-14 -16 -44 -4z", mc)
        if a == "crown":
            p.poly([(cx-44, y+6), (cx-44, y-30), (cx-22, y-8), (cx, y-40), (cx+22, y-8), (cx+44, y-30), (cx+44, y+6)], "#ffd447")
            p.ell(cx, y-18, 5, 5, "#e8403a")
        if a == "wizardhat":
            p.poly([(cx-84, y+16), (cx+84, y+16), (cx+30, y+6), (cx+10, y-110), (cx-30, y+6)], ch["top"])
            p.ell(cx, y+10, 96 if not cute else 100, 14, shade(ch["top"], -.1))
            p.add(f'<text x="{cx}" y="{y-20}" font-size="26" text-anchor="middle" fill="#ffd447">★</text>')
            p.rect(cx-34, y-10, 68, 12, "#ffd447", rx=3)
        if a == "chefhat":
            p.rect(cx-52, y-14, 104, 34, "#ffffff", rx=8)
            for i, ox in enumerate((-40, 0, 40)): p.ell(cx+ox, y-34 - (8 if i == 1 else 0), 34, 30, "#ffffff")
        if a == "helmet":
            cid = clip_head(p, L, None)
            p.raw(f'<g clip-path="url(#{cid})"><rect x="{x-20}" y="{y-24}" width="{w+40}" height="{h*.44+24}" fill="{p.grad("#aab3c0")}"/></g>')
            p.rect(x-8, y+h*.38, w+16, 14, "#8d96a4", rx=5)
            p.path(f"M{cx-10} {y-8} q10 -50 40 -40 q-10 10 -20 46z", "#d33a3a")
        if a == "piratehat":
            p.path(f"M{x-34} {y+26} Q{cx} {y-80} {x+w+34} {y+26} Q{cx} {y+4} {x-34} {y+26} Z", "#1e1e26")
            p.add(f'<text x="{cx}" y="{y-6}" font-size="26" text-anchor="middle" fill="#f4f4f4">☠</text>')
        if a == "eyepatch":
            p.add(f'<line x1="{x}" y1="{y+14}" x2="{x+w}" y2="{ey+4}" stroke="#1e1e26" stroke-width="5"/>')
            p.ell(cx+dx, ey, 20 if cute else 15, 18 if cute else 15, "#1e1e26")
        if a == "ninjahood":
            cid = clip_head(p, L, None)
            p.raw(f'<g clip-path="url(#{cid})"><rect x="{x-20}" y="{y-24}" width="{w+40}" height="{h*.3+24}" fill="{p.grad("#26262e")}"/>'
                  f'<rect x="{x-20}" y="{ey+ (22 if cute else 18)}" width="{w+40}" height="{h}" fill="{p.grad("#26262e")}"/></g>')
            p.rect(x-6, y+h*.3-4, w+12, 20, "#c0242e", rx=4)
            p.poly([(x+w+4, y+h*.3+2), (x+w+50, y+h*.3-14), (x+w+36, y+h*.3+14)], "#c0242e")
            p.poly([(x+w+4, y+h*.3+8), (x+w+46, y+h*.3+30), (x+w+30, y+h*.3+18)], "#c0242e")
            # redraw eyes strip over hood
            p.raw(face(p, L, dict(ch, lashes=False), "happy" if False else "happy")) if False else None
        if a == "horns":
            for sx in (-1, 1): p.poly([(cx+sx*34, y+10), (cx+sx*60, y-46), (cx+sx*16, y+6)], "#ffe4a8")
        if a == "antenna":
            p.rect(cx-3, y-44, 6, 48, "#6d7a88", rx=3); p.ell(cx, y-48, 10, 10, "#ff5d5d")
            for sx in (-1, 1): p.rect(x-14 if sx < 0 else x+w, y+h*.4, 14, 34, "#6d7a88", rx=4)
        if a == "antennaballs":
            for sx in (-1, 1):
                p.add(f'<path d="M{cx+sx*26} {y+6} q{sx*34} -40 {sx*44} -60" stroke="#6bb84c" stroke-width="6" fill="none" stroke-linecap="round"/>')
                p.ell(cx+sx*72, y-52, 12, 12, "#c9ff7a")
        if a == "hairclip":
            p.rect(x+16, y+h*.2, 26, 10, "#ff7bb0", rx=5)
        if a == "earrings":
            for sx in (-1, 1): p.ell(x+(0 if sx < 0 else w), y+h*.7, 5, 5, "#ffd447")
        if a == "pacifier":
            p.ell(cx, L["mouth_y"]+ (18 if cute else 14), 10, 10, "#ff7bb0"); p.ell(cx, L["mouth_y"]+ (18 if cute else 14), 4, 4, "#ffffff")
        if a == "star":
            p.add(f'<text x="{cx+ (w/2+12)}" y="{y+12}" font-size="28" text-anchor="middle" fill="#ffd447">✦</text>')
        if a == "emblem":
            pass

def svg_for(ch, style, expr):
    p = P(style)
    L = layout(style)
    s = ch.get("scale", 1.0)
    # ground shadow
    sh = f'<ellipse cx="200" cy="702" rx="{120*s}" ry="{14*s}" fill="#000" opacity=".16"/>'
    body(p, L, ch, expr)
    # emblem on blazer
    inner = "".join(p.out)
    body_op = ' opacity=".9"' if ch.get("ghost") else ""
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">'
           f'<defs>{"".join(p.defs.values())}</defs>{sh}'
           f'<g transform="translate(200 700) scale({s}) translate(-200 -700)"{body_op}>{inner}</g></svg>')
    return svg

def render(svg_path, png_path, zoom=1.5):
    subprocess.run(["rsvg-convert", "-z", str(zoom), "-o", png_path, svg_path], check=True)

if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else "characters"
    only = set(sys.argv[2].split(",")) if len(sys.argv) > 2 else None
    tmp = "/tmp/chsvg"; os.makedirs(tmp, exist_ok=True)
    for ch in ROSTER:
        if only and ch["id"] not in only: continue
        for style in STYLES:
            d = os.path.join(out, style); os.makedirs(d, exist_ok=True)
            for ex in EXPRS:
                sp = f"{tmp}/{ch['id']}_{style}_{ex}.svg"
                open(sp, "w").write(svg_for(ch, style, ex))
                render(sp, os.path.join(d, f"{ch['id']}_{style}_{ex}.png"))
    print("done")
