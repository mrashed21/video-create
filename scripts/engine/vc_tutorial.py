"""Tutorial & How-To video props.
Phone/browser/terminal mockups, animated mouse cursor + click ripple, keycaps, step cards, highlight rings, progress bar."""
import math
from PIL import Image
from vc_core import *


def make_phone_mockup(w=440, h=860, screen_bg=(248, 250, 255), frame_col=(24, 30, 42), title='', items=None):
    """Modern smartphone mockup with notch/island and optional UI list items."""
    c = C(w, h, 2)
    r = int(w * 0.12)
    c.rrect(8, 8, w - 8, h - 8, r, frame_col + (255,), outline=(70, 82, 102, 255), width=max(3, int(4 * UI)))
    pad = int(w * 0.055)
    c.rrect(pad, pad, w - pad, h - pad, int(r * 0.78), screen_bg + (255,))
    # Dynamic island / notch
    nw, nh = int(w * 0.28), int(w * 0.055)
    c.rrect(w / 2 - nw / 2, pad + int(14 * UI), w / 2 + nw / 2, pad + int(14 * UI) + nh, nh // 2, (20, 24, 32, 255))
    im = c.out()
    y = pad + int(68 * UI)
    if title:
        ts = text_sprite(title, int(38 * UI), (22, 32, 48), max_w=w - pad * 2 - 36, align='center', shadow=False)
        im.alpha_composite(ts, (int((w - ts.width) / 2), y))
        y += ts.height + int(24 * UI)
    for idx, txt in enumerate(items or []):
        iw = w - pad * 2 - 44; ih = int(84 * UI)
        ic = C(iw, ih, 2)
        ic.rrect(0, 0, iw, ih, int(18 * UI), (255, 255, 255, 255), outline=(218, 226, 240, 255), width=2)
        ic.ell(int(36 * UI), ih / 2, int(20 * UI), int(20 * UI), (37, 99, 235, 255))
        card_im = ic.out()
        n_sp = text_sprite(str(idx + 1), int(26 * UI), (255, 255, 255), max_w=40, align='center', shadow=False)
        card_im.alpha_composite(n_sp, (int(36 * UI - n_sp.width / 2), int((ih - n_sp.height) / 2)))
        t_sp = text_sprite(txt, int(28 * UI), (30, 41, 59), max_w=iw - int(90 * UI), align='left', shadow=False)
        card_im.alpha_composite(t_sp, (int(72 * UI), int((ih - t_sp.height) / 2)))
        im.alpha_composite(card_im, (pad + 22, y))
        y += ih + int(16 * UI)
    return with_shadow(im, blur=26, off=(0, 20), alpha=0.32, pad=50)


def make_browser_window(w=860, h=540, url='https://example.com', bg=(255, 255, 255), body_lines=None):
    """Clean desktop browser window mockup for tutorials & demos."""
    c = C(w, h, 2)
    bar_h = int(58 * UI)
    c.rrect(6, 6, w - 6, h - 6, int(20 * UI), bg + (255,), outline=(203, 213, 225, 255), width=3)
    c.rrect(6, 6, w - 6, 6 + bar_h, int(20 * UI), (241, 245, 249, 255))
    c.rect(6, 6 + bar_h - 14, w - 6, 6 + bar_h, (241, 245, 249, 255))
    # Window dots
    for k, col in enumerate(((239, 68, 68), (245, 158, 11), (34, 197, 94))):
        c.ell(34 + k * 28 * UI, 6 + bar_h / 2, 8 * UI, 8 * UI, col + (255,))
    # URL pill
    ux0 = int(126 * UI); ux1 = w - int(36 * UI)
    c.rrect(ux0, 14, ux1, bar_h - 4, int(14 * UI), (255, 255, 255, 255), outline=(226, 232, 240, 255), width=2)
    im = c.out()
    us = text_sprite(url, int(24 * UI), (100, 116, 139), max_w=ux1 - ux0 - 30, align='left', shadow=False)
    im.alpha_composite(us, (ux0 + 18, int(6 + (bar_h - us.height) / 2)))
    y = bar_h + int(34 * UI)
    for line in (body_lines or []):
        ls = text_sprite(line, int(32 * UI), (30, 41, 59), max_w=w - 84, align='left', shadow=False)
        im.alpha_composite(ls, (42, y))
        y += ls.height + int(18 * UI)
    return with_shadow(im, blur=24, off=(0, 16), alpha=0.28, pad=44)


def make_terminal_window(w=860, h=480, title='terminal', lines=None):
    """Dark code/CLI terminal window for coding & developer tutorials."""
    c = C(w, h, 2)
    bar_h = int(52 * UI)
    c.rrect(6, 6, w - 6, h - 6, int(18 * UI), (15, 23, 42, 255), outline=(51, 65, 85, 255), width=3)
    c.rrect(6, 6, w - 6, 6 + bar_h, int(18 * UI), (30, 41, 59, 255))
    c.rect(6, 6 + bar_h - 14, w - 6, 6 + bar_h, (30, 41, 59, 255))
    for k, col in enumerate(((239, 68, 68), (245, 158, 11), (34, 197, 94))):
        c.ell(32 + k * 26 * UI, 6 + bar_h / 2, 7.5 * UI, 7.5 * UI, col + (255,))
    im = c.out()
    ts = text_sprite(title, int(24 * UI), (148, 163, 184), max_w=w - 160, align='center', shadow=False)
    im.alpha_composite(ts, (int((w - ts.width) / 2), int(6 + (bar_h - ts.height) / 2)))
    y = bar_h + int(30 * UI)
    for ln in (lines or []):
        col = (52, 211, 153) if ln.startswith('$') or ln.startswith('>') else (226, 232, 240)
        ls = text_sprite(ln, int(28 * UI), col, max_w=w - 72, align='left', shadow=False)
        im.alpha_composite(ls, (36, y))
        y += ls.height + int(14 * UI)
    return with_shadow(im, blur=24, off=(0, 16), alpha=0.35, pad=44)


def make_step_card(num, title, desc='', w=820, accent=(37, 99, 235)):
    """Numbered tutorial step card."""
    ts = text_sprite(title, int(40 * UI), (15, 23, 42), max_w=w - int(150 * UI), align='left', shadow=False)
    ds = text_sprite(desc, int(28 * UI), (71, 85, 105), max_w=w - int(150 * UI), align='left', shadow=False) if desc else None
    h = max(int(130 * UI), ts.height + (ds.height + int(14 * UI) if ds else 0) + int(56 * UI))
    c = C(w, h, 2)
    c.rrect(4, 4, w - 4, h - 4, int(24 * UI), (255, 255, 255, 255), outline=(226, 232, 240, 255), width=3)
    c.ell(int(68 * UI), h / 2, int(38 * UI), int(38 * UI), accent + (255,))
    im = c.out()
    ns = text_sprite(str(num), int(40 * UI), (255, 255, 255), max_w=70, align='center', shadow=False)
    im.alpha_composite(ns, (int(68 * UI - ns.width / 2), int((h - ns.height) / 2)))
    ty = int(28 * UI) if ds else int((h - ts.height) / 2)
    im.alpha_composite(ts, (int(128 * UI), ty))
    if ds:
        im.alpha_composite(ds, (int(128 * UI), ty + ts.height + int(10 * UI)))
    return with_shadow(im, blur=18, off=(0, 12), alpha=0.22, pad=34)


def make_cursor(size=72):
    """Crisp pointer arrow cursor for tutorial clicks."""
    s = int(size); c = C(s, s, 2)
    pts = [(6, 4), (6, s * 0.78), (s * 0.28, s * 0.58), (s * 0.44, s * 0.90),
           (s * 0.56, s * 0.84), (s * 0.40, s * 0.52), (s * 0.72, s * 0.52)]
    c.poly(pts, (255, 255, 255, 255))
    c.line(pts + [pts[0]], (15, 23, 42, 255), max(3, int(s * 0.06)))
    return with_shadow(c.out(), blur=8, off=(3, 6), alpha=0.35, pad=16)


def make_click_ripple(p, max_r=90, color=(37, 99, 235)):
    """Expanding ring when cursor clicks (p in 0..1)."""
    p = clamp(p); s = int(max_r * 2 + 20)
    c = C(s, s, 2)
    r = max(4, max_r * ease_out(p))
    al = int(255 * (1.0 - p))
    c.ell(s / 2, s / 2, r, r, (0, 0, 0, 0), outline=color + (al,), width=max(3, int(8 * (1 - p * 0.5))))
    return c.out()


def make_keycap(label='Ctrl', size=90):
    """3D-style keyboard keycap badge."""
    ts = text_sprite(label, int(size * 0.36), (30, 41, 59), max_w=int(size * 2.5), align='center', shadow=False)
    w = max(int(size), ts.width + int(size * 0.55)); h = int(size)
    c = C(w + 8, h + 14, 2)
    c.rrect(4, 10, w + 4, h + 10, int(size * 0.18), (148, 163, 184, 255))
    c.rrect(4, 4, w + 4, h, int(size * 0.18), (248, 250, 252, 255), outline=(203, 213, 225, 255), width=3)
    im = c.out()
    im.alpha_composite(ts, (int(4 + (w - ts.width) / 2), int(4 + (h - ts.height) / 2)))
    return with_shadow(im, blur=10, off=(0, 8), alpha=0.25, pad=18)


def make_highlight_ring(w, h, color=(244, 63, 94), pulse=0.0):
    """Pulsing callout rectangle to spotlight a UI button/control."""
    pad = 16; c = C(w + pad * 2, h + pad * 2, 2)
    lw = int((6 + 2 * math.sin(pulse * 6)) * UI)
    c.rrect(pad, pad, w + pad, h + pad, int(18 * UI), (0, 0, 0, 0), outline=color + (235,), width=max(4, lw))
    return c.out()


def make_progress_bar(w, p, h=22, bg=(226, 232, 240), fg=(37, 99, 235)):
    """Horizontal step/video progress bar (p in 0..1)."""
    p = clamp(p); c = C(w, h, 2)
    c.rrect(0, 0, w, h, h // 2, bg + (255,))
    fw = max(h, int(w * p))
    if p > 0.005:
        c.rrect(0, 0, fw, h, h // 2, fg + (255,))
    return c.out()
