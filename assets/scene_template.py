"""Universal Scene Template — Gemini Universal Video Studio.
Import only the prop modules your genre needs; build static sprites in __init__."""
import math
from vc_core import *
from vc_scene import *
import vc_props as P
import vc_charts as CH
import vc_comedy as CM
import vc_robotics as RB
import vc_tutorial as TU
import vc_edu as ED


class Scene01_Hook(Scene):
    text = 'এখানে প্রথম সিনের শিরোনাম'
    plate_grad = ((14, 132, 94), (5, 84, 64))

    def __init__(self):
        super().__init__()
        self.bg = vgrad(W, H, [(0, (240, 249, 255)), (1, (224, 242, 254))]).convert('RGB')
        self.hero = ED.make_lightbulb(int(340 * UI), lit=1.0)

    def render(self, tl):
        fr = self.bg.copy().convert('RGBA')
        q = ease_back((tl - 0.2) / 0.7, 1.4)
        if q > 0.02:
            sp = fade(rs(self.hero, q), clamp(q))
            y = int(H * 0.48 + 8 * UI * math.sin(tl * 2.0))
            blit(fr, sp, W // 2 - sp.width // 2, y - sp.height // 2, sub=True)
        self.plate_draw(fr, tl)
        return zoom_img(fr.convert('RGB'), lerp(1.0, 1.05, self.tn(tl)), W / 2, H / 2)


# List one Scene subclass per cue in project.json / input.srt
SCENES = [Scene01_Hook]
