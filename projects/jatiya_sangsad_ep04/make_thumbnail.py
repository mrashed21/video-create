"""Generate the mandatory 1080x1920 vertical JPG thumbnail for Jatiya Sangsad Bhaban documentary."""
import math
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

PROJ = Path(__file__).resolve().parent
FONT_PATH = PROJ.parent.parent / "assets" / "fonts" / "HindSiliguri-Bold.ttf"
PHOTO_PATH = PROJ / "assets" / "parliament_main.jpg"
OUT_PATH = Path(r"d:\video-generate\final-output\বাংলাদেশের ৬৪ জেলা, পর্ব ৪, জাতীয় সংসদ ভবন, ঢাকা (থাম্বনেইল).jpg")
OUT_COPY = PROJ / "out" / "jatiya_sangsad_thumbnail_9x16.jpg"

W, H = 1080, 1920
SS = 2


def get_font(sz):
    try:
        return ImageFont.truetype(str(FONT_PATH), int(round(sz)), layout_engine=ImageFont.Layout.RAQM)
    except Exception:
        return ImageFont.truetype(str(FONT_PATH), int(round(sz)))


def render_outlined_text(text, font_sz, fill_rgb, outline_px=12, outline_rgb=(8, 10, 14),
                         shadow_off=(0, 12), shadow_blur=18, shadow_alpha=0.68):
    """Render Bangla text at 2x supersampling with exact Euclidean circular outer outline
    (zero internal Bangla conjunct/matra artifacts) plus soft drop shadow."""
    pad = (outline_px + shadow_blur + max(abs(shadow_off[0]), abs(shadow_off[1])) + 16) * SS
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


def draw_rounded_box(w, h, radius, fill_top, fill_bot, outline_col=None, outline_w=3.0):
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
    # Load REAL copyright-free Wikimedia Commons Jatiya Sangsad Bhaban main Wikipedia photo
    raw = Image.open(PHOTO_PATH).convert("RGB")
    vivid = ImageEnhance.Brightness(raw).enhance(1.06)
    vivid = ImageEnhance.Contrast(vivid).enhance(1.10)
    vivid = ImageEnhance.Color(vivid).enhance(1.10)
    vivid = vivid.filter(ImageFilter.UnsharpMask(radius=1.3, percent=120, threshold=3))

    # --- 1. Lower dark blurred background ---
    sc_full = max(W / vivid.width, H / vivid.height)
    bg_full = vivid.resize(
        (int(round(vivid.width * sc_full)), int(round(vivid.height * sc_full))),
        Image.Resampling.LANCZOS,
    )
    x0 = (bg_full.width - W) // 2
    y0 = (bg_full.height - H) // 2
    bg_blur = bg_full.crop((x0, y0, x0 + W, y0 + H)).filter(ImageFilter.GaussianBlur(radius=30))
    bg_arr = np.asarray(bg_blur, dtype=np.float32)
    # Rich deep architectural slate-charcoal tint so yellow & white Bangla hook explodes off screen
    bg_arr *= np.array([0.20, 0.22, 0.24], dtype=np.float32)
    bg_dark = Image.fromarray(np.clip(bg_arr, 0, 255).astype(np.uint8), mode="RGB").convert("RGBA")

    # --- 2. Upper half: REAL Jatiya Sangsad Bhaban photo, sharp & bright, showing full facade ---
    # Fit width generously so the iconic central octagonal block, circular & triangular cutouts,
    # white marble bands & green lawn all appear sharp and complete below the top red badge!
    sky_pad = 165
    photo_h = 885
    top_h = sky_pad + photo_h  # 1050
    # Slight gentle crop so the building spans wide & commanding across the 1080px width!
    sc_top = max(W / vivid.width, photo_h / vivid.height)
    tw_top = int(round(vivid.width * sc_top))
    th_top = int(round(vivid.height * sc_top))
    top_scaled = vivid.resize((tw_top, th_top), Image.Resampling.LANCZOS)
    tx0 = (tw_top - W) // 2
    ty0 = max(0, (th_top - photo_h) // 2)
    photo_crop = top_scaled.crop((tx0, ty0, tx0 + W, ty0 + photo_h))

    # Seamless column-wise sky extension at top (zero visible seam!)
    p_arr = np.asarray(photo_crop, dtype=np.float32)
    top_strip = Image.fromarray(np.clip(p_arr[:6, :, :].mean(axis=0, keepdims=True), 0, 255).astype(np.uint8))
    top_strip = top_strip.resize((max(8, W // 24), 1), Image.Resampling.BILINEAR).resize((W, 1), Image.Resampling.BICUBIC)
    top_row = np.asarray(top_strip, dtype=np.float32)[0]
    sky_top_col = np.clip(top_row * np.array([0.74, 0.80, 0.94], dtype=np.float32), 0, 255)
    t_sky = np.linspace(0.0, 1.0, sky_pad, dtype=np.float32)[:, None, None]
    sky_arr = np.clip(sky_top_col[None, :, :] * (1.0 - t_sky) + top_row[None, :, :] * t_sky, 0, 255).astype(np.uint8)

    top_combined = Image.new("RGB", (W, top_h))
    top_combined.paste(Image.fromarray(sky_arr, mode="RGB"), (0, 0))
    top_combined.paste(photo_crop, (0, sky_pad))
    top_arr = np.asarray(top_combined, dtype=np.float32)
    for dy in range(36):
        a = 0.5 - 0.5 * math.cos(math.pi * dy / 36.0)
        y_idx = sky_pad + dy
        top_arr[y_idx] = top_arr[y_idx] * (0.45 + 0.55 * a) + top_row * (0.55 * (1.0 - a))
    top_crop = Image.fromarray(np.clip(top_arr, 0, 255).astype(np.uint8), mode="RGB").convert("RGBA")

    # Smooth feather into lower dark blurred backdrop (y = 820..1050)
    mask_y = np.ones((top_h, 1), dtype=np.float32)
    fade_start = 820
    t = np.linspace(0.0, 1.0, top_h - fade_start, dtype=np.float32)[:, None]
    mask_y[fade_start:] = 1.0 - (t * t * (3.0 - 2.0 * t))
    top_mask = Image.fromarray(
        np.broadcast_to((mask_y * 255.0).astype(np.uint8), (top_h, W)).copy(),
        mode="L",
    )
    top_crop.putalpha(top_mask)

    canvas = bg_dark.copy()
    canvas.alpha_composite(top_crop, (0, 0))

    # Top badge scrim + rich dark wash for lower typography legibility
    y_norm = np.linspace(0.0, 1.0, H, dtype=np.float32)[:, None]
    wash_a = np.zeros((H, 1), dtype=np.float32)
    top_m = y_norm < 0.14
    wash_a[top_m] = (1.0 - y_norm[top_m] / 0.14) * 86.0
    bot_m = y_norm >= 0.43
    tb = np.clip((y_norm[bot_m] - 0.43) / 0.17, 0.0, 1.0)
    wash_a[bot_m] = (tb * tb * (3.0 - 2.0 * tb)) * 176.0
    wash = np.zeros((H, W, 4), dtype=np.uint8)
    wash[:, :, 0] = 8
    wash[:, :, 1] = 12
    wash[:, :, 2] = 16
    wash[:, :, 3] = np.broadcast_to(wash_a.astype(np.uint8), (H, W))
    canvas.alpha_composite(Image.fromarray(wash, mode="RGBA"))

    # Subtle golden architectural glow behind the main hook text
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse([110, 920, W - 110, 1380], fill=(255, 198, 92, 34))
    glow = glow.filter(ImageFilter.GaussianBlur(85))
    canvas.alpha_composite(glow)

    # --- 3. Top Red Rounded Badge: বাংলাদেশের ৬৪ জেলা | ঢাকা ---
    badge_text = "বাংলাদেশের ৬৪ জেলা  |  ঢাকা"
    badge_w, badge_h = 770, 96
    badge_box = draw_rounded_box(
        badge_w, badge_h, radius=48,
        fill_top=(234, 38, 60, 248),
        fill_bot=(186, 18, 40, 250),
        outline_col=(255, 224, 140, 235),
        outline_w=3.5,
    )
    b_sh = Image.new("RGBA", (badge_w + 40, badge_h + 40), (0, 0, 0, 0))
    b_sh_a = badge_box.getchannel("A").point(lambda v: int(v * 0.55))
    b_sh_tmp = Image.new("RGBA", (badge_w, badge_h), (0, 0, 0, 255))
    b_sh_tmp.putalpha(b_sh_a)
    b_sh.paste(b_sh_tmp, (20, 28))
    b_sh = b_sh.filter(ImageFilter.GaussianBlur(14))
    bx = (W - badge_w) // 2
    by = 62
    canvas.alpha_composite(b_sh, (bx - 20, by - 20))
    canvas.alpha_composite(badge_box, (bx, by))

    bt_im, (btw, bth, bpad) = render_outlined_text(
        badge_text, font_sz=44, fill_rgb=(255, 255, 255),
        outline_px=3, outline_rgb=(90, 8, 18),
        shadow_off=(0, 3), shadow_blur=4, shadow_alpha=0.45,
    )
    canvas.alpha_composite(
        bt_im,
        (bx + (badge_w - btw) // 2 - bpad, by + (badge_h - bth) // 2 - bpad - 2),
    )

    # --- 4. Main Hook Text (VERY BIG, BOLD, CENTERED): একুশ (Yellow) / বছর! (White) ---
    line1_im, (w1, h1, pad1) = render_outlined_text(
        "একুশ", font_sz=210, fill_rgb=(255, 218, 40),
        outline_px=16, outline_rgb=(8, 10, 14),
        shadow_off=(0, 14), shadow_blur=20, shadow_alpha=0.74,
    )
    y_line1 = 918
    canvas.alpha_composite(line1_im, ((W - w1) // 2 - pad1, y_line1 - pad1))

    line2_im, (w2, h2, pad2) = render_outlined_text(
        "বছর!", font_sz=214, fill_rgb=(255, 255, 255),
        outline_px=16, outline_rgb=(8, 10, 14),
        shadow_off=(0, 14), shadow_blur=22, shadow_alpha=0.76,
    )
    y_line2 = y_line1 + h1 + 14
    canvas.alpha_composite(line2_im, ((W - w2) // 2 - pad2, y_line2 - pad2))

    # Gold architectural divider bar
    div_y = y_line2 + h2 + 40
    div_im = Image.new("RGBA", (W, 12), (0, 0, 0, 0))
    dd = ImageDraw.Draw(div_im)
    dd.rounded_rectangle([W // 2 - 220, 3, W // 2 + 220, 9], radius=3, fill=(255, 214, 68, 224))
    canvas.alpha_composite(div_im, (0, div_y))

    # --- 5. Below that, WHITE BOLD TEXT: জাতীয় সংসদ ভবন ---
    sub1_im, (ws1, hs1, pads1) = render_outlined_text(
        "জাতীয় সংসদ ভবন", font_sz=92, fill_rgb=(255, 255, 255),
        outline_px=8, outline_rgb=(8, 10, 14),
        shadow_off=(0, 8), shadow_blur=14, shadow_alpha=0.66,
    )
    y_sub1 = div_y + 38
    canvas.alpha_composite(sub1_im, ((W - ws1) // 2 - pads1, y_sub1 - pads1))

    # --- 6. Below that, SMALLER YELLOW TEXT: ১৯৬৪–১৯৮২ সালে তৈরি | লুই কানের স্থাপত্য ---
    sub2_im, (ws2, hs2, pads2) = render_outlined_text(
        "১৯৬৪–১৯৮২ সালে তৈরি  |  লুই কানের স্থাপত্য", font_sz=45, fill_rgb=(255, 220, 56),
        outline_px=5, outline_rgb=(8, 10, 14),
        shadow_off=(0, 6), shadow_blur=10, shadow_alpha=0.62,
    )
    y_sub2 = y_sub1 + hs1 + 36
    canvas.alpha_composite(sub2_im, ((W - ws2) // 2 - pads2, y_sub2 - pads2))

    # --- 7. Bottom Black Rounded Strip with White Text: কমেন্টে লিখুন, কোন জেলা জানতে চান? ---
    strip_w, strip_h = 964, 108
    strip_box = draw_rounded_box(
        strip_w, strip_h, radius=54,
        fill_top=(14, 18, 24, 246),
        fill_bot=(6, 8, 12, 250),
        outline_col=(255, 218, 68, 215),
        outline_w=3.2,
    )
    sx = (W - strip_w) // 2
    sy = 1712
    s_sh = Image.new("RGBA", (strip_w + 40, strip_h + 40), (0, 0, 0, 0))
    s_sh_a = strip_box.getchannel("A").point(lambda v: int(v * 0.6))
    s_sh_tmp = Image.new("RGBA", (strip_w, strip_h), (0, 0, 0, 255))
    s_sh_tmp.putalpha(s_sh_a)
    s_sh.paste(s_sh_tmp, (20, 26))
    s_sh = s_sh.filter(ImageFilter.GaussianBlur(14))
    canvas.alpha_composite(s_sh, (sx - 20, sy - 20))
    canvas.alpha_composite(strip_box, (sx, sy))

    st_im, (stw, sth, spad) = render_outlined_text(
        "কমেন্টে লিখুন, কোন জেলা জানতে চান?", font_sz=44, fill_rgb=(255, 255, 255),
        outline_px=2, outline_rgb=(0, 0, 0),
        shadow_off=(0, 3), shadow_blur=4, shadow_alpha=0.4,
    )
    canvas.alpha_composite(
        st_im,
        (sx + (strip_w - stw) // 2 - spad, sy + (strip_h - sth) // 2 - spad - 2),
    )

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_COPY.parent.mkdir(parents=True, exist_ok=True)
    final_rgb = canvas.convert("RGB")
    final_rgb.save(OUT_PATH, format="JPEG", quality=95, subsampling=0, optimize=True)
    final_rgb.save(OUT_COPY, format="JPEG", quality=95, subsampling=0, optimize=True)
    print(f"Saved thumbnail -> {OUT_PATH} ({final_rgb.size}, {OUT_PATH.stat().st_size:,} bytes)")


if __name__ == "__main__":
    build_thumbnail()
