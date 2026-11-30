"""15-Second Funny Reel Example: Monday Morning Office POV (Bangla)."""
import math
from vc_core import *
from vc_scene import *
import vc_comedy as CM


class Scene01_Expectation(Scene):
    text = 'রবিবার রাতে প্ল্যান'
    plate_grad = ((244, 42, 65), (190, 24, 52))

    def __init__(self):
        super().__init__()
        self.bg = vgrad(W, H, [(0, (255, 251, 235)), (1, (254, 240, 138))]).convert('RGB')
        self.badge = CM.make_meme_badge('POV: আগামীকাল সকাল ৬টায় উঠব!', bg=(139, 92, 246))
        self.face = CM.make_cartoon_face(int(360 * UI), mood='cool')
        self.bubble = CM.make_speech_bubble('কাল একদম সুপার প্রোডাক্টিভ হব!', tail='left')

    def render(self, tl):
        fr = self.bg.copy().convert('RGBA')
        q1 = ease_back((tl - 0.2) / 0.5, 1.5)
        if q1 > 0.02:
            sp = fade(rs(self.face, q1), clamp(q1))
            y = int(H * 0.56 + 10 * UI * math.sin(tl * 3.5))
            blit(fr, sp, W // 2 - sp.width // 2, y - sp.height // 2, sub=True)
        q2 = ease_back((tl - 0.6) / 0.5, 1.4)
        if q2 > 0.02:
            b = fade(rs(self.bubble, q2), clamp(q2))
            blit(fr, b, W // 2 - b.width // 2, int(H * 0.30), sub=True)
        q3 = ease_out((tl - 1.1) / 0.45)
        if q3 > 0.02:
            blit(fr, fade(self.badge, q3), W // 2 - self.badge.width // 2, int(H * 0.72), sub=True)
        self.plate_draw(fr, tl)
        return zoom_img(fr.convert('RGB'), lerp(1.0, 1.06, self.tn(tl)), W / 2, H / 2)


class Scene02_AlarmShock(Scene):
    text = 'সোমবার সকাল ৮টা ৫৯!'
    plate_grad = ((234, 88, 12), (194, 65, 12))

    def __init__(self):
        super().__init__()
        self.bg = vgrad(W, H, [(0, (255, 237, 213)), (1, (254, 202, 202))]).convert('RGB')
        self.burst = CM.make_comic_burst(int(520 * UI), label='অ্যালার্ম?!')
        self.face = CM.make_cartoon_face(int(370 * UI), mood='shocked')

    def render(self, tl):
        fr = self.bg.copy().convert('RGBA')
        qb = ease_back((tl - 0.15) / 0.45, 1.8)
        if qb > 0.02:
            sp = rs(self.burst, qb)
            blit(fr, sp, W // 2 - sp.width // 2, int(H * 0.36) - sp.height // 2, sub=True)
        qf = ease_back((tl - 0.45) / 0.45, 1.6)
        if qf > 0.02:
            sx = 1.0 + 0.06 * math.sin(tl * 16)
            f = CM.squash_stretch(rs(self.face, qf), sx, 1.0 / sx)
            blit(fr, f, W // 2 - f.width // 2, int(H * 0.62) - f.height // 2, sub=True)
        self.plate_draw(fr, tl)
        out = zoom_img(fr.convert('RGB'), lerp(1.0, 1.10, self.tn(tl)), W / 2, H / 2)
        return CM.punch_shake(out, tl, start=0.3, dur=0.45, amp=22)


class Scene03_Reality(Scene):
    text = 'বসের সামনে আমি...'
    plate_grad = ((16, 185, 129), (5, 150, 105))

    def __init__(self):
        super().__init__()
        self.bg = vgrad(W, H, [(0, (236, 253, 245)), (1, (209, 250, 229))]).convert('RGB')
        self.face = CM.make_cartoon_face(int(360 * UI), mood='sweat')
        self.bubble = CM.make_speech_bubble('স্যার, রাস্তায় প্রচুর জ্যাম ছিল!', tail='right')
        self.badge = CM.make_meme_badge('শেয়ার করো বন্ধুকে!', bg=(244, 42, 65))

    def render(self, tl):
        fr = self.bg.copy().convert('RGBA')
        q1 = ease_back((tl - 0.2) / 0.5, 1.5)
        if q1 > 0.02:
            f = fade(rs(self.face, q1), clamp(q1))
            blit(fr, f, W // 2 - f.width // 2, int(H * 0.54) - f.height // 2, sub=True)
        q2 = ease_back((tl - 0.7) / 0.5, 1.4)
        if q2 > 0.02:
            b = fade(rs(self.bubble, q2), clamp(q2))
            blit(fr, b, W // 2 - b.width // 2, int(H * 0.28), sub=True)
        q3 = ease_back((tl - 2.0) / 0.5, 1.5)
        if q3 > 0.02:
            bd = fade(rs(self.badge, q3), clamp(q3))
            blit(fr, bd, W // 2 - bd.width // 2, int(H * 0.72), sub=True)
        self.plate_draw(fr, tl)
        return zoom_img(fr.convert('RGB'), lerp(1.0, 1.05, self.tn(tl)), W / 2, H / 2)


SCENES = [Scene01_Expectation, Scene02_AlarmShock, Scene03_Reality]
