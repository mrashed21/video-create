"""20-Second Funny + Emotional Short: Cute Robot Eating Fuchka on a Dhaka Street (Bangla Only).
Scene 1 (0:00–0:09.6): Cute robot eats spicy fuchka on Dhaka street, cries from spice, people laugh.
Scene 2 (0:10–0:19.6): Small boy shares his fuchka at warm Dhaka sunset, robot smiles with glowing heart."""
import math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from vc_core import *
from vc_scene import *
import vc_props as art
import vc_books as art9
import vc_comedy as CM
from vc_props import grad_rrect, GOLD


# =====================================================================
# Custom Charming Sprites (all built once in __init__ at 2x ss)
# =====================================================================
def make_cute_robot(h=430, mood='eating'):
    """Adorable rounded white-and-teal cute robot with big expressive LED visor.
    mood: 'eating' | 'spicy_cry' | 'sad' | 'smile_love'."""
    w = int(h * 0.88)
    c = C(w, h, 2)
    cx = w * 0.50

    body = (244, 248, 252) if mood != 'spicy_cry' else (255, 224, 218)
    shade = (204, 216, 228) if mood != 'spicy_cry' else (242, 186, 178)
    accent = (244, 68, 72) if mood == 'spicy_cry' else ((246, 114, 152) if mood == 'smile_love' else (24, 176, 168))
    visor_bg = (22, 32, 48, 255)

    # Cute spring antenna on top
    c.line([(cx, h * 0.14), (cx, h * 0.06)], (136, 154, 174, 255), h * 0.018)
    c.ell(cx, h * 0.052, h * 0.032, h * 0.032, accent + (255,))
    c.ell(cx - h * 0.008, h * 0.044, h * 0.010, h * 0.010, (255, 255, 255, 255))

    # Big cute rounded head
    hw, hh = h * 0.46, h * 0.31
    hx0, hy0 = cx - hw / 2, h * 0.13
    c.rrect(hx0, hy0, hx0 + hw, hy0 + hh, h * 0.10, body + (255,), outline=shade + (255,), width=h * 0.012)
    # Cute ear headphones
    for sx in (-1, 1):
        ex = cx + sx * (hw * 0.51)
        c.rrect(ex - h * 0.032, hy0 + hh * 0.30, ex + h * 0.032, hy0 + hh * 0.72, h * 0.024, accent + (255,))

    # Glossy rounded dark visor face
    vx0, vy0 = hx0 + hw * 0.10, hy0 + hh * 0.18
    vw, vh = hw * 0.80, hh * 0.66
    c.rrect(vx0, vy0, vx0 + vw, vy0 + vh, h * 0.068, visor_bg)

    ey = vy0 + vh * 0.46
    ex_off = vw * 0.22
    if mood == 'eating':
        # Cute big sparkling cyan eyes + excited open 'o' mouth
        for sx in (-1, 1):
            c.ell(cx + sx * ex_off, ey, vw * 0.11, vh * 0.22, (62, 236, 248, 255))
            c.ell(cx + sx * ex_off - vw * 0.03, ey - vh * 0.06, vw * 0.038, vh * 0.07, (255, 255, 255, 255))
        c.ell(cx, vy0 + vh * 0.76, vw * 0.08, vh * 0.11, (255, 166, 120, 255))
    elif mood == 'spicy_cry':
        # Spicy fiery blush + watery squint crying eyes + wide shouting mouth!
        for sx in (-1, 1):
            # Fiery red glowing cheeks inside visor
            c.ell(cx + sx * vw * 0.32, ey + vh * 0.16, vw * 0.10, vh * 0.10, (255, 76, 76, 230))
            # Crying "> <" expressive eyes
            ex = cx + sx * ex_off
            if sx < 0:
                c.line([(ex - vw * 0.09, ey - vh * 0.12), (ex + vw * 0.08, ey), (ex - vw * 0.09, ey + vh * 0.12)],
                       (138, 236, 255, 255), h * 0.018)
            else:
                c.line([(ex + vw * 0.09, ey - vh * 0.12), (ex - vw * 0.08, ey), (ex + vw * 0.09, ey + vh * 0.12)],
                       (138, 236, 255, 255), h * 0.018)
            # Watery tear pool under each eye
            c.ell(ex, ey + vh * 0.14, vw * 0.09, vh * 0.06, (108, 212, 255, 255))
        # Open spicy screaming mouth with glowing red tongue
        c.ell(cx, vy0 + vh * 0.74, vw * 0.14, vh * 0.16, (255, 90, 74, 255))
        c.ell(cx, vy0 + vh * 0.80, vw * 0.08, vh * 0.07, (255, 210, 120, 255))
    elif mood == 'sad':
        # Droopy watery sad eyes + tiny pout
        for sx in (-1, 1):
            ex = cx + sx * ex_off
            c.ell(ex, ey + vh * 0.04, vw * 0.10, vh * 0.16, (124, 206, 255, 255))
            c.ell(ex - vw * 0.02, ey - vh * 0.02, vw * 0.032, vh * 0.055, (255, 255, 255, 255))
            # Droopy eyebrow
            c.line([(ex - sx * vw * 0.10, ey - vh * 0.18), (ex + sx * vw * 0.10, ey - vh * 0.08)],
                   (124, 206, 255, 255), h * 0.013)
        c.line(spline([(cx - vw * 0.10, vy0 + vh * 0.80), (cx, vy0 + vh * 0.72), (cx + vw * 0.10, vy0 + vh * 0.80)], 8),
               (124, 206, 255, 255), h * 0.013)
    else:  # 'smile_love'
        # Joyful curved "^ ^" smiling eyes + pink blush + big warm smile!
        for sx in (-1, 1):
            ex = cx + sx * ex_off
            c.ell(cx + sx * vw * 0.31, ey + vh * 0.14, vw * 0.09, vh * 0.09, (255, 128, 168, 220))
            pts = spline([(ex - vw * 0.10, ey + vh * 0.05), (ex, ey - vh * 0.13), (ex + vw * 0.10, ey + vh * 0.05)], 8)
            c.line(pts, (90, 248, 224, 255), h * 0.020)
        pts_m = spline([(cx - vw * 0.16, vy0 + vh * 0.66), (cx, vy0 + vh * 0.84), (cx + vw * 0.16, vy0 + vh * 0.66)], 8)
        c.line(pts_m, (255, 224, 124, 255), h * 0.018)

    # Short neck
    c.rect(cx - h * 0.05, hy0 + hh - 2, cx + h * 0.05, hy0 + hh + h * 0.035, (148, 166, 184, 255))

    # Cute chubby rounded torso
    ty0 = hy0 + hh + h * 0.028
    tw, th = h * 0.34, h * 0.27
    # Arms behind/beside torso
    for sx in (-1, 1):
        ax0 = cx + sx * (tw * 0.50)
        ay0 = ty0 + th * 0.22
        if mood == 'spicy_cry':
            # Arms flailing up in panic!
            ax1 = ax0 + sx * h * 0.14; ay1 = ay0 - h * 0.09
        elif mood == 'smile_love':
            ax1 = ax0 + sx * h * 0.13; ay1 = ay0 + h * 0.02
        else:
            ax1 = ax0 + sx * h * 0.10; ay1 = ay0 + h * 0.11
        c.line([(ax0, ay0), (ax1, ay1)], shade + (255,), h * 0.055)
        c.ell(ax1, ay1, h * 0.036, h * 0.036, body + (255,), outline=shade + (255,), width=3)

    c.rrect(cx - tw / 2, ty0, cx + tw / 2, ty0 + th, h * 0.08, body + (255,), outline=shade + (255,), width=h * 0.012)
    # Chest screen/heart badge
    cy_ch = ty0 + th * 0.48
    c.rrect(cx - tw * 0.28, cy_ch - th * 0.24, cx + tw * 0.28, cy_ch + th * 0.24, h * 0.025, (28, 42, 58, 255))
    if mood == 'smile_love':
        # Glowing heart on chest!
        hr = h * 0.036
        c.ell(cx - hr * 0.52, cy_ch - hr * 0.16, hr * 0.62, hr * 0.62, (255, 96, 146, 255))
        c.ell(cx + hr * 0.52, cy_ch - hr * 0.16, hr * 0.62, hr * 0.62, (255, 96, 146, 255))
        c.poly([(cx - hr * 1.08, cy_ch + hr * 0.04), (cx + hr * 1.08, cy_ch + hr * 0.04), (cx, cy_ch + hr * 1.16)], (255, 96, 146, 255))
    else:
        c.ell(cx, cy_ch, h * 0.034, h * 0.034, accent + (255,))

    # Cute stubby legs + rounded boots
    ly0 = ty0 + th - 4
    for sx in (-1, 1):
        lx = cx + sx * tw * 0.24
        c.rrect(lx - h * 0.045, ly0, lx + h * 0.045, ly0 + h * 0.14, h * 0.028, shade + (255,))
        c.rrect(lx - h * 0.062, ly0 + h * 0.11, lx + h * 0.062, ly0 + h * 0.18, h * 0.032, accent + (255,))

    im = c.out()
    if mood == 'spicy_cry':
        im.alpha_composite(glow(im.width, im.height, int(cx), int(hy0 + hh * 0.5), int(h * 0.26), (255, 76, 56), a=0.35, p=2.0))
    elif mood == 'smile_love':
        im.alpha_composite(glow(im.width, im.height, int(cx), int(cy_ch), int(h * 0.22), (255, 130, 170), a=0.38, p=2.0))
    return with_shadow(im, blur=20, off=(0, 16), alpha=0.30, pad=40)


def make_fuchka_cart(w=400, h=420):
    """Vibrant authentic Dhaka street fuchka van/cart (ফুচকা) with glass box, fuchka pile & tamarind jar."""
    c = C(w, h, 2)
    # Canopy awning on top
    c.line([(46, 86), (46, 210)], (110, 74, 44, 255), 8)
    c.line([(w - 46, 86), (w - 46, 210)], (110, 74, 44, 255), 8)
    for k in range(6):
        sw = (w - 40) / 6; x0 = 20 + k * sw
        col = (232, 62, 68, 255) if k % 2 == 0 else (255, 226, 88, 255)
        c.poly([(x0 + (10 if k == 0 else 0), 48), (x0 + sw - (10 if k == 5 else 0), 48), (x0 + sw, 92), (x0, 92)], col)
    # Glass showcase box filled with crispy golden fuchka balls!
    c.rrect(58, 122, 232, 212, 8, (230, 246, 252, 210), outline=(92, 132, 148, 255), width=4)
    rnd = random.Random(7)
    for row in range(3):
        for col_i in range(5 - row):
            fx = 86 + col_i * 30 + row * 15
            fy = 192 - row * 22
            c.ell(fx, fy, 17, 15, (216, 146, 52, 255), outline=(168, 102, 28, 255), width=2)
            c.ell(fx - 4, fy - 4, 5, 4, (248, 204, 118, 255))
    # Clay jar of tangy tamarind water (টক) + green chili bowl on right counter
    c.ell(296, 186, 32, 28, (164, 82, 46, 255), outline=(112, 52, 26, 255), width=3)
    c.ell(296, 162, 24, 9, (112, 54, 26, 255))
    # Bright painted wooden cart body
    c.rrect(30, 208, w - 30, 328, 12, (16, 146, 98, 255), outline=(8, 96, 64, 255), width=4)
    c.rect(34, 208, w - 34, 224, (248, 200, 62, 255))
    # Cart wheels
    for wx in (110, w - 110):
        c.ell(wx, 344, 46, 46, (58, 66, 78, 255))
        c.ell(wx, 344, 32, 32, (244, 198, 72, 255))
        c.ell(wx, 344, 12, 12, (58, 66, 78, 255))
    # Bangla signboard ("ফুচকা")
    c.rrect(w / 2 - 96, 4, w / 2 + 96, 54, 14, (228, 46, 62, 255), outline=GOLD, width=3)
    im = c.out()
    ts = text_sprite('ফুচকা', 34, (255, 255, 255), shadow=(0, 0, 0, 100))
    im.alpha_composite(ts, (int(w / 2 - ts.width / 2), int(4 + (50 - ts.height) / 2)))
    return with_shadow(im, blur=16, off=(0, 14), alpha=0.28, pad=26)


def make_fuchka_plate(w=150, spicy=True):
    """Plate holding crispy golden stuffed fuchkas (with red chili accent if spicy)."""
    h = int(w * 0.68); c = C(w, h, 2); cx = w / 2
    # White/green street plate
    c.ell(cx, h * 0.72, w * 0.44, h * 0.22, (238, 246, 244, 255), outline=(14, 132, 94, 255), width=4)
    # 5 crispy golden fuchkas stuffed with chickpeas & coriander
    for fx, fy in ((cx - 32, h * 0.62), (cx, h * 0.65), (cx + 32, h * 0.62), (cx - 16, h * 0.44), (cx + 16, h * 0.44)):
        c.ell(fx, fy, 20, 18, (218, 148, 52, 255), outline=(164, 98, 26, 255), width=2)
        c.ell(fx, fy - 5, 11, 7, (244, 212, 102, 255))
        if spicy:
            c.ell(fx + 3, fy - 7, 4, 4, (236, 42, 46, 255))  # red chili flake!
        else:
            c.ell(fx + 2, fy - 7, 4, 4, (36, 168, 84, 255))  # fresh coriander!
    return with_shadow(c.out(), blur=10, off=(0, 6), alpha=0.25, pad=14)


def make_tear_drop(size=44):
    """Bright comic blue tear drop sprite."""
    s = int(size); c = C(s, s, 2); cx = s / 2
    c.poly([(cx, 4), (cx + s * 0.34, s * 0.62), (cx - s * 0.34, s * 0.62)], (72, 198, 255, 255))
    c.ell(cx, s * 0.64, s * 0.34, s * 0.30, (72, 198, 255, 255))
    c.ell(cx - s * 0.10, s * 0.56, s * 0.08, s * 0.10, (255, 255, 255, 230))
    return c.out()


def make_heart(size=78, col=(255, 92, 138)):
    """Soft glowing floating heart sprite."""
    s = int(size); c = C(s, s, 2); cx, cy = s / 2, s * 0.46; r = s * 0.24
    c.ell(cx - r * 0.72, cy - r * 0.15, r, r, col + (255,))
    c.ell(cx + r * 0.72, cy - r * 0.15, r, r, col + (255,))
    c.poly([(cx - r * 1.66, cy + r * 0.12), (cx + r * 1.66, cy + r * 0.12), (cx, cy + r * 1.85)], col + (255,))
    c.ell(cx - r * 0.90, cy - r * 0.35, r * 0.28, r * 0.22, (255, 224, 236, 220))
    return c.out()


def make_small_boy(h=340):
    """Cute friendly small Bangladeshi boy reaching out kindly to share fuchka."""
    p = art.make_person(h, kind='shirt', skin=art.SKINS[1], hair=(28, 24, 22),
                        top=(248, 168, 42), bottom=(44, 86, 152), arm='L')
    return p['img']


# =====================================================================
# Scene 1 (0:00–0:09.6) — Cute robot eats spicy fuchka on Dhaka street, cries, people laugh
# =====================================================================
class S1_SpicyFuchkaDhaka(Scene):
    text = 'ঢাকার ঝাল ফুচকা!'
    plate_grad = ((236, 56, 68), (182, 26, 44))

    def __init__(self):
        super().__init__()
        # Vibrant bright Dhaka daytime street backdrop
        bg = vgrad(W, H, [(0, (118, 194, 246, 255)), (0.34, (194, 228, 248, 255)),
                          (0.56, (254, 244, 218, 255)), (1, (226, 220, 206, 255))])
        bg.alpha_composite(art.cloud_layer(seed=17).crop((MX, MY, MX + W, MY + H)))
        # Dhaka city skyline + trees in midground
        skyline = art.make_skyline(W, 380, seed=9, col=(164, 194, 214), win=(226, 240, 248))
        blit(bg, skyline, 0, 1170 - 380)
        pm = art.make_palm(420, seed=3, col=(34, 114, 74))
        blit(bg, pm, -110, 1185 - 420)
        blit(bg, pm.transpose(TR.FLIP_LEFT_RIGHT), W - pm.width + 110, 1185 - 420)
        # Dhaka sidewalk + warm sunlit road
        blit(bg, vgrad(W, 740, [(0, (214, 206, 192, 255)), (0.28, (186, 184, 178, 255)), (1, (166, 166, 164, 255))]), 0, 1180)
        c = C(W, 200, 2)
        c.rect(0, 0, W, 16, (236, 232, 222, 255))
        for rx in range(40, W, 170):
            c.rrect(rx, 112, rx + 96, 128, 6, (252, 244, 214, 210))
        bg.alpha_composite(c.out(), (0, 1370))
        # Parked colourful Dhaka rickshaw on left street background
        rick = art.make_rickshaw(hood=(232, 54, 68), body=(250, 204, 58))
        rick = rick.resize((int(rick.width * 1.15), int(rick.height * 1.15)), RES.LANCZOS)
        blit(bg, rick, 30, 1245 - rick.height)
        self.bg = bg.convert('RGB')

        # Fuchka street cart on right midground
        self.cart = make_fuchka_cart(380, 400)
        self.bot_eat = make_cute_robot(430, mood='eating')
        self.bot_cry = make_cute_robot(430, mood='spicy_cry')
        self.plate_spicy = make_fuchka_plate(150, spicy=True)
        self.tear = make_tear_drop(42)
        self.steam = soft_dot(38, (255, 255, 255), 0.78)
        self.burst = CM.make_comic_burst(450, points=14, color=(255, 218, 56), label='উফ! কী ঝাল!', label_color=(218, 28, 42))

        # 4 Dhaka street bystanders watching & laughing!
        b_specs = [
            (130, dict(kind='shirt', skin=art.SKINS[1], top=(52, 122, 222), bottom=(44, 52, 70), arm='R')),
            (255, dict(kind='sari', skin=art.SKINS[0], top=(216, 66, 98), bottom=(26, 142, 108), hs='bun', accent=(250, 210, 90))),
            (835, dict(kind='panjabi', skin=art.SKINS[2], top=(238, 232, 212), bottom=(234, 232, 224), arm='L')),
            (955, dict(kind='kameez', skin=art.SKINS[0], top=(244, 152, 46), bottom=(242, 234, 216), hs='long', accent=(224, 62, 78))),
        ]
        self.crowd = [(art.make_person(355, **sp)['img'], x, 1475, i) for i, (x, sp) in enumerate(b_specs)]
        self.bub1 = CM.make_speech_bubble('হা হা হা!', max_w=320, tail='left', font_size=46)
        self.bub2 = CM.make_speech_bubble('রোবটেরও ঝাল লাগে!', max_w=420, tail='right', font_size=38)

    def render(self, tl):
        tn = self.tn(tl)
        fr = self.bg.convert('RGBA')

        # Fuchka cart on right street corner
        qc = ease_out((tl + 0.15) / 0.7)
        blit(fr, fade(self.cart, clamp(qc)), 830 - self.cart.width // 2, 1265 - self.cart.height + 24)

        # Laughing Dhaka street crowd
        laughing = tl >= 2.6
        for img, x, yb, idx in self.crowd:
            a = ease_out((tl - 0.15 - idx * 0.15) / 0.6)
            if a > 0.02:
                # Energetic laughing bounce once robot cries from spice!
                bounce = abs(math.sin(tl * 9.5 + idx * 1.4)) * (-16 if laughing else -3)
                blit(fr, fade(img, clamp(a * 1.4)), x - img.width // 2, yb - img.height + bounce)

        # Cute robot in foreground center (0-2.35s eating -> 2.35s+ SPICY CRY!)
        qr = ease_back((tl + 0.1) / 0.65, 1.3)
        rx, ry = 535, 1510
        if tl < 2.35:
            bot = rs(self.bot_eat, qr)
            bob = 6 * math.sin(tl * 3.5)
            blit(fr, fade(bot, clamp(qr * 1.4)), rx - bot.width // 2, ry - bot.height + bob, sub=True)
            # Holding fuchka plate up toward visor
            py = ry - bot.height * 0.44 - ease_io((tl - 0.9) / 1.1) * 42
            blit(fr, self.plate_spicy, rx - self.plate_spicy.width // 2, py, sub=True)
        else:
            # Squash & stretch panic bounce + fiery red robot + steam + spraying cartoon tears!
            dt = tl - 2.35
            sx = 1.0 + 0.06 * math.sin(dt * 18)
            bot = CM.squash_stretch(self.bot_cry, sx, 1.0 / sx)
            hop = abs(math.sin(dt * 10)) * -18
            blit(fr, bot, rx - bot.width // 2, ry - bot.height + hop, sub=True)
            blit(fr, self.plate_spicy, rx - self.plate_spicy.width // 2 + 12 * math.sin(dt * 14), ry - bot.height * 0.36 + hop, sub=True)

            # White steam clouds puffing out from robot's ears & antenna!
            for k in range(4):
                s = (dt * 0.95 + k * 0.25) % 1.0
                for sx_dir in (-1, 1):
                    st = rs(self.steam, 0.55 + 0.9 * s)
                    px = rx + sx_dir * (115 + 95 * s) - st.width // 2
                    py = ry - 325 - 85 * s - st.height // 2
                    blit(fr, fade(st, math.sin(math.pi * s) * 0.85), px, py)

            # Comical blue tears arcing out left & right!
            for k in range(3):
                s = (dt * 1.15 + k * 0.33) % 1.0
                for sx_dir in (-1, 1):
                    tx = rx + sx_dir * (52 + 135 * s)
                    ty = ry - 315 - 45 * math.sin(math.pi * s) + 125 * s * s
                    td = self.tear.rotate(-sx_dir * 35 * s, resample=RES.BICUBIC)
                    blit(fr, fade(td, (1 - s * 0.5)), tx - td.width // 2, ty - td.height // 2)

            # Comic "উফ! কী ঝাল!" starburst popping cleanly above the robot
            qb = ease_back((tl - 2.45) / 0.5, 1.65)
            if qb > 0.02:
                bs = rs(self.burst, qb * (1.0 + 0.03 * math.sin(dt * 10)))
                blit(fr, fade(bs, clamp(qb * 1.4)), 540 - bs.width // 2, 705 - bs.height // 2, sub=True)

        # Laughing speech bubbles from bystanders (keeping cart "ফুচকা" sign uncovered)
        qb1 = ease_back((tl - 4.0) / 0.5, 1.5)
        if qb1 > 0.02:
            b1 = rs(self.bub1, qb1)
            blit(fr, fade(b1, clamp(qb1 * 1.4)), 225 - b1.width // 2, 990 - b1.height // 2, sub=True)
        qb2 = ease_back((tl - 5.2) / 0.5, 1.5)
        if qb2 > 0.02:
            b2 = rs(self.bub2, qb2)
            blit(fr, fade(b2, clamp(qb2 * 1.4)), 835 - b2.width // 2, 1020 - b2.height // 2, sub=True)

        out = zoom_img(fr.convert('RGB'), lerp(1.0, 1.06, tn), 540, 1080)
        out = CM.punch_shake(out, tl, start=2.35, dur=0.50, amp=22)
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 2 (0:10–0:19.6) — Small boy shares fuchka, robot smiles, warm sunset light
# =====================================================================
class S2_WarmSunsetFriendship(Scene):
    text = 'একটু ভালোবাসা, অনেক হাসি'
    plate_grad = ((234, 112, 46), (186, 62, 48))

    def __init__(self):
        super().__init__()
        # Dreamy warm golden Dhaka sunset sky (amber, peach, rose, glowing horizon sun)
        bg = vgrad(W, H, [(0, (112, 96, 152, 255)), (0.24, (226, 134, 114, 255)),
                          (0.50, (254, 198, 120, 255)), (0.68, (255, 228, 166, 255)), (1, (226, 196, 162, 255))])
        # Big glowing setting sun on the horizon
        add_glow(bg, 540, 1080, 680, (255, 220, 128), 0.92, 1.4)
        sc = C(W, H, 2)
        sc.ell(540, 1090, 210, 210, (255, 232, 154, 235))
        sc.ell(540, 1090, 175, 175, (255, 246, 196, 240))
        bg.alpha_composite(sc.out())
        # Warm dusk Dhaka skyline silhouette + sunset palms
        skyline = art.make_skyline(W, 340, seed=9, col=(144, 96, 104), win=(255, 222, 146))
        blit(bg, fade(skyline, 0.72), 0, 1215 - 340)
        pm = art.make_palm(430, seed=4, col=(92, 68, 72))
        blit(bg, fade(pm, 0.85), -110, 1235 - 430)
        blit(bg, fade(pm.transpose(TR.FLIP_LEFT_RIGHT), 0.85), W - pm.width + 110, 1235 - 430)
        # Warm sunset-lit street pavement
        blit(bg, vgrad(W, 710, [(0, (198, 156, 126, 255)), (0.35, (186, 148, 124, 255)), (1, (156, 124, 106, 255))]), 0, 1210)
        # Soft golden contact shadow under robot & boy
        add_glow(bg, 540, 1495, 420, (70, 38, 28), 0.32, 1.4, ry=28)
        self.bg = bg.convert('RGB')

        self.rays = rays_sprite(1360, 20, 52, col=(255, 228, 146))
        self.bot_sad = make_cute_robot(440, mood='sad')
        self.bot_smile = make_cute_robot(440, mood='smile_love')
        self.boy = make_small_boy(345)
        self.plate_sweet = make_fuchka_plate(145, spicy=False)
        self.boy_bub = CM.make_speech_bubble('এই নাও, মিষ্টি ফুচকা!', max_w=460, tail='right', font_size=40)
        self.close_badge = CM.make_meme_badge('বন্ধুত্বের কোনো সীমা নেই', bg=(226, 68, 92), font_size=42)

        self.hearts = [make_heart(sz, col) for sz, col in ((64, (255, 96, 138)), (50, (255, 198, 78)), (44, (255, 124, 162)))]
        self.glint = [art9.make_glint(r, (255, 232, 148)) for r in (9, 13, 17)]
        rnd = random.Random(20)
        self.h_sp = [(rnd.uniform(-140, 140), rnd.uniform(0, 1), rnd.randint(0, 2)) for _ in range(9)]

    def render(self, tl):
        tn = self.tn(tl)
        fr = self.bg.convert('RGBA')
        # Warm rotating golden sunset rays
        ga = clamp((tl + 0.2) / 0.8)
        blit(fr, fade(self.rays, ga * (0.82 + 0.18 * math.sin(tl * 1.4))), 540 - 680, 1060 - 680)

        # Cute robot on left-center: sniffling sad until 3.0s, then beaming warm smile!
        rx, yb = 370, 1505
        smiling = tl >= 3.0
        if not smiling:
            bob = 4 * math.sin(tl * 2.2)
            blit(fr, fade(self.bot_sad, clamp((tl + 0.2) / 0.5)), rx - self.bot_sad.width // 2, yb - self.bot_sad.height + bob)
        else:
            dt = tl - 3.0
            pop = 1.0 + 0.08 * math.exp(-dt * 4.5) * math.sin(dt * 12)
            bot = rs(self.bot_smile, pop)
            bob = 8 * math.sin(dt * 3.0)
            blit(fr, bot, rx - bot.width // 2, yb - bot.height + bob, sub=True)

        # Cute small boy walks kindly from right toward the robot holding a fresh plate of sweet fuchka!
        qw = ease_out((tl - 0.3) / 1.9)
        bx = int(lerp(940, 710, qw))
        walk_bob = abs(math.sin(tl * 6.5)) * (-10 if qw < 0.98 else -2)
        blit(fr, fade(self.boy, clamp((tl - 0.1) / 0.5)), bx - self.boy.width // 2, yb - self.boy.height + walk_bob)

        # Shared fuchka plate held between the boy and the smiling robot
        if qw > 0.1:
            px = int(lerp(bx - 65, 550, ease_io((tl - 1.9) / 1.0)))
            py = int(yb - 205 + 5 * math.sin(tl * 2.2))
            blit(fr, fade(self.plate_sweet, clamp(qw * 1.4)), px - self.plate_sweet.width // 2, py - self.plate_sweet.height // 2, sub=True)

        # Boy's warm speech bubble ("এই নাও, মিষ্টি ফুচকা!")
        qb = ease_back((tl - 2.3) / 0.55, 1.4)
        if qb > 0.02:
            sp = rs(self.boy_bub, qb)
            blit(fr, fade(sp, clamp(qb * 1.4)), 720 - sp.width // 2, 980 - sp.height // 2, sub=True)

        # Golden sunset warmth ring burst the moment robot smiles!
        tt = tl - 3.05
        if 0 <= tt < 1.35:
            rsp = art.ring_sprite(lerp(40, 520, ease_out(tt / 1.35)), (255, 224, 134), (1 - tt / 1.35) * 0.85, 8)
            blit(fr, rsp, 540 - rsp.width // 2, 1140 - rsp.height // 2)

        # Floating warm hearts & golden sunset sparkles rising between them!
        if tl > 3.0:
            ha = clamp((tl - 3.0) / 0.6)
            for dx0, ph, hi in self.h_sp:
                s = ((tl - 3.0) * 0.34 + ph) % 1.0
                hx = 540 + dx0 + 28 * math.sin(s * 6 + ph * 10)
                hy = 1220 - 440 * s
                ht = rs(self.hearts[hi], 0.75 + 0.35 * math.sin(math.pi * s))
                blit(fr, fade(ht, math.sin(math.pi * s) * ha * 0.92), hx - ht.width // 2, hy - ht.height // 2, sub=True)

        # Heartfelt closing badge above them
        qc = ease_back((tl - 4.1) / 0.65, 1.4)
        if qc > 0.02:
            cb = rs(self.close_badge, qc)
            blit(fr, fade(cb, clamp(qc * 1.4)), 540 - cb.width // 2, 705 - cb.height // 2 + 5 * math.sin(tl * 1.7), sub=True)

        out = zoom_img(fr.convert('RGB'), lerp(1.0, 1.05, tn), 540, 1120)
        self.plate_draw(out, tl)
        return out


SCENES = [S1_SpicyFuchkaDhaka, S2_WarmSunsetFriendship]
