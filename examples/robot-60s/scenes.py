"""60-Second Robotic / AI Explainer Example (Bangla, Dark Neon HUD)."""
import math
from vc_core import *
from vc_scene import *
import vc_robotics as RB


class Scene01_RobotBoot(Scene):
    text = 'ভবিষ্যতের এআই রোবট'
    plate_grad = ((14, 116, 144), (15, 23, 42))

    def __init__(self):
        super().__init__()
        self.bg = RB.make_circuit_bg(seed=11)
        self.hud = RB.make_hud_frame(label='UNIT-09 // BOOTING')
        self.bot = RB.make_robot(int(560 * UI), mood='normal')
        self.card = RB.make_holo_card(int(760 * UI), int(180 * UI), 'AI CORE ONLINE', 'স্বয়ংক্রিয়ভাবে শিখতে ও সিদ্ধান্ত নিতে সক্ষম')

    def render(self, tl):
        fr = self.bg.copy().convert('RGBA')
        q = ease_back((tl - 0.3) / 0.8, 1.3)
        if q > 0.02:
            sp = fade(rs(self.bot, q), clamp(q))
            y = int(H * 0.48 + 12 * UI * math.sin(tl * 2.2))
            blit(fr, sp, W // 2 - sp.width // 2, y - sp.height // 2, sub=True)
        qc = ease_out((tl - 1.6) / 0.7)
        if qc > 0.02:
            blit(fr, fade(self.card, qc), W // 2 - self.card.width // 2, int(H * 0.69), sub=True)
        blit(fr, self.hud, 0, 0)
        self.plate_draw(fr, tl)
        return zoom_img(fr.convert('RGB'), lerp(1.0, 1.05, self.tn(tl)), W / 2, H / 2)


class Scene02_NeuralBrain(Scene):
    text = 'নিউরাল নেটওয়ার্ক কীভাবে ভাবে?'
    plate_grad = ((79, 70, 229), (30, 27, 75))

    def __init__(self):
        super().__init__()
        self.bg = RB.make_circuit_bg(seed=22)
        self.hud = RB.make_hud_frame(label='NEURAL // 128B PARAMS')
        self.card = RB.make_holo_card(int(780 * UI), int(185 * UI), 'ডিপ লার্নিং', 'লক্ষ লক্ষ ডেটা থেকে প্যাটার্ন চিনে নেয়')

    def render(self, tl):
        fr = self.bg.copy().convert('RGBA')
        nn = RB.make_neural_net(int(820 * UI), int(480 * UI), layers=(3, 5, 5, 2), pulse=(tl * 0.45) % 1.0)
        blit(fr, nn, W // 2 - nn.width // 2, int(H * 0.30), sub=True)
        qc = ease_out((tl - 1.2) / 0.7)
        if qc > 0.02:
            blit(fr, fade(self.card, qc), W // 2 - self.card.width // 2, int(H * 0.65), sub=True)
        blit(fr, self.hud, 0, 0)
        self.plate_draw(fr, tl)
        return zoom_img(fr.convert('RGB'), lerp(1.0, 1.05, self.tn(tl)), W / 2, H / 2)


class Scene03_RadarScan(Scene):
    text = 'সেন্সর ও ভিশন স্ক্যান'
    plate_grad = ((14, 116, 144), (15, 23, 42))

    def __init__(self):
        super().__init__()
        self.bg = RB.make_circuit_bg(seed=33)
        self.hud = RB.make_hud_frame(label='LIDAR // 360 SCAN')
        self.card = RB.make_holo_card(int(780 * UI), int(185 * UI), 'রিয়েল-টাইম ভিশন', 'চারপাশের বস্তু ও বাধা মুহূর্তেই শনাক্ত করে')

    def render(self, tl):
        fr = self.bg.copy().convert('RGBA')
        rad = RB.make_radar(int(500 * UI), angle_deg=tl * 110)
        blit(fr, rad, W // 2 - rad.width // 2, int(H * 0.29), sub=True)
        qc = ease_out((tl - 1.2) / 0.7)
        if qc > 0.02:
            blit(fr, fade(self.card, qc), W // 2 - self.card.width // 2, int(H * 0.66), sub=True)
        blit(fr, self.hud, 0, 0)
        self.plate_draw(fr, tl)
        return zoom_img(fr.convert('RGB'), lerp(1.0, 1.05, self.tn(tl)), W / 2, H / 2)


class Scene04_FutureTogether(Scene):
    text = 'মানুষ ও রোবটের আগামী'
    plate_grad = ((190, 24, 93), (49, 16, 66))

    def __init__(self):
        super().__init__()
        self.bg = RB.make_circuit_bg(seed=44)
        self.hud = RB.make_hud_frame(label='STATUS // READY')
        self.bot = RB.make_robot(int(520 * UI), mood='happy', accent=(244, 114, 182), eye_color=(244, 114, 182))
        self.card = RB.make_holo_card(int(780 * UI), int(185 * UI), 'আরও জানতে ফলো করুন', 'আগামী পর্বে: হিউম্যানয়েড রোবট!', accent=(244, 114, 182))

    def render(self, tl):
        fr = self.bg.copy().convert('RGBA')
        q = ease_back((tl - 0.25) / 0.7, 1.4)
        if q > 0.02:
            sp = fade(rs(self.bot, q), clamp(q))
            y = int(H * 0.47 + 10 * UI * math.sin(tl * 2.5))
            blit(fr, sp, W // 2 - sp.width // 2, y - sp.height // 2, sub=True)
        qc = ease_out((tl - 1.5) / 0.7)
        if qc > 0.02:
            blit(fr, fade(self.card, qc), W // 2 - self.card.width // 2, int(H * 0.68), sub=True)
        blit(fr, self.hud, 0, 0)
        self.plate_draw(fr, tl)
        return zoom_img(fr.convert('RGB'), lerp(1.0, 1.05, self.tn(tl)), W / 2, H / 2)


SCENES = [Scene01_RobotBoot, Scene02_NeuralBrain, Scene03_RadarScan, Scene04_FutureTogether]
