"""Custom Domain Mail Server on VPS — 90-Second Dark-Mode DevOps Tech Tutorial (9:16 Vertical).
9 scenes strictly synced to input.srt & part1.mp3–part9.mp3 (0-9.6s .. 80-89.6s, 0.4s slide gaps).
Palette: Deep Navy #0B132B, Slate Card #1C2541, Electric Cyan #00D4FF, Emerald #10B981,
Alert Coral #F43F5E, Warm Gold #F59E0B, Ivory #F8FAFC.
Bottom 22% (y > 1495) kept completely clear for Bangla captions / Reels & Shorts UI.
"""
import math
import os
from pathlib import Path
from PIL import Image, ImageDraw
from vc_core import *
from vc_scene import *
import vc_tutorial as TU
import vc_edu as ED

# Exact Palette from prompt.md & script.md
NAVY       = (11, 19, 43)     # #0B132B
NAVY_MID   = (17, 29, 60)     # #111D3C
NAVY_DEEP  = (7, 12, 28)      # #070C1C
SLATE      = (28, 37, 65)     # #1C2541
SLATE_HI   = (39, 52, 88)     # #273458
SLATE_LINE = (58, 76, 120)    # #3A4C78
CYAN       = (0, 212, 255)    # #00D4FF
CYAN_DARK  = (8, 145, 178)    # #0891B2
EMERALD    = (16, 185, 129)   # #10B981
EMERALD_DK = (5, 122, 85)     # #057A55
CORAL      = (244, 63, 94)    # #F43F5E
CORAL_DK   = (190, 18, 60)    # #BE123C
GOLD       = (245, 158, 11)   # #F59E0B
GOLD_DK    = (180, 83, 9)     # #B45309
IVORY      = (248, 250, 252)  # #F8FAFC
MUTED      = (148, 163, 184)  # #94A3B8
BLUE       = (59, 130, 246)   # #3B82F6

POPPINS_PATH = str(Path(__file__).resolve().parent.parent.parent / 'assets' / 'fonts' / 'Poppins-Bold.ttf')
if not os.path.exists(POPPINS_PATH):
    POPPINS_PATH = FONT_PATH


# =====================================================================
# Shared Dark-Mode DevOps Typography & UI Sprite Builders (cached in __init__)
# =====================================================================
def en_sprite(text, size, color=IVORY, max_w=None, align='left', shadow=False):
    """Crisp Poppins Bold sprite for English tech labels, ports, and CLI commands."""
    ss = 2
    f = get_font(size * ss, path=POPPINS_PATH)
    lines = wrap_text(text, size * ss, (max_w or 10 ** 6) * ss, f)
    pad = int(size * 0.28 * ss)
    bbs = [f.getbbox(l or ' ', anchor='ls') for l in lines]
    wmax = max(f.getlength(l) for l in lines)
    asc = max(-b[1] for b in bbs); desc = max(b[3] for b in bbs)
    lh = size * ss * 1.24
    cw = int(wmax + 2 * pad); ch = int(asc + desc + lh * (len(lines) - 1) + 2 * pad)
    cv = Image.new('RGBA', (cw, ch), (0, 0, 0, 0))
    d = ImageDraw.Draw(cv)
    for i, l in enumerate(lines):
        lw_ = f.getlength(l)
        x = pad + (wmax - lw_) / 2 if align == 'center' else (pad if align == 'left' else pad + wmax - lw_)
        y = pad + asc + i * lh
        if shadow:
            d.text((x, y + 4), l, font=f, fill=(0, 0, 0, 120), anchor='ls')
        d.text((x, y), l, font=f, fill=tuple(color) + (255,), anchor='ls')
    return cv.resize((max(2, cw // ss), max(2, ch // ss)), RES.LANCZOS)


def make_dark_bg(accent_top=CYAN, accent_mid=EMERALD):
    """Cached sleek dark-navy DevOps canvas with subtle tech dot/grid pattern & ambient glow."""
    bg = vgrad(W, H, [(0.0, NAVY_DEEP), (0.35, NAVY), (0.75, NAVY_MID), (1.0, NAVY_DEEP)]).convert('RGBA')
    # Subtle tech grid lines (upper 78% only so bottom 22% stays whisper-clean)
    ov = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    step = 60
    for x in range(0, W, step):
        d.line([(x, 0), (x, int(H * 0.80))], fill=(56, 82, 130, 26), width=1)
    for y in range(0, int(H * 0.80), step):
        d.line([(0, y), (W, y)], fill=(56, 82, 130, 26), width=1)
    # Soft corner accent dots on grid intersections
    for x in range(60, W, 180):
        for y in range(120, int(H * 0.78), 180):
            d.ellipse([x - 2, y - 2, x + 2, y + 2], fill=accent_top + (58,))
    bg.alpha_composite(ov)
    # Ambient soft atmospheric glows
    add_glow(bg, int(W * 0.18), int(H * 0.22), 420, accent_top, a=0.14, p=2.2)
    add_glow(bg, int(W * 0.84), int(H * 0.56), 460, accent_mid, a=0.12, p=2.2)
    return bg.convert('RGB')


def make_step_header(step_label, frac, accent=CYAN):
    """Top step badge + horizontal progress bar cleanly above headline plate."""
    c = C(W, 130, 2)
    # Track bar across top
    bx0, bx1, by = 80, W - 80, 62
    c.rrect(bx0, by, bx1, by + 12, 6, (30, 44, 78, 255))
    fw = max(14, int((bx1 - bx0) * clamp(frac)))
    c.rrect(bx0, by, bx0 + fw, by + 12, 6, accent + (255,))
    # Glowing indicator dot at tip of progress bar
    c.ell(bx0 + fw, by + 6, 9, 9, IVORY + (255,), outline=accent + (255,), width=3)
    # Pill badge centered below bar
    pw, ph = 390, 46
    px0 = W / 2 - pw / 2; py0 = 86
    c.rrect(px0, py0, px0 + pw, py0 + ph, 23, SLATE + (245,), outline=accent + (180,), width=2)
    im = c.out()
    lbl = en_sprite(step_label, 23, accent, max_w=pw - 24, align='center')
    blit(im, lbl, W / 2 - lbl.width / 2, py0 + (ph - lbl.height) / 2)
    return im


def make_check_icon(size=54, ok=True, bg_col=None):
    """Crisp vector checkmark or cross circle icon (zero font-glyph dependency!)."""
    s = int(size); c = C(s, s, 2); cx = cy = s / 2; r = s * 0.44
    col = bg_col or (EMERALD if ok else CORAL)
    c.ell(cx, cy, r, r, col + (255,))
    if ok:
        c.line([(cx - r * 0.42, cy + r * 0.04), (cx - r * 0.10, cy + r * 0.34), (cx + r * 0.44, cy - r * 0.32)],
               (255, 255, 255, 255), max(3.5, s * 0.10))
    else:
        c.line([(cx - r * 0.34, cy - r * 0.34), (cx + r * 0.34, cy + r * 0.34)], (255, 255, 255, 255), max(3.5, s * 0.10))
        c.line([(cx + r * 0.34, cy - r * 0.34), (cx - r * 0.34, cy + r * 0.34)], (255, 255, 255, 255), max(3.5, s * 0.10))
    return c.out()


def make_pill(text, w=None, h=64, bg=SLATE, border=CYAN, fg=IVORY, font_size=28, is_bn=False, icon=None):
    """Sleek glassmorphic DevOps badge / tag pill."""
    ts = text_sprite(text, font_size, fg, max_w=(w or 920) - 48, shadow=False) if is_bn else en_sprite(text, font_size, fg, max_w=(w or 920) - 48)
    iw = (icon.width + 14) if icon else 0
    pw = int(w or max(140, ts.width + iw + 54))
    ph = int(max(h, ts.height + 24))
    c = C(pw, ph, 2)
    c.rrect(2, 2, pw - 2, ph - 2, ph // 2, bg + (245,), outline=border + (235,), width=3)
    im = c.out()
    tx = (pw - ts.width + iw) / 2
    if icon:
        ix = tx - iw
        blit(im, icon, ix, (ph - icon.height) / 2)
    blit(im, ts, tx, (ph - ts.height) / 2)
    return with_shadow(im, blur=14, off=(0, 8), alpha=0.32, pad=22, color=(0, 6, 18))


def make_envelope(w=210, h=140, label='info@', accent=CYAN):
    """Glowing custom email envelope sprite with clean English address pill."""
    c = C(w, h, 2)
    c.rrect(6, 6, w - 6, h - 6, 18, SLATE_HI + (255,), outline=accent + (255,), width=4)
    # Envelope flap V
    c.line([(12, 16), (w / 2, h * 0.56), (w - 12, 16)], accent + (220,), 4)
    c.line([(14, h - 14), (w * 0.38, h * 0.48)], SLATE_LINE + (160,), 2.5)
    c.line([(w - 14, h - 14), (w * 0.62, h * 0.48)], SLATE_LINE + (160,), 2.5)
    # Bottom label strip
    c.rrect(16, h - 50, w - 16, h - 12, 10, NAVY + (245,), outline=accent + (180,), width=2)
    im = c.out()
    ls = en_sprite(label, 24, IVORY, max_w=w - 42, align='center')
    blit(im, ls, (w - ls.width) / 2, h - 50 + (38 - ls.height) / 2)
    return with_shadow(im, blur=18, off=(0, 12), alpha=0.42, pad=30, color=(0, 14, 30))


def make_vps_tower(w=360, h=430, title='MAIL VPS', accent=CYAN, sub='100% Own Server'):
    """Sleek 3-bay dark-mode VPS server tower rack with glowing status LEDs."""
    c = C(w, h, 2)
    c.rrect(10, 10, w - 10, h - 10, 26, SLATE + (255,), outline=accent + (235,), width=4)
    # 3 server rack blades (with clean headroom for header sub-label!)
    top_y = 58 if sub else 34
    blade_h = int((h - top_y - 114) / 3) - 14
    for k in range(3):
        y0 = top_y + k * (blade_h + 16)
        c.rrect(30, y0, w - 30, y0 + blade_h, 14, NAVY + (255,), outline=SLATE_LINE + (230,), width=2.5)
        for v in range(5):
            vx = 52 + v * 28
            c.rrect(vx, y0 + int(blade_h * 0.28), vx + 14, y0 + int(blade_h * 0.72), 4, (36, 52, 86, 255))
        c.ell(w - 92, y0 + blade_h / 2, 9.5, 9.5, EMERALD + (255,))
        c.ell(w - 60, y0 + blade_h / 2, 9.5, 9.5, accent + (255,))
    # Footer banner
    c.rrect(30, h - 82, w - 30, h - 24, 14, accent + (40,), outline=accent + (200,), width=2)
    im = c.out()
    t1 = en_sprite(title, 28, IVORY, max_w=w - 72, align='center')
    blit(im, t1, (w - t1.width) / 2, h - 82 + (58 - t1.height) / 2)
    if sub:
        t2 = en_sprite(sub, 18, MUTED, max_w=w - 50, align='center')
        blit(im, t2, (w - t2.width) / 2, 22)
    add_glow(im, w // 2, h // 2, int(w * 0.52), accent, a=0.14, p=2.0)
    return with_shadow(im, blur=28, off=(0, 18), alpha=0.48, pad=44, color=(0, 10, 24))


def make_shield(size=230, color=EMERALD, label='UFW'):
    """Glowing hexagonal/crest DevOps firewall shield."""
    s = int(size); c = C(s, s, 2); cx = s / 2
    pts = [(cx, 12), (s - 22, s * 0.24), (s - 28, s * 0.58), (cx, s - 12), (28, s * 0.58), (22, s * 0.24)]
    c.poly(pts, SLATE + (255,))
    c.line(pts + [pts[0]], color + (255,), 6)
    inner = [(cx, 28), (s - 38, s * 0.28), (s - 42, s * 0.55), (cx, s - 28), (42, s * 0.55), (38, s * 0.28)]
    c.poly(inner, color + (45,))
    im = c.out()
    ls = en_sprite(label, int(s * 0.20), IVORY, max_w=s - 40, align='center')
    blit(im, ls, (s - ls.width) / 2, s * 0.42 - ls.height / 2)
    add_glow(im, s // 2, s // 2, int(s * 0.48), color, a=0.22, p=2.0)
    return with_shadow(im, blur=22, off=(0, 12), alpha=0.45, pad=36, color=(0, 18, 16))


def make_padlock(size=140, color=GOLD):
    """Golden Let's Encrypt SSL padlock sprite."""
    s = int(size); c = C(s, s, 2); cx = s / 2
    # Shackle arc
    c.ell(cx, s * 0.36, s * 0.22, s * 0.24, (0, 0, 0, 0), outline=color + (255,), width=max(8, s * 0.085))
    # Lock body
    c.rrect(cx - s * 0.32, s * 0.40, cx + s * 0.32, s * 0.88, 16, color + (255,), outline=(255, 240, 190, 255), width=3)
    # Keyhole
    c.ell(cx, s * 0.60, s * 0.075, s * 0.075, NAVY + (255,))
    c.rrect(cx - s * 0.035, s * 0.62, cx + s * 0.035, s * 0.76, 4, NAVY + (255,))
    im = c.out()
    add_glow(im, s // 2, int(s * 0.62), int(s * 0.48), color, a=0.26, p=2.0)
    return with_shadow(im, blur=16, off=(0, 10), alpha=0.40, pad=26, color=(20, 12, 0))


class TechScene(Scene):
    """Base dark-mode DevOps tutorial scene with top progress header + verbatim Bengali headline plate."""
    step_label = 'STEP'
    step_frac = 0.1
    accent = CYAN
    plate_cy = 258
    plate_delay = 0.15

    def __init__(self):
        super().__init__()
        self.bg = make_dark_bg(self.accent, EMERALD if self.accent != EMERALD else CYAN)
        self.header = make_step_header(self.step_label, self.step_frac, accent=self.accent)
        self.dot_sp = soft_dot(7, self.accent, 0.55)

    def start_frame(self, tl):
        fr = self.bg.copy().convert('RGBA')
        # Subtle drifting ambient tech particles (upper 75%)
        for i in range(6):
            px = (140 + i * 165 + math.sin(tl * 0.8 + i * 1.4) * 28) % (W - 60) + 30
            py = 360 + ((i * 190) % 980) + math.cos(tl * 0.7 + i) * 22
            blit(fr, self.dot_sp, px, py)
        return fr

    def finish_frame(self, fr, tl):
        blit(fr, self.header, 0, 22)
        self.plate_draw(fr, tl)
        return fr.convert('RGB')


# =====================================================================
# SCENE 1 (0.0 – 9.6s): Hook — "VPS-এ ফ্রি কাস্টম ইমেইল!"
# =====================================================================
class Scene01_Hook(TechScene):
    text = 'VPS-এ ফ্রি কাস্টম ইমেইল!'
    plate_grad = ((0, 168, 214), (8, 114, 162))
    step_label = 'HOOK  •  01 / 09'
    step_frac = 1 / 9
    accent = CYAN

    def __init__(self):
        super().__init__()
        # Paid $6/user email card
        w, h = 680, 210
        c = C(w, h, 2)
        c.rrect(6, 6, w - 6, h - 6, 26, SLATE + (255,), outline=CORAL + (235,), width=4)
        c.rrect(24, 24, 210, 80, 18, CORAL + (55,), outline=CORAL + (220,), width=2)
        im = c.out()
        blit(im, en_sprite('PAID MAIL', 24, CORAL, align='center'), 46, 36)
        t_big = en_sprite('$6 / user / month', 46, IVORY, max_w=w - 60, align='center')
        blit(im, t_big, (w - t_big.width) / 2, 102)
        self.paid_card = with_shadow(im, blur=20, off=(0, 14), alpha=0.40, pad=30, color=(20, 4, 12))

        # Big bold coral X slash overlay
        xc = C(w, h, 2)
        xc.line([(46, 28), (w - 46, h - 28)], CORAL + (245,), 14)
        xc.line([(w - 46, 28), (46, h - 28)], CORAL + (245,), 14)
        self.slash_x = xc.out()

        # Glowing VPS tower + 3 custom email envelopes
        self.vps = make_vps_tower(360, 420, title='MY OWN VPS', accent=CYAN, sub='Custom Domain Mail')
        self.envs = [
            make_envelope(240, 148, 'info@domain', CYAN),
            make_envelope(266, 148, 'support@domain', EMERALD),
            make_envelope(244, 148, 'sales@domain', GOLD),
        ]
        self.chk = make_check_icon(44, ok=True, bg_col=EMERALD)
        self.cta_pill = make_pill('আনলিমিটেড প্রফেশনাল ইমেইল', w=740, h=76, bg=SLATE_HI, border=EMERALD, fg=IVORY, font_size=34, is_bn=True, icon=self.chk)

    def render(self, tl):
        fr = self.start_frame(tl)

        # Phase 1 (0.1–2.8s): Paid "$6/user/mo" card pops, gets slashed with coral X, slides away left!
        if tl < 3.4:
            p_in = ease_back((tl - 0.15) / 0.55, 1.3)
            p_out = ease_io((tl - 2.15) / 0.75)
            dx = -int(W * 1.15 * p_out)
            a = clamp(p_in) * (1.0 - p_out)
            if a > 0.02:
                blit(fr, fade(self.paid_card, a), W / 2 - self.paid_card.width / 2 + dx, 460, sub=True)
                p_x = ease_out((tl - 1.05) / 0.35)
                if p_x > 0.02:
                    sx = fade(rs(self.slash_x, lerp(1.25, 1.0, p_x)), p_x * (1.0 - p_out))
                    blit(fr, sx, W / 2 - sx.width / 2 + dx, 490, sub=True)

        # Phase 2 (2.2–9.6s): Glowing VPS Server Tower rises center-stage (cleanly below envelopes!)
        p_vps = ease_back((tl - 2.1) / 0.75, 1.25)
        if p_vps > 0.02:
            float_y = math.sin(tl * 2.2) * 8
            sp = fade(rs(self.vps, lerp(0.75, 1.0, clamp(p_vps))), clamp(p_vps))
            blit(fr, sp, W / 2 - sp.width / 2, 890 - sp.height / 2 + (1 - clamp(p_vps)) * 90 + float_y, sub=True)

        # Phase 3 (3.5–9.6s): 3 custom envelopes launch outward from VPS with glowing cyan trails!
        targets = [(195, 515), (540, 445), (885, 515)]
        for k, (tx, ty) in enumerate(targets):
            pe = ease_back((tl - 3.45 - k * 0.45) / 0.75, 1.35)
            if pe > 0.02:
                env = self.envs[k]
                cx = lerp(W / 2, tx, clamp(pe))
                cy = lerp(740, ty, clamp(pe)) + math.sin(tl * 2.6 + k * 1.7) * 9
                if pe > 0.35:
                    beam = C(W, 1000, 1)
                    beam.line([(W / 2, 690), (cx, cy + 52)], CYAN + (int(125 * clamp(pe)),), 4)
                    blit(fr, beam.out(), 0, 0)
                blit(fr, fade(env, clamp(pe)), cx - env.width / 2, cy - env.height / 2, sub=True)

        # Phase 4 (5.6–9.6s): Unlimited Free summary pill at bottom of hero zone (above bottom 22%!)
        p_cta = ease_back((tl - 5.5) / 0.65, 1.25)
        if p_cta > 0.02:
            blit(fr, fade(self.cta_pill, clamp(p_cta)), W / 2 - self.cta_pill.width / 2, 1295 + (1 - clamp(p_cta)) * 45, sub=True)

        return self.finish_frame(fr, tl)


# =====================================================================
# SCENE 2 (10.0 – 19.6s): Step 1 — "৩টা বাধ্যতামূলক Pre-Check"
# =====================================================================
class Scene02_PreCheck(TechScene):
    text = '৩টা বাধ্যতামূলক Pre-Check'
    plate_grad = ((16, 152, 112), (6, 102, 76))
    step_label = 'STEP 1 / 7  •  PRE-FLIGHT'
    step_frac = 2 / 9
    accent = EMERALD

    def __init__(self):
        super().__init__()
        # Dark terminal frame + progressive typing lines
        w, h = 920, 480
        c = C(w, h, 2)
        c.rrect(6, 6, w - 6, h - 6, 22, (13, 20, 38, 255), outline=SLATE_LINE + (255,), width=3)
        c.rrect(6, 6, w - 6, 62, 22, SLATE + (255,))
        c.rect(6, 44, w - 6, 62, SLATE + (255,))
        for k, col in enumerate((CORAL, GOLD, EMERALD)):
            c.ell(36 + k * 28, 34, 8, 8, col + (255,))
        im = c.out()
        t_hdr = en_sprite('root@mail-vps: ~  (pre-check.sh)', 22, MUTED, align='center')
        blit(im, t_hdr, (w - t_hdr.width) / 2, 20)
        self.term_base = with_shadow(im, blur=24, off=(0, 14), alpha=0.45, pad=34, color=(0, 6, 18))

        self.cmd_lines = [
            (en_sprite('$ nc -vz gmail-smtp-in.l.google.com 25', 24, CYAN),
             en_sprite('  -> Connection succeeded!  [OPEN]', 23, EMERALD)),
            (en_sprite('$ mxtoolbox --check-ip 103.x.x.x', 24, CYAN),
             en_sprite('  -> Listed on 0 / 60 blacklists  [CLEAN]', 23, EMERALD)),
            (en_sprite('$ free -h && swapon --show', 24, CYAN),
             en_sprite('  -> 4GB RAM + 4GB Swap active  [READY]', 23, EMERALD)),
        ]

        # 3 crisp glowing PASS check cards stacked below terminal
        chk = make_check_icon(48, ok=True, bg_col=EMERALD)
        specs = [
            ('Port 25: OPEN', 'Outbound SMTP আনব্লকড', CYAN),
            ('Blacklist: 0/60 Clean', 'IP রেপুটেশন একদম ফ্রেশ', EMERALD),
            ('4GB RAM + 4GB Swap', 'Mailcow স্মুথ রানের জন্য', GOLD),
        ]
        self.badges = []
        for title, sub, acc in specs:
            bw, bh = 880, 128
            bc = C(bw, bh, 2)
            bc.rrect(4, 4, bw - 4, bh - 4, 24, SLATE + (250,), outline=acc + (220,), width=3)
            bc.rrect(bw - 165, 36, bw - 26, bh - 36, 18, EMERALD + (45,), outline=EMERALD + (230,), width=2.5)
            bim = bc.out()
            blit(bim, chk, 28, (bh - chk.height) / 2)
            ts1 = en_sprite(title, 33, IVORY)
            ts2 = text_sprite(sub, 25, MUTED, shadow=False)
            blit(bim, ts1, 102, 22)
            blit(bim, ts2, 102, 68)
            ps = en_sprite('PASS', 26, EMERALD, align='center')
            blit(bim, ps, bw - 165 + (139 - ps.width) / 2, (bh - ps.height) / 2)
            self.badges.append(with_shadow(bim, blur=16, off=(0, 10), alpha=0.35, pad=22, color=(0, 8, 20)))

    def render(self, tl):
        fr = self.start_frame(tl)
        p_t = ease_back((tl - 0.1) / 0.55, 1.2)
        tx = W / 2 - self.term_base.width / 2
        ty = 355
        if p_t > 0.02:
            blit(fr, fade(self.term_base, clamp(p_t)), tx, ty + (1 - clamp(p_t)) * 40, sub=True)

        # Reveal terminal command + output synced to voiceover beats!
        timings = [1.1, 3.3, 5.5]
        for k, t0 in enumerate(timings):
            a_cmd = ease_out((tl - t0) / 0.35)
            a_out = ease_out((tl - (t0 + 0.55)) / 0.35)
            ly = ty + 114 + k * 124
            if a_cmd > 0.02:
                blit(fr, fade(self.cmd_lines[k][0], a_cmd), tx + 64, ly)
            if a_out > 0.02:
                blit(fr, fade(self.cmd_lines[k][1], a_out), tx + 64, ly + 46)

        # Staggered PASS badge cards below terminal (strictly above y = 1460!)
        for k, bsp in enumerate(self.badges):
            pb = ease_back((tl - (timings[k] + 0.7)) / 0.6, 1.25)
            if pb > 0.02:
                bx = W / 2 - bsp.width / 2 + (1 - clamp(pb)) * 120
                by = 900 + k * 165
                blit(fr, fade(bsp, clamp(pb)), bx, by, sub=True)

        return self.finish_frame(fr, tl)


# =====================================================================
# SCENE 3 (20.0 – 29.6s): Step 2 — "Port 80/443 ফ্রি + Firewall"
# =====================================================================
class Scene03_CleanPortsFirewall(TechScene):
    text = 'Port 80/443 ফ্রি + Firewall'
    plate_grad = ((14, 116, 144), (15, 76, 117))
    step_label = 'STEP 2 / 7  •  PORTS & UFW'
    step_frac = 3 / 9
    accent = CYAN

    def __init__(self):
        super().__init__()
        # Legacy PM2 & Host Nginx cards
        def svc_card(title, sub):
            w, h = 410, 175
            c = C(w, h, 2)
            c.rrect(4, 4, w - 4, h - 4, 24, SLATE + (255,), outline=CORAL + (210,), width=3.5)
            im = c.out()
            t1 = en_sprite(title, 36, IVORY, align='center')
            t2 = en_sprite(sub, 22, MUTED, align='center')
            blit(im, t1, (w - t1.width) / 2, 34)
            blit(im, t2, (w - t2.width) / 2, 96)
            return with_shadow(im, blur=16, off=(0, 10), alpha=0.35, pad=22, color=(12, 4, 8))

        self.pm2 = svc_card('Old PM2', 'Running on host')
        self.nginx = svc_card('Host Nginx', 'Blocking :80 / :443')
        self.stop_stamp = make_pill('STOPPED', w=210, h=52, bg=CORAL_DK, border=CORAL, fg=IVORY, font_size=24)

        chk = make_check_icon(44, ok=True, bg_col=CYAN_DARK)
        self.free_bar = make_pill('Port 80 & 443 : FREE', w=620, h=74, bg=SLATE_HI, border=CYAN, fg=CYAN, font_size=34, icon=chk)

        # Glowing UFW Firewall shield + 6 open mail ports
        self.shield = make_shield(210, color=EMERALD, label='UFW')
        self.ports = [
            ('25', 'SMTP'), ('465', 'SMTPS'), ('587', 'SUBMISSION'),
            ('993', 'IMAPS'), ('80', 'HTTP SSL'), ('443', 'HTTPS'),
        ]
        self.port_cards = []
        for pnum, plbl in self.ports:
            pw, ph = 278, 126
            c = C(pw, ph, 2)
            c.rrect(4, 4, pw - 4, ph - 4, 22, SLATE + (255,), outline=EMERALD + (235,), width=3)
            c.ell(pw - 32, 30, 9, 9, EMERALD + (255,))
            im = c.out()
            t1 = en_sprite(':' + pnum, 40, EMERALD, align='center')
            t2 = en_sprite(plbl, 20, MUTED, align='center')
            blit(im, t1, (pw - t1.width) / 2, 18)
            blit(im, t2, (pw - t2.width) / 2, 76)
            self.port_cards.append(with_shadow(im, blur=14, off=(0, 8), alpha=0.36, pad=18, color=(0, 12, 10)))

    def render(self, tl):
        fr = self.start_frame(tl)

        # Top section (0.2–3.8s): Old PM2 & Host Nginx get stopped & dim out, freeing Port 80/443!
        p_in = ease_back((tl - 0.15) / 0.55, 1.2)
        p_stop = ease_out((tl - 1.45) / 0.45)
        dim = lerp(1.0, 0.36, p_stop)
        if p_in > 0.02:
            y_svc = 385 + (1 - clamp(p_in)) * 40
            blit(fr, fade(self.pm2, clamp(p_in) * dim), 86, y_svc, sub=True)
            blit(fr, fade(self.nginx, clamp(p_in) * dim), W - 86 - self.nginx.width, y_svc, sub=True)
            if p_stop > 0.02:
                st = fade(self.stop_stamp, p_stop)
                blit(fr, st, 86 + (self.pm2.width - st.width) / 2, y_svc + 65, sub=True)
                blit(fr, st, W - 86 - self.nginx.width + (self.nginx.width - st.width) / 2, y_svc + 65, sub=True)

        p_free = ease_back((tl - 2.35) / 0.6, 1.3)
        if p_free > 0.02:
            blit(fr, fade(self.free_bar, clamp(p_free)), W / 2 - self.free_bar.width / 2, 608, sub=True)

        # Bottom section (3.4–9.6s): UFW Shield rises & lights up 6 required ports!
        p_sh = ease_back((tl - 3.35) / 0.65, 1.3)
        if p_sh > 0.02:
            sc = lerp(0.75, 1.0, clamp(p_sh)) + 0.02 * math.sin(tl * 3.0)
            sh = fade(rs(self.shield, sc), clamp(p_sh))
            blit(fr, sh, W / 2 - sh.width / 2, 855 - sh.height / 2, sub=True)

        # 3x2 grid of glowing open mail ports (strictly above y = 1440!)
        for idx, pcard in enumerate(self.port_cards):
            row, col = divmod(idx, 3)
            pp = ease_back((tl - 4.25 - idx * 0.32) / 0.5, 1.35)
            if pp > 0.02:
                gx = 84 + col * 310
                gy = 1040 + row * 172
                blit(fr, fade(pcard, clamp(pp)), gx, gy + (1 - clamp(pp)) * 32, sub=True)

        return self.finish_frame(fr, tl)


# =====================================================================
# SCENE 4 (30.0 – 39.6s): Step 3 — "DNS + Namecheap Custom MX"
# =====================================================================
class Scene04_DnsCustomMx(TechScene):
    text = 'DNS + Namecheap Custom MX'
    plate_grad = ((190, 24, 93), (136, 19, 55))
    step_label = 'STEP 3 / 7  •  DNS & MX'
    step_frac = 4 / 9
    accent = CORAL

    def __init__(self):
        super().__init__()
        # Dark Browser Mockup (Namecheap Advanced DNS)
        bw, bh = 950, 990
        c = C(bw, bh, 2)
        c.rrect(6, 6, bw - 6, bh - 6, 26, (16, 24, 46, 255), outline=SLATE_LINE + (255,), width=3)
        c.rrect(6, 6, bw - 6, 72, 26, SLATE + (255,))
        c.rect(6, 52, bw - 6, 72, SLATE + (255,))
        for k, col in enumerate((CORAL, GOLD, EMERALD)):
            c.ell(38 + k * 28, 39, 8.5, 8.5, col + (255,))
        c.rrect(134, 18, bw - 34, 58, 16, NAVY + (255,), outline=SLATE_LINE + (200,), width=2)
        im = c.out()
        us = en_sprite('namecheap.com / Advanced DNS', 22, MUTED)
        blit(im, us, 158, 25)
        self.browser = with_shadow(im, blur=26, off=(0, 16), alpha=0.45, pad=30, color=(0, 6, 18))

        # 5 DNS Record Row Cards
        rows = [
            ('A',     'mail',          '103.x.x.x (VPS IP)',   CYAN),
            ('CNAME', 'autoconfig',    'mail.domain.com',      BLUE),
            ('CNAME', 'autodiscover',  'mail.domain.com',      BLUE),
            ('TXT',   'SPF',           'v=spf1 mx -all',       EMERALD),
            ('TXT',   'DMARC',         'v=DMARC1; p=none',     GOLD),
        ]
        self.dns_rows = []
        for rtype, host, val, acc in rows:
            rw, rh = 860, 88
            rc = C(rw, rh, 2)
            rc.rrect(2, 2, rw - 2, rh - 2, 16, SLATE + (245,), outline=SLATE_LINE + (200,), width=2)
            rc.rrect(14, 16, 140, rh - 16, 12, acc + (45,), outline=acc + (220,), width=2)
            rim = rc.out()
            t_tp = en_sprite(rtype, 23, acc, align='center')
            t_hs = en_sprite(host, 25, IVORY)
            t_vl = en_sprite(val, 22, MUTED)
            blit(rim, t_tp, 14 + (126 - t_tp.width) / 2, (rh - t_tp.height) / 2)
            blit(rim, t_hs, 164, (rh - t_hs.height) / 2)
            blit(rim, t_vl, 430, (rh - t_vl.height) / 2)
            self.dns_rows.append(rim)

        # Highlighted MAIL SETTINGS -> Custom MX panel inside bottom of browser!
        mw, mh = 860, 210
        mc = C(mw, mh, 2)
        mc.rrect(4, 4, mw - 4, mh - 4, 20, (34, 22, 42, 255), outline=CORAL + (240,), width=3.5)
        mc.rrect(24, 20, 310, 64, 14, CORAL + (55,), outline=CORAL + (220,), width=2)
        mc.rrect(24, 90, 560, 178, 16, NAVY + (255,), outline=CYAN + (210,), width=2.5)
        mim = mc.out()
        blit(mim, en_sprite('MAIL SETTINGS', 24, CORAL), 44, 28)
        blit(mim, en_sprite('Custom MX  ->  mail.domain', 28, IVORY), 44, 114)
        self.mx_box = mim
        self.mx_on = make_pill('ACTIVE', w=190, h=64, bg=EMERALD_DK, border=EMERALD, fg=IVORY, font_size=26, icon=make_check_icon(36, ok=True))
        self.cursor = TU.make_cursor(74)

    def render(self, tl):
        fr = self.start_frame(tl)
        p_b = ease_back((tl - 0.1) / 0.55, 1.15)
        bx = W / 2 - self.browser.width / 2
        by = 365
        if p_b > 0.02:
            blit(fr, fade(self.browser, clamp(p_b)), bx, by + (1 - clamp(p_b)) * 45, sub=True)

        # Staggered 5 DNS record rows inside browser
        for k, row_im in enumerate(self.dns_rows):
            pr = ease_out((tl - 0.75 - k * 0.52) / 0.45)
            if pr > 0.02:
                rx = W / 2 - row_im.width / 2 + (1 - pr) * 90
                ry = by + 116 + k * 104
                blit(fr, fade(row_im, pr), rx, ry, sub=True)

        # Namecheap Gotcha Box: MAIL SETTINGS -> Custom MX
        pm = ease_back((tl - 3.85) / 0.6, 1.25)
        mx_x = W / 2 - self.mx_box.width / 2
        mx_y = by + 670
        if pm > 0.02:
            blit(fr, fade(self.mx_box, clamp(pm)), mx_x, mx_y, sub=True)

        # Animated cursor glides in & clicks Custom MX at t = 5.4s!
        pc = ease_io((tl - 4.4) / 1.0)
        cx = lerp(W * 0.88, mx_x + 675, pc)
        cy = lerp(by + 880, mx_y + 132, pc)
        clicked = tl >= 5.45
        if clicked:
            p_on = ease_back((tl - 5.45) / 0.45, 1.4)
            blit(fr, fade(self.mx_on, clamp(p_on)), mx_x + 610, mx_y + 94, sub=True)
            # Pulsing coral highlight callout ring around MAIL SETTINGS box!
            ring = TU.make_highlight_ring(self.mx_box.width, self.mx_box.height, color=CORAL, pulse=tl - 5.45)
            blit(fr, ring, mx_x - 16, mx_y - 16)
        if 5.4 <= tl <= 6.35:
            rip = TU.make_click_ripple((tl - 5.4) / 0.95, max_r=95, color=CYAN)
            blit(fr, rip, cx - rip.width / 2, cy - rip.height / 2, sub=True)
        if tl >= 4.2:
            blit(fr, fade(self.cursor, clamp((tl - 4.2) / 0.3)), cx, cy, sub=True)

        return self.finish_frame(fr, tl)


# =====================================================================
# SCENE 5 (40.0 – 49.6s): Step 4 — "Docker + Mailcow + Auto SSL"
# =====================================================================
class Scene05_DockerMailcowSsl(TechScene):
    text = 'Docker + Mailcow + Auto SSL'
    plate_grad = ((14, 132, 198), (30, 64, 175))
    step_label = 'STEP 4 / 7  •  DOCKER + MAILCOW'
    step_frac = 5 / 9
    accent = CYAN

    def __init__(self):
        super().__init__()
        # Docker container grid card (18 containers = 6x3, clean header room for 18/18 UP badge!)
        gw, gh = 900, 376
        c = C(gw, gh, 2)
        c.rrect(4, 4, gw - 4, gh - 4, 24, SLATE + (255,), outline=CYAN + (210,), width=3)
        im = c.out()
        hdr = en_sprite('DOCKER COMPOSE  •  MAILCOW', 24, CYAN)
        blit(im, hdr, 34, 28)
        self.grid_card = with_shadow(im, blur=20, off=(0, 12), alpha=0.40, pad=26, color=(0, 8, 22))

        # Single lit container cube sprite
        cc = C(124, 68, 2)
        cc.rrect(2, 2, 122, 66, 12, EMERALD_DK + (245,), outline=EMERALD + (255,), width=2.5)
        cc.ell(104, 20, 6, 6, IVORY + (255,))
        self.cube_on = cc.out()

        names = ['postfix', 'dovecot', 'nginx', 'sogo', 'rspamd', 'mysql',
                 'redis', 'acme', 'unbound', 'php', 'netfilt', 'watch',
                 'solr', 'olefy', 'ofelia', 'ipv6nat', 'docker', 'api']
        self.cube_sprites = []
        for nm in names:
            sp = self.cube_on.copy()
            ts = en_sprite(nm, 16, IVORY, align='center')
            blit(sp, ts, (sp.width - ts.width) / 2, 34)
            self.cube_sprites.append(sp)

        self.up_pill = make_pill('18 / 18 UP', w=220, h=46, bg=EMERALD_DK, border=EMERALD, fg=IVORY, font_size=22)

        # RAM Optimization Card (SKIP_CLAMD=y saves 1.5 GB!)
        rw, rh = 900, 270
        rc = C(rw, rh, 2)
        rc.rrect(4, 4, rw - 4, rh - 4, 24, SLATE + (255,), outline=GOLD + (210,), width=3)
        rim = rc.out()
        blit(rim, en_sprite('SKIP_CLAMD=y', 32, GOLD), 36, 26)
        blit(rim, text_sprite('১.৫ জিবি RAM সেভ!', 30, EMERALD, shadow=False), 480, 24)
        self.ram_card = with_shadow(rim, blur=18, off=(0, 12), alpha=0.38, pad=24, color=(0, 8, 20))

        # Bottom duo: Postfix IPv4-Only + Auto Golden Let's Encrypt SSL
        self.ipv4_card = make_pill('Postfix: IPv4 Only', w=420, h=126, bg=SLATE_HI, border=CYAN, fg=IVORY, font_size=30, icon=make_check_icon(44, ok=True, bg_col=CYAN_DARK))
        self.padlock = make_padlock(110, color=GOLD)
        sw, sh = 450, 146
        sc = C(sw, sh, 2)
        sc.rrect(4, 4, sw - 4, sh - 4, 26, SLATE_HI + (255,), outline=GOLD + (245,), width=3.5)
        sim = sc.out()
        blit(sim, en_sprite('Auto SSL Ready', 28, GOLD), 124, 30)
        blit(sim, en_sprite('https://mail.domain', 22, IVORY), 124, 78)
        self.ssl_card = with_shadow(sim, blur=18, off=(0, 10), alpha=0.40, pad=22, color=(16, 10, 0))

    def render(self, tl):
        fr = self.start_frame(tl)

        # 1) Docker 18-Container Grid (0.2–2.8s)
        pg = ease_back((tl - 0.15) / 0.5, 1.2)
        gx = W / 2 - self.grid_card.width / 2
        gy = 360
        if pg > 0.02:
            blit(fr, fade(self.grid_card, clamp(pg)), gx, gy, sub=True)
            for idx, sp in enumerate(self.cube_sprites):
                r, c_ = divmod(idx, 6)
                pc = ease_back((tl - 0.55 - idx * 0.10) / 0.35, 1.3)
                if pc > 0.02:
                    blit(fr, fade(sp, clamp(pc)), gx + 58 + c_ * 138, gy + 118 + r * 84, sub=True)
            if tl >= 2.3:
                pu = ease_back((tl - 2.3) / 0.45, 1.4)
                blit(fr, fade(self.up_pill, clamp(pu)), gx + 675, gy + 14, sub=True)

        # 2) SKIP_CLAMD=y RAM Meter Drop Card (3.0–6.0s)
        pr = ease_back((tl - 2.95) / 0.55, 1.2)
        rx = W / 2 - self.ram_card.width / 2
        ry = 795
        if pr > 0.02:
            blit(fr, fade(self.ram_card, clamp(pr)), rx, ry, sub=True)
            drop = ease_io((tl - 3.65) / 1.35)
            ram_frac = lerp(0.85, 0.47, drop)
            bar_col = mixc(GOLD, EMERALD, drop)
            bar_w = 810
            bc = C(bar_w, 54, 2)
            bc.rrect(0, 0, bar_w, 54, 27, NAVY + (255,), outline=SLATE_LINE + (220,), width=2)
            bc.rrect(4, 4, max(54, int((bar_w - 8) * ram_frac)), 50, 23, bar_col + (255,))
            bim = bc.out()
            gb_val = lerp(3.4, 1.9, drop)
            glbl = en_sprite(f'RAM Usage: {gb_val:.1f} GB / 4.0 GB', 25, IVORY, shadow=True)
            blit(bim, glbl, (bar_w - glbl.width) / 2, (54 - glbl.height) / 2)
            blit(fr, bim, rx + 68, ry + 132)

            sw_txt = en_sprite('ClamAV Disabled  •  -1.5 GB Freed', 22, EMERALD if drop > 0.5 else MUTED)
            blit(fr, sw_txt, rx + 70, ry + 206)

        # 3) Bottom Duo: Postfix IPv4-Only + Auto Golden SSL Padlock (5.2–9.6s)
        p_ip = ease_back((tl - 5.15) / 0.55, 1.3)
        if p_ip > 0.02:
            blit(fr, fade(self.ipv4_card, clamp(p_ip)), 66, 1152 + (1 - clamp(p_ip)) * 40, sub=True)

        p_ssl = ease_back((tl - 5.85) / 0.6, 1.35)
        if p_ssl > 0.02:
            sx = W - 66 - self.ssl_card.width
            sy = 1142 + (1 - clamp(p_ssl)) * 40
            blit(fr, fade(self.ssl_card, clamp(p_ssl)), sx, sy, sub=True)
            lock_sp = fade(rs(self.padlock, lerp(1.3, 0.88, clamp(p_ssl))), clamp(p_ssl))
            blit(fr, lock_sp, sx + 12, sy + (self.ssl_card.height - lock_sp.height) / 2, sub=True)

        return self.finish_frame(fr, tl)


# =====================================================================
# SCENE 6 (50.0 – 59.6s): Step 5 — "/admin + Auto 2048-bit DKIM"
# =====================================================================
class Scene06_AdminDkim(TechScene):
    text = '/admin + Auto 2048-bit DKIM'
    plate_grad = ((16, 152, 112), (5, 102, 74))
    step_label = 'STEP 5 / 7  •  ADMIN & DKIM'
    step_frac = 6 / 9
    accent = EMERALD

    def __init__(self):
        super().__init__()
        # Zoomed Browser Address Bar highlighting /admin
        w, h = 920, 185
        c = C(w, h, 2)
        c.rrect(4, 4, w - 4, h - 4, 24, SLATE + (255,), outline=CYAN + (220,), width=3)
        c.rrect(28, 66, w - 28, 146, 22, NAVY + (255,), outline=SLATE_LINE + (230,), width=2.5)
        # Highlight box around /admin!
        c.rrect(w - 258, 74, w - 40, 138, 16, CYAN + (55,), outline=CYAN + (255,), width=3)
        im = c.out()
        blit(im, en_sprite('ADMIN PANEL URL TIP', 21, GOLD), 34, 22)
        blit(im, en_sprite('https://mail.domain.com', 34, IVORY), 56, 84)
        blit(im, en_sprite('/admin', 36, CYAN, align='center'), w - 235, 82)
        self.url_card = with_shadow(im, blur=20, off=(0, 12), alpha=0.40, pad=26, color=(0, 8, 22))

        # Auto 2048-bit DKIM Key Card
        dw, dh = 900, 235
        dc = C(dw, dh, 2)
        dc.rrect(4, 4, dw - 4, dh - 4, 24, SLATE + (255,), outline=EMERALD + (240,), width=3.5)
        dc.rrect(28, 116, dw - 28, 198, 14, NAVY + (255,), outline=SLATE_LINE + (210,), width=2)
        dim = dc.out()
        chk = make_check_icon(50, ok=True, bg_col=EMERALD)
        blit(dim, chk, 30, 32)
        blit(dim, en_sprite('Key valid  •  2048-bit DKIM', 34, EMERALD), 98, 34)
        blit(dim, en_sprite('dkim._domainkey  TXT  "v=DKIM1; k=rsa; p=MIIBIj..."', 22, MUTED), 48, 140)
        self.dkim_card = with_shadow(dim, blur=20, off=(0, 12), alpha=0.40, pad=26, color=(0, 16, 12))

        # Downward copy arrow into DNS + Mailbox Creation Card
        self.arrow_dn = ED.make_arrow(125, color=CYAN, direction='down')
        self.dns_pill = make_pill('DNS-এ DKIM TXT যোগ সম্পন্ন', w=640, h=66, bg=SLATE_HI, border=CYAN, fg=IVORY, font_size=28, is_bn=True, icon=make_check_icon(38, ok=True, bg_col=CYAN_DARK))

        # Mailbox Created Card (info@ + Full Name checkmark!)
        mw, mh = 900, 210
        mc = C(mw, mh, 2)
        mc.rrect(4, 4, mw - 4, mh - 4, 24, SLATE_HI + (255,), outline=GOLD + (235,), width=3.5)
        mc.rrect(mw - 295, 58, mw - 28, 148, 20, EMERALD + (42,), outline=EMERALD + (230,), width=2.5)
        mim = mc.out()
        env_c = C(148, 102, 2)
        env_c.rrect(4, 4, 144, 98, 14, SLATE + (255,), outline=GOLD + (255,), width=3.5)
        env_c.line([(10, 12), (74, 56), (138, 12)], GOLD + (220,), 3.5)
        env_c.rrect(12, 60, 136, 92, 8, NAVY + (245,), outline=GOLD + (180,), width=2)
        env_im = env_c.out()
        ls = en_sprite('info@', 20, IVORY, align='center')
        blit(env_im, ls, (148 - ls.width) / 2, 60 + (32 - ls.height) / 2)
        blit(mim, env_im, 32, (mh - 102) / 2)
        blit(mim, en_sprite('info@domain.com', 34, IVORY), 206, 52)
        blit(mim, text_sprite('নতুন মেইলবক্স তৈরি!', 26, MUTED, shadow=False), 206, 108)
        blit(mim, make_check_icon(38, ok=True, bg_col=EMERALD), mw - 275, 84)
        blit(mim, en_sprite('Full Name', 26, EMERALD), mw - 224, 86)
        self.mb_card = with_shadow(mim, blur=20, off=(0, 12), alpha=0.42, pad=26, color=(0, 8, 20))

    def render(self, tl):
        fr = self.start_frame(tl)

        # 1) /admin URL spotlight (0.2–9.6s)
        p1 = ease_back((tl - 0.15) / 0.55, 1.25)
        if p1 > 0.02:
            ux = W / 2 - self.url_card.width / 2
            blit(fr, fade(self.url_card, clamp(p1)), ux, 368 + (1 - clamp(p1)) * 40, sub=True)
            # Pixel-perfect pulsing highlight ring right around /admin pill!
            if tl >= 1.1:
                ring = TU.make_highlight_ring(222, 68, color=CYAN, pulse=tl)
                blit(fr, ring, ux + 26 + (920 - 258) - 16, 368 + 26 + 72 - 16)

        # 2) Auto 2048-bit DKIM Card (2.3–9.6s)
        p2 = ease_back((tl - 2.3) / 0.6, 1.25)
        if p2 > 0.02:
            blit(fr, fade(self.dkim_card, clamp(p2)), W / 2 - self.dkim_card.width / 2, 608 + (1 - clamp(p2)) * 45, sub=True)

        # 3) Copy to DNS Arrow & Pill (4.1–9.6s)
        p3 = ease_out((tl - 4.0) / 0.45)
        if p3 > 0.02:
            blit(fr, fade(self.arrow_dn, p3), W / 2 - self.arrow_dn.width / 2, 878 + math.sin(tl * 4) * 5, sub=True)
        p3b = ease_back((tl - 4.55) / 0.55, 1.3)
        if p3b > 0.02:
            blit(fr, fade(self.dns_pill, clamp(p3b)), W / 2 - self.dns_pill.width / 2, 995, sub=True)

        # 4) Mailbox Card with Full Name ✓ (5.8–9.6s)
        p4 = ease_back((tl - 5.75) / 0.65, 1.3)
        if p4 > 0.02:
            blit(fr, fade(self.mb_card, clamp(p4)), W / 2 - self.mb_card.width / 2, 1138 + (1 - clamp(p4)) * 50, sub=True)

        return self.finish_frame(fr, tl)


# =====================================================================
# SCENE 7 (60.0 – 69.6s): Step 6 — "Spam → Primary Inbox ফিক্স"
# =====================================================================
class Scene07_SpamToPrimary(TechScene):
    text = 'Spam -> Primary Inbox ফিক্স'
    plate_grad = ((225, 29, 72), (159, 18, 57))
    step_label = 'STEP 6 / 7  •  SPAM FIX'
    step_frac = 7 / 9
    accent = CORAL

    def __init__(self):
        super().__init__()
        self.arrow_fix = ED.make_arrow(120, color=EMERALD, direction='down')
        # Problem card: Receive OK, Send -> Spam (PTR Mismatch!)
        pw, ph = 900, 215
        c = C(pw, ph, 2)
        c.rrect(4, 4, pw - 4, ph - 4, 24, (42, 20, 34, 255), outline=CORAL + (235,), width=3.5)
        c.rrect(28, 30, 360, 102, 18, EMERALD + (40,), outline=EMERALD + (210,), width=2)
        c.rrect(395, 30, pw - 28, 102, 18, CORAL + (55,), outline=CORAL + (235,), width=2.5)
        im = c.out()
        blit(im, make_check_icon(38, ok=True, bg_col=EMERALD), 44, 46)
        blit(im, en_sprite('Receive: OK', 28, EMERALD), 96, 48)
        blit(im, make_check_icon(38, ok=False, bg_col=CORAL), 414, 46)
        blit(im, en_sprite('Send: SPAM FOLDER!', 28, CORAL), 466, 48)
        blit(im, en_sprite('Cause: PTR Reverse DNS Mismatch / New IP', 23, MUTED, align='center'), 160, 140)
        self.spam_card = with_shadow(im, blur=20, off=(0, 12), alpha=0.42, pad=26, color=(20, 4, 10))

        # Two clean green fix cards side-by-side
        def fix_card(num, t1, t2, sub, acc):
            fw, fh = 432, 245
            fc = C(fw, fh, 2)
            fc.rrect(4, 4, fw - 4, fh - 4, 24, SLATE + (255,), outline=acc + (235,), width=3.5)
            fc.ell(48, 48, 26, 26, acc + (255,))
            fim = fc.out()
            blit(fim, en_sprite(num, 28, NAVY_DEEP, align='center'), 36, 30)
            blit(fim, en_sprite(t1, 29, IVORY), 88, 28)
            blit(fim, en_sprite(t2, 27, acc), 30, 102)
            blit(fim, text_sprite(sub, 24, MUTED, max_w=fw - 56, align='left', shadow=False), 30, 152)
            return with_shadow(fim, blur=18, off=(0, 10), alpha=0.38, pad=22, color=(0, 10, 18))

        self.fix1 = fix_card('1', 'PTR + Warm-up', 'rDNS -> mail.domain', 'হোস্ট থেকে PTR ঠিক করে ধীরে ধীরে ইমেইল পাঠানো', CYAN)
        self.fix2 = fix_card('2', 'Brevo Relay', 'Free SMTP :587', 'Mailcow-এ ফ্রি রিলে বসিয়ে সাথে সাথেই ফিক্স', EMERALD)

        # Bottom hero payoff: Flying green envelope -> Primary Inbox ✓
        self.env_fly = make_envelope(176, 118, 'Sent!', EMERALD)
        iw, ih = 760, 165
        ic = C(iw, ih, 2)
        ic.rrect(4, 4, iw - 4, ih - 4, 28, (14, 58, 48, 255), outline=EMERALD + (255,), width=4)
        iim = ic.out()
        chk_big = make_check_icon(76, ok=True, bg_col=EMERALD)
        blit(iim, chk_big, 42, (ih - chk_big.height) / 2)
        blit(iim, en_sprite('PRIMARY INBOX', 46, IVORY), 146, 34)
        blit(iim, text_sprite('সরাসরি প্রাইমারি ইনবক্সে ডেলিভারি!', 28, EMERALD, shadow=False), 148, 96)
        add_glow(iim, iw // 2, ih // 2, 340, EMERALD, a=0.18, p=2.0)
        self.inbox_card = with_shadow(iim, blur=24, off=(0, 14), alpha=0.45, pad=30, color=(0, 18, 12))

    def render(self, tl):
        fr = self.start_frame(tl)

        # 1) Spam Problem Card (0.15–9.6s, gently dims after solutions arrive)
        p1 = ease_back((tl - 0.15) / 0.55, 1.25)
        if p1 > 0.02:
            dim = lerp(1.0, 0.65, ease_io((tl - 5.2) / 0.8))
            blit(fr, fade(self.spam_card, clamp(p1) * dim), W / 2 - self.spam_card.width / 2, 370, sub=True)

        # 2) Two Clean Green Solution Cards (2.5–9.6s)
        p_f1 = ease_back((tl - 2.45) / 0.6, 1.25)
        p_f2 = ease_back((tl - 3.65) / 0.6, 1.25)
        if p_f1 > 0.02:
            blit(fr, fade(self.fix1, clamp(p_f1)), 66, 650 + (1 - clamp(p_f1)) * 45, sub=True)
        if p_f2 > 0.02:
            blit(fr, fade(self.fix2, clamp(p_f2)), W - 66 - self.fix2.width, 650 + (1 - clamp(p_f2)) * 45, sub=True)

        # 3) Glowing green arrow + Flying Envelope -> Primary Inbox Hero Card (5.0–9.6s)
        p_arr = ease_out((tl - 4.8) / 0.45)
        if p_arr > 0.02:
            blit(fr, fade(self.arrow_fix, p_arr), W / 2 - self.arrow_fix.width / 2, 955 + math.sin(tl * 4) * 5, sub=True)
        p_in = ease_back((tl - 5.3) / 0.65, 1.35)
        if p_in > 0.02:
            blit(fr, fade(self.inbox_card, clamp(p_in)), W / 2 - self.inbox_card.width / 2, 1110 + (1 - clamp(p_in)) * 45, sub=True)

        p_fly = ease_io((tl - 4.95) / 1.35)
        if 0.01 < p_fly < 0.99:
            ex = lerp(150, W / 2, p_fly)
            ey = lerp(960, 1085, p_fly) - math.sin(p_fly * math.pi) * 95
            blit(fr, fade(self.env_fly, math.sin(p_fly * math.pi) ** 0.5), ex - self.env_fly.width / 2, ey - self.env_fly.height / 2, sub=True)

        return self.finish_frame(fr, tl)


# =====================================================================
# SCENE 8 (70.0 – 79.6s): Step 7 — "Gmail, Outlook ও Node.js"
# =====================================================================
class Scene08_ClientsConnect(TechScene):
    text = 'Gmail, Outlook ও Node.js'
    plate_grad = ((37, 99, 235), (29, 78, 216))
    step_label = 'STEP 7 / 7  •  ALL CLIENTS & APPS'
    step_frac = 8 / 9
    accent = CYAN

    def __init__(self):
        super().__init__()
        # Central mail.domain Hub Card
        hw, hh = 640, 175
        hc = C(hw, hh, 2)
        hc.rrect(4, 4, hw - 4, hh - 4, 28, SLATE_HI + (255,), outline=CYAN + (255,), width=4)
        him = hc.out()
        t1 = en_sprite('mail.domain.com', 38, IVORY, align='center')
        t2 = en_sprite('IMAP 993   •   SMTP 465 / 587', 24, CYAN, align='center')
        blit(him, t1, (hw - t1.width) / 2, 34)
        blit(him, t2, (hw - t2.width) / 2, 100)
        add_glow(him, hw // 2, hh // 2, 280, CYAN, a=0.16, p=2.0)
        self.hub = with_shadow(him, blur=24, off=(0, 14), alpha=0.45, pad=30, color=(0, 12, 24))

        # 4 Client Cards in balanced 2x2 grid around hub
        clients = [
            ('SOGo Webmail', 'Browser Inbox',   CYAN,    'WEB'),
            ('Gmail App',    'Android & iOS',   CORAL,   'G'),
            ('Outlook',      'Desktop & Mail',  BLUE,    'O'),
            ('Node.js',      'nodemailer SMTP', EMERALD, 'JS'),
        ]
        self.client_cards = []
        for title, sub, acc, tag in clients:
            cw, ch = 420, 210
            cc = C(cw, ch, 2)
            cc.rrect(4, 4, cw - 4, ch - 4, 24, SLATE + (255,), outline=acc + (235,), width=3.5)
            cc.rrect(24, 24, 114, 100, 18, acc + (50,), outline=acc + (240,), width=2.5)
            cim = cc.out()
            tg = en_sprite(tag, 30, acc, align='center')
            blit(cim, tg, 24 + (90 - tg.width) / 2, 24 + (76 - tg.height) / 2)
            blit(cim, en_sprite(title, 31, IVORY), 132, 34)
            blit(cim, en_sprite(sub, 22, MUTED), 132, 84)
            blit(cim, make_check_icon(34, ok=True, bg_col=EMERALD), 28, 142)
            blit(cim, en_sprite('Full Sync Ready', 22, EMERALD), 76, 144)
            self.client_cards.append(with_shadow(cim, blur=18, off=(0, 10), alpha=0.38, pad=22, color=(0, 8, 20)))

        self.pkt = soft_dot(12, CYAN, 0.95)

    def render(self, tl):
        fr = self.start_frame(tl)

        hub_cx, hub_cy = W / 2, 865
        # Client centers (2 above hub, 2 below hub — strictly inside y=390..1420!)
        centers = [
            (285, 515), (795, 515),
            (285, 1225), (795, 1225),
        ]

        # Glowing animated connector lines + pulsing data packets!
        line_p = ease_out((tl - 1.3) / 0.8)
        if line_p > 0.02:
            lc = C(W, 1460, 1)
            for idx, (cx, cy) in enumerate(centers):
                ex = lerp(hub_cx, cx, line_p)
                ey = lerp(hub_cy, cy, line_p)
                lc.line([(hub_cx, hub_cy), (ex, ey)], CYAN + (int(155 * line_p),), 5)
            blit(fr, lc.out(), 0, 0)
            # Animated packets traveling along the 4 beams
            if tl >= 2.1:
                for idx, (cx, cy) in enumerate(centers):
                    u = ((tl * 0.65 + idx * 0.25) % 1.0)
                    px = lerp(hub_cx, cx, u)
                    py = lerp(hub_cy, cy, u)
                    blit(fr, self.pkt, px - self.pkt.width / 2, py - self.pkt.height / 2)

        # Central Hub pops first
        ph = ease_back((tl - 0.15) / 0.6, 1.3)
        if ph > 0.02:
            blit(fr, fade(self.hub, clamp(ph)), hub_cx - self.hub.width / 2, hub_cy - self.hub.height / 2, sub=True)

        # 4 Client cards pop sequentially in sync with voiceover!
        delays = [1.8, 3.1, 4.3, 5.4]
        for idx, card_sp in enumerate(self.client_cards):
            pc = ease_back((tl - delays[idx]) / 0.55, 1.3)
            if pc > 0.02:
                cx, cy = centers[idx]
                blit(fr, fade(card_sp, clamp(pc)), cx - card_sp.width / 2, cy - card_sp.height / 2 + (1 - clamp(pc)) * 30, sub=True)

        return self.finish_frame(fr, tl)


# =====================================================================
# SCENE 9 (80.0 – 89.6s): Outro — "১ VPS = আনলিমিটেড ডোমেইন"
# =====================================================================
class Scene09_ScaleOutro(TechScene):
    text = '১ VPS = আনলিমিটেড ডোমেইন'
    plate_grad = ((217, 119, 6), (146, 64, 14))
    step_label = 'ARCHITECTURE  •  09 / 09'
    step_frac = 1.0
    accent = GOLD

    def __init__(self):
        super().__init__()
        # Left VPS: Web VPS (Frontend / Backend / Admin)
        self.web_vps = make_vps_tower(365, 360, title='WEB VPS', accent=CYAN, sub='Site & APIs')
        self.web_tags = make_pill('Frontend • Backend • Admin', w=410, h=54, bg=SLATE, border=CYAN, fg=MUTED, font_size=20)

        # Right VPS: Dedicated Mail VPS
        self.mail_vps = make_vps_tower(365, 360, title='MAIL VPS', accent=EMERALD, sub='Dedicated Mailcow')

        # 3 Unlimited Company Domains branching from Mail VPS
        self.domains = [
            make_pill('company1.com', w=282, h=64, bg=SLATE_HI, border=EMERALD, fg=IVORY, font_size=24),
            make_pill('startup2.io',  w=282, h=64, bg=SLATE_HI, border=CYAN,    fg=IVORY, font_size=24),
            make_pill('agency3.net',  w=282, h=64, bg=SLATE_HI, border=GOLD,    fg=IVORY, font_size=24),
        ]

        # Golden "$0/user extra" hero badge + closing Bangla CTA
        gw, gh = 780, 146
        gc = C(gw, gh, 2)
        gc.rrect(4, 4, gw - 4, gh - 4, 28, (54, 36, 12, 255), outline=GOLD + (255,), width=4)
        gim = gc.out()
        t_big = en_sprite('$0 / user extra', 46, GOLD, align='center')
        t_sub = text_sprite('আলাদা মেইল সার্ভার  •  আনলিমিটেড ফ্রি ইমেইল!', 28, IVORY, shadow=False)
        blit(gim, t_big, (gw - t_big.width) / 2, 18)
        blit(gim, t_sub, (gw - t_sub.width) / 2, 82)
        add_glow(gim, gw // 2, gh // 2, 340, GOLD, a=0.20, p=2.0)
        self.gold_card = with_shadow(gim, blur=24, off=(0, 14), alpha=0.45, pad=30, color=(20, 12, 0))

        self.follow_pill = make_pill('ভালো লাগলে সেভ ও ফলো করুন!', w=640, h=70, bg=EMERALD_DK, border=EMERALD, fg=IVORY, font_size=30, is_bn=True)

    def render(self, tl):
        fr = self.start_frame(tl)

        # Clean Architecture Split: Web VPS (left) vs Dedicated Mail VPS (right)
        p_split = ease_back((tl - 0.2) / 0.65, 1.2)
        if p_split > 0.02:
            fy = math.sin(tl * 2.2) * 6
            blit(fr, fade(self.web_vps, clamp(p_split)), 60, 385 + fy, sub=True)
            blit(fr, fade(self.web_tags, clamp(p_split)), 56, 800, sub=True)
            blit(fr, fade(self.mail_vps, clamp(p_split)), W - 60 - self.mail_vps.width, 385 - fy, sub=True)
            # Clean vertical dashed/solid separation divider between Web VPS & Mail VPS
            dc = C(12, 420, 1)
            for yy in range(0, 400, 28):
                dc.rect(4, yy, 8, yy + 14, SLATE_LINE + (180,))
            blit(fr, fade(dc.out(), clamp(p_split)), W / 2 - 6, 415)

        # 3 Unlimited Company Domain Pills branching out symmetrically across 1080px!
        for k, dsp in enumerate(self.domains):
            pd = ease_back((tl - 2.4 - k * 0.45) / 0.55, 1.3)
            if pd > 0.02:
                dx = 52 + k * 324
                blit(fr, fade(dsp, clamp(pd)), dx, 922 + (1 - clamp(pd)) * 35, sub=True)

        # Golden "$0/user extra" Payoff Card (4.4–9.6s)
        pg = ease_back((tl - 4.35) / 0.65, 1.35)
        if pg > 0.02:
            blit(fr, fade(self.gold_card, clamp(pg)), W / 2 - self.gold_card.width / 2, 1058 + (1 - clamp(pg)) * 40, sub=True)

        # Closing Bangla Follow CTA (5.8–9.6s — strictly above bottom 22% safe line!)
        pf = ease_back((tl - 5.75) / 0.6, 1.3)
        if pf > 0.02:
            blit(fr, fade(self.follow_pill, clamp(pf)), W / 2 - self.follow_pill.width / 2, 1300 + (1 - clamp(pf)) * 32, sub=True)

        return self.finish_frame(fr, tl)


SCENES = [
    Scene01_Hook,
    Scene02_PreCheck,
    Scene03_CleanPortsFirewall,
    Scene04_DnsCustomMx,
    Scene05_DockerMailcowSsl,
    Scene06_AdminDkim,
    Scene07_SpamToPrimary,
    Scene08_ClientsConnect,
    Scene09_ScaleOutro,
]
