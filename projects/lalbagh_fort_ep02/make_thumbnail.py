"""Generate the mandatory 1080x1920 vertical JPG thumbnail for Lalbagh Fort documentary."""
from pathlib import Path
import math
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

PROJ = Path(__file__).resolve().parent
FONT_PATH = PROJ.parent.parent / "assets" / "fonts" / "HindSiliguri-Bold.ttf"
PHOTO_PATH = PROJ / "assets" / "lalbagh_fort.jpg"
OUT_PATH = Path(r"c:\Users\mrashed21\Downloads\files\lalbagh_fort_thumbnail_9x16.jpg")

W, H = 1080, 1920
SS = 2  # 2x supersampling for ultra-crisp edges and Bangla typography


def get_font(sz):
    return ImageFont.truetype(str(FONT_PATH), int(round(sz)))


def render_outlined_text(text, font_sz, fill_rgb, outline_px=12, outline_rgb=(8, 10, 14),
                         shadow_off=(0, 12), shadow_blur=18, shadow_alpha=0.65):
    """Render Bangla text at 2x supersampling with a smooth circular outer outline
    (zero internal conjunct/matra stroke artifacts) plus a soft drop shadow."""
    pad = (outline_px + shadow_blur + max(abs(shadow_off[0]), abs(shadow_off[1])) + 16) * SS
    f = get_font(font_sz * SS)
    tmp = Image.new("RGBA", (10, 10), (0, 0, 0, 0))
    td = ImageDraw.Draw(tmp)
    bbox = td.textbbox((0, 0), text, font=f)
    tw = bbox[2] - bbox[0]
    th = bbox[3] - bbox[1]
    cw = tw + 2 * pad
    ch = th + 2 * pad

    # 1. Crisp solid text alpha mask
    mask_im = Image.new("L", (cw, ch), 0)
    md = ImageDraw.Draw(mask_im)
    md.text((pad - bbox[0], pad - bbox[1]), text, font=f, fill=255)

    # 2. Exact circular dilation of alpha mask for crisp, smooth black outline
    arr = np.asarray(mask_im, dtype=np.float32) / 255.0
    r = int(round(outline_px * SS))
    if r > 0:
        # Separable-ish exact circular dilation using shifted maxima over disk offsets
        # (fast on small text crops — ~40ms)
        dil = arr.copy()
        # Use boundary points + interior rings of disk radius r for exact round stroke
        # Even faster: iteratively apply small 3x3/5x5 octagonal/circular kernels or numpy pad shifts
        # Compute exact disk dilation via small step radius or scipy-free radial shifts:
        # At SS=2, r <= 32; sample 32 angles on 3 radii + MaxFilter inner fill for speed & precision
        # Actually, 2D MaxFilter + circular distance check on ROI is super fast via FFT/conv or pure MaxFilter!
        # Let's do exact binary/soft circular dilation via box+disk:
        # Since cw~2000, ch~500, direct distance transform via parabola/separable squared Euclidean distance transform!
        # Exact 1D Felzenszwalb-Huttenlocher squared distance transform (O(N), exact Euclidean circle!):
        fg = arr >= 0.45
        INF = 1e9
        dt = np.where(fg, 0.0, INF).astype(np.float32)

        def edt1d(f_arr):
            # Vectorized along axis 0 for matrix (rows, cols)
            n = f_arr.shape[0]
            out = f_arr.copy()
            # Simple exact multi-pass min with offset k^2 for k = 1..r+2
            for k in range(1, r + 3):
                k2 = float(k * k)
                shifted_up = np.empty_like(f_arr)
                shifted_up[:-k] = f_arr[k:] + k2
                shifted_up[-k:] = INF
                shifted_dn = np.empty_like(f_arr)
                shifted_dn[k:] = f_arr[:-k] + k2
                shifted_dn[:k] = INF
                np.minimum(out, shifted_up, out=out)
                np.minimum(out, shifted_dn, out=out)
            return out

        dt = edt1d(dt)
        dt = edt1d(dt.T).T
        dist = np.sqrt(dt)
        # Anti-aliased outer edge at radius r (1.4px soft transition at 2x)
        out_alpha = np.clip((r + 0.8 - dist) / 1.6, 0.0, 1.0)
        # Combine with original anti-aliased text alpha so thin stems keep exact coverage
        out_alpha = np.maximum(out_alpha, arr)
    else:
        out_alpha = arr

    out_mask = Image.fromarray(np.clip(out_alpha * 255.0, 0, 255).astype(np.uint8), mode="L")

    # 3. Compose drop shadow + outline + crisp fill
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

    # Downsample cleanly to 1x
    res = canvas.resize((cw // SS, ch // SS), Image.Resampling.LANCZOS)
    return res, (tw // SS, th // SS, pad // SS)


def draw_rounded_box(w, h, radius, fill_top, fill_bot, outline_col=None, outline_w=3.0):
    im = Image.new("RGBA", (w * SS, h * SS), (0, 0, 0, 0))
    # Vertical gradient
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
        mode="L"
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
    # Load REAL Lalbagh Fort photo
    raw = Image.open(PHOTO_PATH).convert("RGB")
    # Mild crisp daylight punch so the red-brick Mughal fort & turquoise pool shine brightly
    vivid = ImageEnhance.Brightness(raw).enhance(1.06)
    vivid = ImageEnhance.Contrast(vivid).enhance(1.09)
    vivid = ImageEnhance.Color(vivid).enhance(1.14)
    vivid = vivid.filter(ImageFilter.UnsharpMask(radius=1.4, percent=110, threshold=3))

    # --- 1. Lower dark blurred background (full 1080x1920 base) ---
    sc_full = max(W / vivid.width, H / vivid.height)
    bg_full = vivid.resize(
        (int(round(vivid.width * sc_full)), int(round(vivid.height * sc_full))),
        Image.Resampling.LANCZOS,
    )
    x0 = (bg_full.width - W) // 2
    y0 = (bg_full.height - H) // 2
    bg_blur = bg_full.crop((x0, y0, x0 + W, y0 + H))
    bg_blur = bg_blur.filter(ImageFilter.GaussianBlur(radius=28))
    # Darken richly so yellow & white typography pops effortlessly
    bg_arr = np.asarray(bg_blur, dtype=np.float32)
    # Deep moody slate-crimson-emerald tint
    bg_arr *= np.array([0.24, 0.25, 0.28], dtype=np.float32)
    bg_dark = Image.fromarray(np.clip(bg_arr, 0, 255).astype(np.uint8), mode="RGB").convert("RGBA")

    # --- 2. Upper half: REAL Lalbagh Fort photo, sharp & bright ---
    # Frame the iconic red-brick monument + turquoise fountain pool cleanly in y = 0..1040
    # vivid is 1920x1090; scaling to height ~1040 gives width ~1832.
    # Crop centered horizontally (showing the full fort building + fountain + lush palms + blue sky)
    top_h = 1040
    # Slight scale so fort fills top half grandly with zero horizontal cutoff of main arches
    sc_top = top_h / vivid.height
    tw_top = int(round(vivid.width * sc_top))
    top_scaled = vivid.resize((tw_top, top_h), Image.Resampling.LANCZOS)
    # Center horizontally on the main red monument + pool (slightly right of center in original photo: ~0.505)
    tx0 = int(round((tw_top - W) * 0.50))
    top_crop = top_scaled.crop((tx0, 0, tx0 + W, top_h)).convert("RGBA")

    # Smooth feather mask at bottom of upper photo (y=770..1040) so photo melts seamlessly into dark blurred lower half
    mask_y = np.ones((top_h, 1), dtype=np.float32)
    fade_start = 760
    t = np.linspace(0.0, 1.0, top_h - fade_start, dtype=np.float32)[:, None]
    # Smoothstep fade out
    mask_y[fade_start:] = 1.0 - (t * t * (3.0 - 2.0 * t))
    top_mask = Image.fromarray(
        np.broadcast_to((mask_y * 255.0).astype(np.uint8), (top_h, W)).copy(),
        mode="L",
    )
    top_crop.putalpha(top_mask)

    canvas = bg_dark.copy()
    canvas.alpha_composite(top_crop, (0, 0))

    # Subtle top sky vignette (very light so sky stays bright & clean) + rich dark wash in lower half
    y_norm = np.linspace(0.0, 1.0, H, dtype=np.float32)[:, None]
    wash_a = np.zeros((H, 1), dtype=np.float32)
    # Gentle top-edge dark tint behind red badge
    top_m = y_norm < 0.14
    wash_a[top_m] = (1.0 - y_norm[top_m] / 0.14) * 85.0
    # Smooth dark gradient from y=800 (0.417) downward to guarantee crisp readability
    bot_m = y_norm >= 0.41
    tb = np.clip((y_norm[bot_m] - 0.41) / 0.18, 0.0, 1.0)
    wash_a[bot_m] = (tb * tb * (3.0 - 2.0 * tb)) * 165.0
    wash = np.zeros((H, W, 4), dtype=np.uint8)
    wash[:, :, 0] = 8
    wash[:, :, 1] = 12
    wash[:, :, 2] = 16
    wash[:, :, 3] = np.broadcast_to(wash_a.astype(np.uint8), (H, W))
    canvas.alpha_composite(Image.fromarray(wash, mode="RGBA"))

    # Warm golden horizon accent glow right behind the main hook text
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse([110, 930, W - 110, 1380], fill=(255, 196, 48, 36))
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
    # Drop shadow for badge
    b_sh = Image.new("RGBA", (badge_w + 40, badge_h + 40), (0, 0, 0, 0))
    b_sh_a = badge_box.getchannel("A").point(lambda v: int(v * 0.55))
    b_sh_tmp = Image.new("RGBA", (badge_w, badge_h), (0, 0, 0, 255))
    b_sh_tmp.putalpha(b_sh_a)
    b_sh.paste(b_sh_tmp, (20, 28))
    b_sh = b_sh.filter(ImageFilter.GaussianBlur(14))
    bx = (W - badge_w) // 2
    by = 68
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

    # --- 4. Main Hook Text (VERY BIG, BOLD, CENTERED) ---
    # Line 1: "অসমাপ্ত" in BRIGHT YELLOW with crisp BLACK outline
    line1_im, (w1, h1, pad1) = render_outlined_text(
        "অসমাপ্ত", font_sz=178, fill_rgb=(255, 218, 40),
        outline_px=15, outline_rgb=(8, 10, 14),
        shadow_off=(0, 14), shadow_blur=20, shadow_alpha=0.72,
    )
    y_line1 = 918
    canvas.alpha_composite(line1_im, ((W - w1) // 2 - pad1, y_line1 - pad1))

    # Line 2: "কেল্লা!" in PURE WHITE with crisp BLACK outline
    line2_im, (w2, h2, pad2) = render_outlined_text(
        "কেল্লা!", font_sz=198, fill_rgb=(255, 255, 255),
        outline_px=16, outline_rgb=(8, 10, 14),
        shadow_off=(0, 14), shadow_blur=22, shadow_alpha=0.74,
    )
    y_line2 = y_line1 + h1 + 24
    canvas.alpha_composite(line2_im, ((W - w2) // 2 - pad2, y_line2 - pad2))

    # Thin gold heritage divider accent line
    div_y = y_line2 + h2 + 44
    div_im = Image.new("RGBA", (W, 12), (0, 0, 0, 0))
    dd = ImageDraw.Draw(div_im)
    dd.rounded_rectangle([W // 2 - 220, 3, W // 2 + 220, 9], radius=3, fill=(255, 214, 68, 220))
    canvas.alpha_composite(div_im, (0, div_y))

    # --- 5. Below that, WHITE BOLD TEXT: লালবাগ কেল্লা ---
    sub1_im, (ws1, hs1, pads1) = render_outlined_text(
        "লালবাগ কেল্লা", font_sz=96, fill_rgb=(255, 255, 255),
        outline_px=8, outline_rgb=(8, 10, 14),
        shadow_off=(0, 8), shadow_blur=14, shadow_alpha=0.65,
    )
    y_sub1 = div_y + 38
    canvas.alpha_composite(sub1_im, ((W - ws1) // 2 - pads1, y_sub1 - pads1))

    # --- 6. Below that, SMALLER YELLOW TEXT: ১৬৭৮ সালে শুরু | আজও অসমাপ্ত ---
    sub2_im, (ws2, hs2, pads2) = render_outlined_text(
        "১৬৭৮ সালে শুরু  |  আজও অসমাপ্ত", font_sz=52, fill_rgb=(255, 220, 56),
        outline_px=5, outline_rgb=(8, 10, 14),
        shadow_off=(0, 6), shadow_blur=10, shadow_alpha=0.60,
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
    # Shadow behind strip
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

    # Save crisp high-quality 1080x1920 JPG
    final_rgb = canvas.convert("RGB")
    final_rgb.save(OUT_PATH, format="JPEG", quality=95, subsampling=0, optimize=True)
    print(f"Saved thumbnail -> {OUT_PATH} ({final_rgb.size}, {OUT_PATH.stat().st_size:,} bytes)")


if __name__ == "__main__":
    build_thumbnail()
