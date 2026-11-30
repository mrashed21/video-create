"""90-Second Landscape (16:9) Tutorial Example: 3 Steps to Run a Python Video Studio."""
import math
from vc_core import *
from vc_scene import *
import vc_tutorial as TU
import vc_edu as ED


class Scene01_StepOverview(Scene):
    text = '৩ ধাপে ভিডিও বানান'
    plate_grad = ((37, 99, 235), (29, 78, 216))

    def __init__(self):
        super().__init__()
        self.bg = vgrad(W, H, [(0, (248, 250, 252)), (1, (219, 234, 254))]).convert('RGB')
        self.cards = [
            TU.make_step_card(to_bn_digits('1'), 'প্রোজেক্ট তৈরি করুন', 'gv.py init দিয়ে শুরু করুন', w=int(1100 * UI)),
            TU.make_step_card(to_bn_digits('2'), 'প্রিভিউ দেখে ঠিক করুন', 'gv.py preview দিয়ে ফ্রেম দেখুন', w=int(1100 * UI)),
            TU.make_step_card(to_bn_digits('3'), 'ফুল MP4 রেন্ডার করুন', 'gv.py all দিয়ে মিউজিকসহ ভিডিও পান', w=int(1100 * UI)),
        ]

    def render(self, tl):
        fr = self.bg.copy().convert('RGBA')
        for k, card in enumerate(self.cards):
            a = ease_out((tl - 0.5 - k * 0.7) / 0.6)
            if a > 0.02:
                x = int(W // 2 - card.width // 2 + (1 - a) * 180 * UI)
                y = int(H * 0.30 + k * 200 * UI)
                blit(fr, fade(card, a), x, y, sub=True)
        bar = TU.make_progress_bar(int(900 * UI), 0.33 * clamp(tl / 4.0))
        blit(fr, bar, W // 2 - bar.width // 2, int(H * 0.90))
        self.plate_draw(fr, tl)
        return fr.convert('RGB')


class Scene02_TerminalDemo(Scene):
    text = 'ধাপ ২: কমান্ড রান করুন'
    plate_grad = ((15, 23, 42), (30, 41, 59))

    def __init__(self):
        super().__init__()
        self.bg = vgrad(W, H, [(0, (241, 245, 249)), (1, (226, 232, 240))]).convert('RGB')
        self.term = TU.make_terminal_window(
            int(1280 * UI), int(560 * UI), title='Gemini Video CLI',
            lines=['$ python scripts/gv.py doctor', 'READY', '$ python scripts/gv.py all my_video', 'ALL DONE -> out/my_video.mp4']
        )
        self.cursor = TU.make_cursor(int(74 * UI))
        self.k_enter = TU.make_keycap('Enter', int(88 * UI))

    def render(self, tl):
        fr = self.bg.copy().convert('RGBA')
        q = ease_back((tl - 0.2) / 0.6, 1.3)
        if q > 0.02:
            sp = fade(rs(self.term, q), clamp(q))
            blit(fr, sp, W // 2 - sp.width // 2, int(H * 0.27), sub=True)
        p = ease_io((tl - 0.8) / 1.2)
        cx = int(lerp(W * 0.78, W * 0.48, p)); cy = int(lerp(H * 0.78, H * 0.56, p))
        if 2.0 <= tl <= 2.9:
            rip = TU.make_click_ripple((tl - 2.0) / 0.9)
            blit(fr, rip, cx - rip.width // 2, cy - rip.height // 2, sub=True)
        blit(fr, self.cursor, cx, cy, sub=True)
        blit(fr, self.k_enter, int(W * 0.80), int(H * 0.76), sub=True)
        bar = TU.make_progress_bar(int(900 * UI), 0.33 + 0.33 * clamp(tl / 4.0))
        blit(fr, bar, W // 2 - bar.width // 2, int(H * 0.90))
        self.plate_draw(fr, tl)
        return fr.convert('RGB')


class Scene03_DoneRecap(Scene):
    text = 'ভিডিও একদম রেডি!'
    plate_grad = ((22, 163, 74), (21, 128, 61))

    def __init__(self):
        super().__init__()
        self.bg = vgrad(W, H, [(0, (240, 253, 244)), (1, (220, 252, 231))]).convert('RGB')
        self.chk = ED.make_badge_check(int(260 * UI), ok=True)
        self.msg = text_sprite('১৫ সেকেন্ড থেকে ৫ মিনিট — সব ভিডিও একই ইঞ্জিনে!', int(52 * UI), (20, 83, 45), max_w=int(1300 * UI))

    def render(self, tl):
        fr = self.bg.copy().convert('RGBA')
        q = ease_back((tl - 0.25) / 0.65, 1.5)
        if q > 0.02:
            sp = fade(rs(self.chk, q), clamp(q))
            blit(fr, sp, W // 2 - sp.width // 2, int(H * 0.44) - sp.height // 2, sub=True)
        qm = ease_out((tl - 1.0) / 0.6)
        if qm > 0.02:
            blit(fr, fade(self.msg, qm), W // 2 - self.msg.width // 2, int(H * 0.64), sub=True)
        bar = TU.make_progress_bar(int(900 * UI), 0.66 + 0.34 * clamp(tl / 3.0), fg=(22, 163, 74))
        blit(fr, bar, W // 2 - bar.width // 2, int(H * 0.90))
        self.plate_draw(fr, tl)
        return fr.convert('RGB')


SCENES = [Scene01_StepOverview, Scene02_TerminalDemo, Scene03_DoneRecap]
