"""Generate the 1080x1920 vertical JPG thumbnail for Constitution Episode 22 (Article 19).
Uses ONLY visuals from this video (s6_people_walking_forward_hero.jpg + extracted gold-embossed
'সংবিধান' Constitution book from s1_constitution_book_hero.jpg — zero external images)."""
import os
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

PROJ = Path(__file__).resolve().parent
STUDIO = PROJ.parent.parent
sys.path.insert(0, str(STUDIO / "scripts" / "engine"))

FONT_PATH = STUDIO / "assets" / "fonts" / "HindSiliguri-Bold.ttf"
OUT_COPY = PROJ / "out" / "constitution_ep22_article19_thumbnail.jpg"
OUT_FINAL_NAME = "অনুচ্ছেদ উনিশ, সবার জন্য সমান সুযোগ (থাম্বনেইল).jpg"
OUT_FINAL = Path(r"d:\video-generate\final-output") / OUT_FINAL_NAME

W, H = 1080, 1920
SS = 2


def get_font(sz):
    try:
        return ImageFont.truetype(str(FONT_PATH), int(round(sz)), layout_engine=ImageFont.Layout.RAQM)
    except Exception:
        return ImageFont.truetype(str(FONT_PATH), int(round(sz)))


def render_outlined_text(text, font_sz, fill_rgb, outline_px=14, outline_rgb=(6, 16, 12),
                         shadow_off=(0, 14), shadow_blur=20, shadow_alpha=0.72):
    """2x supersampled Bangla text with exact Euclidean circular outer outline (zero conjunct artifacts)."""
    pad = (outline_px + shadow_blur + max(abs(shadow_off[0]), abs(shadow_off[1])) + 18) * SS
    f = get_font(font_sz * SS)
    tmp = Image.new("RGBA", (10, 10), (0, 0, 0, 0))
    td = ImageDraw.Draw(tmp)
    bbox = td.textbbox((0, 0), text, font=f)
    tw = bbox[2] - bbox[0]
    th = bbox[3] - bbox[1]
    cw = tw + 2 * pad
    ch = th + 2 * pad

    mask_im = Image.new("L", (cw, ch), 0)
    md = ImageDraw.Draw(mask_im)
    md.text((pad - bbox[0], pad - bbox[1]), text, font=f, fill=255)

    arr = np.asarray(mask_im, dtype=np.float32) / 255.0
    r = int(round(outline_px * SS))
    if r > 0:
        fg = arr >= 0.45
        INF = 1e9
        dt = np.where(fg, 0.0, INF).astype(np.float32)

        def edt1d(f_arr):
            out = f_arr.copy()
            for k in range(1, r + 3):
                k2 = float(k * k)
                up = np.empty_like(f_arr)
                up[:-k] = f_arr[k:] + k2
                up[-k:] = INF
                dn = np.empty_like(f_arr)
                dn[k:] = f_arr[:-k] + k2
                dn[:k] = INF
                np.minimum(out, up, out=out)
                np.minimum(out, dn, out=out)
            return out

        dt = edt1d(dt)
        dt = edt1d(dt.T).T
        dist = np.sqrt(dt)
        out_alpha = np.clip((r + 0.8 - dist) / 1.6, 0.0, 1.0)
        out_alpha = np.maximum(out_alpha, arr)
    else:
        out_alpha = arr

    out_mask = Image.fromarray(np.clip(out_alpha * 255.0, 0, 255).astype(np.uint8), mode="L")
    canvas = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))

    if shadow_alpha > 0:
        sh_mask = out_mask.filter(ImageFilter.GaussianBlur(shadow_blur * SS))
        sh_a = sh_mask.point(lambda v: int(v * shadow_alpha))
        sh_layer = Image.new("RGBA", (cw, ch), (0, 0, 0, 255))
        sh_layer.putalpha(sh_a)
        canvas.alpha_composite(sh_layer, (int(shadow_off[0] * SS), int(shadow_off[1] * SS)))

    if r > 0:
        ol_layer = Image.new("RGBA", (cw, ch), outline_rgb + (255,))
        ol_layer.putalpha(out_mask)
        canvas.alpha_composite(ol_layer, (0, 0))

    fill_layer = Image.new("RGBA", (cw, ch), fill_rgb + (255,))
    fill_layer.putalpha(mask_im)
    canvas.alpha_composite(fill_layer, (0, 0))

    res = canvas.resize((cw // SS, ch // SS), Image.Resampling.LANCZOS)
    return res, (tw // SS, th // SS, pad // SS)


def draw_rounded_box(w, h, radius, fill_top, fill_bot, outline_col=None, outline_w=3.2):
    im = Image.new("RGBA", (w * SS, h * SS), (0, 0, 0, 0))
    y = np.linspace(0.0, 1.0, h * SS, dtype=np.float32)[:, None]
    c0 = np.array(fill_top, dtype=np.float32)
    c1 = np.array(fill_bot, dtype=np.float32)
    grad = (c0 * (1.0 - y) + c1 * y).astype(np.uint8)
    grad_full = np.broadcast_to(grad[:, None, :], (h * SS, w * SS, 4)).copy()
    grad_im = Image.fromarray(grad_full, mode="RGBA")

    mask = Image.new("L", (w * SS, h * SS), 0)
    md = ImageDraw.Draw(mask)
    md.rounded_rectangle([4, 4, w * SS - 5, h * SS - 5], radius=int(radius * SS), fill=255)
    grad_im.putalpha(Image.fromarray(
        ((np.asarray(grad_im.getchannel("A"), dtype=np.float32) *
          np.asarray(mask, dtype=np.float32)) / 255.0).astype(np.uint8),
        mode="L",
    ))
    im.alpha_composite(grad_im)
    if outline_col is not None:
        d = ImageDraw.Draw(im)
        d.rounded_rectangle(
            [4, 4, w * SS - 5, h * SS - 5],
            radius=int(radius * SS),
            outline=outline_col,
            width=int(round(outline_w * SS)),
        )
    return im.resize((w, h), Image.Resampling.LANCZOS)


def build_thumbnail():
    os.environ["VC_W"], os.environ["VC_H"], os.environ["VC_FPS"] = "1080", "1920", "30"
    os.environ["VC_FONT"] = str(FONT_PATH)
    sys.path.insert(0, str(PROJ))
    import scenes as sc
    from vc_core import blit, fade, glow
    from vc_scene import rays_sprite

    # 1) Hero visual from Scene 6: diverse smiling Bangladeshi people walking forward together in golden morning light
    s6_raw = Image.open(PROJ / "assets" / "s6_people_walking_forward_hero.jpg").convert("RGB").resize((W, H), Image.Resampling.LANCZOS)
    s6_raw = ImageEnhance.Brightness(s6_raw).enhance(1.06)
    s6_raw = ImageEnhance.Contrast(s6_raw).enhance(1.08)
    s6_raw = ImageEnhance.Color(s6_raw).enhance(1.10)
    s6_raw = s6_raw.filter(ImageFilter.UnsharpMask(radius=1.2, percent=110, threshold=3))

    # 2) Subtle deep-emerald blurred lower backdrop derived from Scene 2 sunlit trees (100% from this video)
    s2_raw = Image.open(PROJ / "assets" / "s2_people_moving_forward.jpg").convert("RGB").resize((W, H), Image.Resampling.LANCZOS)
    bg_blur = s2_raw.filter(ImageFilter.GaussianBlur(radius=30))
    bg_arr = np.asarray(bg_blur, dtype=np.float32)
    bg_arr *= np.array([0.14, 0.27, 0.21], dtype=np.float32)
    canvas = Image.fromarray(np.clip(bg_arr, 0, 255).astype(np.uint8), mode="RGB").convert("RGBA")

    # 3) Shift Scene 6 upward by 240px so the 5 smiling people sit powerfully in the upper-middle hero area
    # (heads at y≈640–720, bodies down to y≈1240), leaving generous dramatic space for the big Bangla headline below!
    top_h = 1520
    crop_y0 = 240
    hero_shifted = s6_raw.crop((0, crop_y0, W, min(H, crop_y0 + top_h))).convert("RGBA")
    if hero_shifted.height < top_h:
        pad_im = Image.new("RGBA", (W, top_h), (6, 24, 18, 255))
        pad_im.paste(hero_shifted, (0, 0))
        hero_shifted = pad_im

    # Smooth feather into lower deep-emerald backdrop (y = 1170..1490)
    mask_y = np.ones((top_h, 1), dtype=np.float32)
    fade_start = 1170
    t = np.linspace(0.0, 1.0, top_h - fade_start, dtype=np.float32)[:, None]
    mask_y[fade_start:] = 1.0 - (t * t * (3.0 - 2.0 * t))
    top_mask = Image.fromarray(
        np.broadcast_to((mask_y * 255.0).astype(np.uint8), (top_h, W)).copy(),
        mode="L",
    )
    hero_shifted.putalpha(top_mask)
    canvas.alpha_composite(hero_shifted, (0, 0))

    # 4) Composite our photorealistic AI gold-embossed 'সংবিধান' Constitution book (from Scene 1)
    # cleanly on the sunlit left beside the walking people — luminous, unmistakable, zero face overlap!
    book_sp = sc.extract_hero_book_sprite(target_w=352)
    bx, by = 186, 945
    b_glow = glow(620, 620, 310, 310, 290, (255, 240, 170), 0.78, 1.45)
    b_rays = rays_sprite(760, 16, 36, (255, 244, 192), 3.4, 12)
    blit(canvas, fade(b_glow, 0.72), bx - 310, by - 310)
    blit(canvas, fade(b_rays, 0.42), bx - 380, by - 380)
    blit(canvas, book_sp, bx - book_sp.width // 2, by - book_sp.height // 2)

    # Light top scrim for badge + clean rich lower dark-emerald wash for maximum headline punch
    y_norm = np.linspace(0.0, 1.0, H, dtype=np.float32)[:, None]
    wash_a = np.zeros((H, 1), dtype=np.float32)
    top_m = y_norm < 0.13
    wash_a[top_m] = (1.0 - y_norm[top_m] / 0.13) * 86.0
    bot_m = y_norm >= 0.59
    tb = np.clip((y_norm[bot_m] - 0.59) / 0.17, 0.0, 1.0)
    wash_a[bot_m] = (tb * tb * (3.0 - 2.0 * tb)) * 196.0
    wash = np.zeros((H, W, 4), dtype=np.uint8)
    wash[:, :, 0] = 5
    wash[:, :, 1] = 22
    wash[:, :, 2] = 15
    wash[:, :, 3] = np.broadcast_to(wash_a.astype(np.uint8), (H, W))
    canvas.alpha_composite(Image.fromarray(wash, mode="RGBA"))

    # Warm sunlit golden glow behind the main headline
    glow_im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow_im)
    gd.ellipse([90, 1280, W - 90, 1760], fill=(255, 212, 88, 40))
    glow_im = glow_im.filter(ImageFilter.GaussianBlur(85))
    canvas.alpha_composite(glow_im)

    # 5) Small Top Badge: "৬০ সেকেন্ডে সংবিধান | অনুচ্ছেদ ১৯"
    badge_text = "৬০ সেকেন্ডে সংবিধান  |  অনুচ্ছেদ ১৯"
    badge_w, badge_h = 846, 92
    badge_box = draw_rounded_box(
        badge_w, badge_h, radius=46,
        fill_top=(12, 146, 96, 248),
        fill_bot=(5, 84, 56, 250),
        outline_col=(255, 226, 134, 244),
        outline_w=3.5,
    )
    b_sh = Image.new("RGBA", (badge_w + 40, badge_h + 40), (0, 0, 0, 0))
    b_sh_a = badge_box.getchannel("A").point(lambda v: int(v * 0.52))
    b_sh_tmp = Image.new("RGBA", (badge_w, badge_h), (0, 0, 0, 255))
    b_sh_tmp.putalpha(b_sh_a)
    b_sh.paste(b_sh_tmp, (20, 26))
    b_sh = b_sh.filter(ImageFilter.GaussianBlur(14))
    bgx = (W - badge_w) // 2
    bgy = 62
    canvas.alpha_composite(b_sh, (bgx - 20, bgy - 20))
    canvas.alpha_composite(badge_box, (bgx, bgy))

    bt_im, (btw, bth, bpad) = render_outlined_text(
        badge_text, font_sz=40, fill_rgb=(255, 255, 255),
        outline_px=3, outline_rgb=(4, 42, 28),
        shadow_off=(0, 3), shadow_blur=4, shadow_alpha=0.42,
    )
    canvas.alpha_composite(
        bt_im,
        (bgx + (badge_w - btw) // 2 - bpad, bgy + (badge_h - bth) // 2 - bpad - 2),
    )

    # 6) Big Bold Bangla Headline: "সবার জন্য সমান সুযোগ"
    l1_txt = "সবার জন্য"
    l2_txt = "সমান সুযোগ"

    sz1 = 148
    while get_font(sz1).getlength(l1_txt) > W - 92 and sz1 > 92:
        sz1 -= 2
    sz2 = 152
    while get_font(sz2).getlength(l2_txt) > W - 92 and sz2 > 92:
        sz2 -= 2

    line1_im, (w1, h1, pad1) = render_outlined_text(
        l1_txt, font_sz=sz1, fill_rgb=(255, 224, 52),
        outline_px=15, outline_rgb=(5, 18, 12),
        shadow_off=(0, 12), shadow_blur=18, shadow_alpha=0.78,
    )
    y_line1 = 1320
    canvas.alpha_composite(line1_im, ((W - w1) // 2 - pad1, y_line1 - pad1))

    line2_im, (w2, h2, pad2) = render_outlined_text(
        l2_txt, font_sz=sz2, fill_rgb=(255, 255, 255),
        outline_px=16, outline_rgb=(5, 18, 12),
        shadow_off=(0, 14), shadow_blur=20, shadow_alpha=0.80,
    )
    y_line2 = y_line1 + h1 + 24
    canvas.alpha_composite(line2_im, ((W - w2) // 2 - pad2, y_line2 - pad2))

    # Clean golden accent bar beneath the headline
    div_y = y_line2 + h2 + 48
    div_im = Image.new("RGBA", (W, 14), (0, 0, 0, 0))
    dd = ImageDraw.Draw(div_im)
    dd.rounded_rectangle([W // 2 - 240, 3, W // 2 + 240, 10], radius=4, fill=(255, 220, 78, 236))
    canvas.alpha_composite(div_im, (0, div_y))

    OUT_COPY.parent.mkdir(parents=True, exist_ok=True)
    OUT_FINAL.parent.mkdir(parents=True, exist_ok=True)
    final_rgb = canvas.convert("RGB")
    final_rgb.save(OUT_COPY, format="JPEG", quality=95, subsampling=0, optimize=True)
    final_rgb.save(OUT_FINAL, format="JPEG", quality=95, subsampling=0, optimize=True)
    print(f"Saved thumbnail -> {OUT_COPY} ({final_rgb.size}, {OUT_COPY.stat().st_size:,} bytes)")
    print(f"Saved final copy -> {OUT_FINAL}")


if __name__ == "__main__":
    build_thumbnail()
