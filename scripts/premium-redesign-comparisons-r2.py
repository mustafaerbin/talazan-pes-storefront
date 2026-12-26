#!/usr/bin/env python3
"""R2 karşılaştırma görselleri. Tam sayfa referans ↔ tam sayfa uygulama (aynı genişlik ölçeği)."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2] / "talazan-pes-ui/docs/storefront-premium-redesign-evidence"
R1, R2 = ROOT / "r1", ROOT / "r2"
REF = R1 / "references"
COMP = R2 / "comparisons"
COMP.mkdir(parents=True, exist_ok=True)
THEMES = ["mega-market", "studio", "sidebar"]
LABEL_H = 34
MAX_H = 7000


def font(size=20):
    for f in ("/System/Library/Fonts/Helvetica.ttc", "/System/Library/Fonts/Supplemental/Arial.ttf"):
        try:
            return ImageFont.truetype(f, size)
        except Exception:
            pass
    return ImageFont.load_default()


def fit_width(path: Path, width: int) -> Image.Image:
    im = Image.open(path).convert("RGB")
    h = int(im.height * width / im.width)
    return im.resize((width, h), Image.Resampling.LANCZOS)


def compose(items, out: Path, width: int, gap=16):
    """items: [(label, path)] yan yana; her biri aynı genişliğe ölçeklenir (tam yükseklik korunur)."""
    ims = [(label, fit_width(p, width)) for label, p in items]
    h = max(i.height for _, i in ims)
    scale = min(1.0, MAX_H / h)
    canvas = Image.new("RGB", (len(ims) * width + (len(ims) - 1) * gap, h + LABEL_H), (238, 238, 238))
    d = ImageDraw.Draw(canvas)
    for idx, (label, im) in enumerate(ims):
        x = idx * (width + gap)
        d.text((x + 8, 6), label, fill=(20, 20, 20), font=font(20))
        canvas.paste(im, (x, LABEL_H))
    if scale < 1:
        canvas = canvas.resize((int(canvas.width * scale), int(canvas.height * scale)), Image.Resampling.LANCZOS)
    canvas.save(out)
    print("wrote", out, canvas.size)


def grid(items, out: Path, cols: int, cell_w: int):
    ims = [(l, fit_width(p, cell_w)) for l, p in items]
    cell_h = max(i.height for _, i in ims)
    rows = (len(ims) + cols - 1) // cols
    canvas = Image.new("RGB", (cols * cell_w + (cols + 1) * 10, rows * (cell_h + LABEL_H) + 10), (238, 238, 238))
    d = ImageDraw.Draw(canvas)
    for n, (l, im) in enumerate(ims):
        x = 10 + (n % cols) * (cell_w + 10)
        y = 10 + (n // cols) * (cell_h + LABEL_H)
        d.text((x, y + 4), l, fill=(20, 20, 20), font=font(20))
        canvas.paste(im, (x, y + LABEL_H))
    canvas.save(out)
    print("wrote", out, canvas.size)


A = R2 / "after/desktop"
for i, (theme, ref) in enumerate(
    [("mega-market", "reference-a-mega-market.png"), ("studio", "reference-b-studio.png"), ("sidebar", "reference-c-sidebar.png")], 1
):
    compose(
        [("REFERANS (tam sayfa)", REF / ref), (f"R2 {theme} (tam sayfa, 1440)", A / f"{theme}-home-desktop-1440.png")],
        COMP / f"0{i}-reference-vs-{theme}-full.png",
        700,
    )
    # ilk görünüm: aynı genişlikte üst 900px
    ref_im = fit_width(REF / ref, 1440).crop((0, 0, 1440, 900))
    impl = Image.open(A / f"{theme}-home-viewport-1440.png").convert("RGB")
    cv = Image.new("RGB", (1440 * 2 + 16, 900 + LABEL_H), (238, 238, 238))
    dd = ImageDraw.Draw(cv)
    dd.text((8, 6), "REFERANS (ilk görünüm 1440)", fill=(20, 20, 20), font=font(20))
    dd.text((1440 + 24, 6), f"R2 {theme} (ilk görünüm 1440)", fill=(20, 20, 20), font=font(20))
    cv.paste(ref_im, (0, LABEL_H))
    cv.paste(impl.resize((1440, 900)), (1456, LABEL_H))
    cv.save(COMP / f"0{i}b-first-viewport-{theme}.png")
    print("wrote first viewport", theme)

for n, theme in zip(("04", "05", "06"), THEMES):
    compose(
        [("R1 (önce)", R1 / f"after/desktop/{theme}-home-desktop-1440.png"), ("R2 (sonra)", A / f"{theme}-home-desktop-1440.png")],
        COMP / f"{n}-r1-vs-r2-{theme}.png",
        700,
    )

compose(
    [(f"{t} — Senaryo A (aynı içerik)", A / f"{t}-home-identical-1440.png") for t in THEMES],
    COMP / "07-three-themes-identical-content-desktop.png",
    520,
)
compose(
    [(f"{t} — Senaryo A mobil 390", R2 / f"after/mobile/{t}-home-identical-mobile-390.png") for t in THEMES],
    COMP / "08-three-themes-identical-content-mobile.png",
    390,
)
compose(
    [(f"{t} — Senaryo B (önerilen şablon)", A / f"{t}-home-desktop-1440.png") for t in THEMES],
    COMP / "09-three-themes-recommended-templates.png",
    520,
)
compose(
    [(f"{t} — ortak palet", A / f"{t}-shared-palette-viewport.png") for t in THEMES],
    COMP / "10-three-themes-shared-palette.png",
    720,
)
for n, name, key in [("11", "faq", "faq"), ("12", "process-steps", "steps"), ("13", "footer", "footer"), ("14", "product-cards", "cards")]:
    items = [(t, R2 / f"after/sections/{t}-{key}.png") for t in THEMES if (R2 / f"after/sections/{t}-{key}.png").exists()]
    out = COMP / f"{n}-three-themes-{name}.png"
    ims = [(l, Image.open(p).convert("RGB")) for l, p in items]
    w = max(i.width for _, i in ims)
    h = sum(i.height + LABEL_H + 12 for _, i in ims)
    cv = Image.new("RGB", (w, h), (238, 238, 238))
    d = ImageDraw.Draw(cv)
    y = 0
    for l, im in ims:
        d.text((8, y + 6), l, fill=(20, 20, 20), font=font(20))
        cv.paste(im, (0, y + LABEL_H))
        y += im.height + LABEL_H + 12
    cv.save(out)
    print("wrote", out, cv.size)

order = ["modern", "minimal", "fashion", "electronics", "cosmetics", "mega-market", "studio", "sidebar", "tech-hub", "boutique"]
grid([(t, R2 / f"after/regression/{t}-viewport.png") for t in order], COMP / "15-ten-theme-regression.png", cols=5, cell_w=480)
