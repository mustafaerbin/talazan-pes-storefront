#!/usr/bin/env python3
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2] / "talazan-pes-ui/docs/storefront-premium-redesign-evidence/r1"
COMP = ROOT / "comparisons"
COMP.mkdir(parents=True, exist_ok=True)


def side_by_side(left: Path, right: Path, out: Path, target_height: int = 900) -> None:
    a = Image.open(left).convert("RGB")
    b = Image.open(right).convert("RGB")
    scale = target_height / max(a.height, b.height)
    a = a.resize((int(a.width * scale), int(a.height * scale)), Image.Resampling.LANCZOS)
    b = b.resize((int(b.width * scale), int(b.height * scale)), Image.Resampling.LANCZOS)
    h = max(a.height, b.height)
    canvas = Image.new("RGB", (a.width + b.width, h), (250, 250, 250))
    canvas.paste(a, (0, (h - a.height) // 2))
    canvas.paste(b, (a.width, (h - b.height) // 2))
    canvas.save(out, quality=92)
    print("wrote", out)


def row(images: list[Path], out: Path, target_height: int = 720) -> None:
    scaled = []
    for img in images:
        im = Image.open(img).convert("RGB")
        scale = target_height / im.height
        scaled.append(im.resize((int(im.width * scale), target_height), Image.Resampling.LANCZOS))
    w = sum(i.width for i in scaled)
    canvas = Image.new("RGB", (w, target_height), (245, 245, 245))
    x = 0
    for im in scaled:
        canvas.paste(im, (x, 0))
        x += im.width
    canvas.save(out, quality=92)
    print("wrote", out)


side_by_side(
    ROOT / "references/reference-a-mega-market.png",
    ROOT / "after/desktop/mega-market-home-viewport-1440.png",
    COMP / "01-reference-vs-mega-market.png",
)
side_by_side(
    ROOT / "references/reference-b-studio.png",
    ROOT / "after/desktop/studio-home-viewport-1440.png",
    COMP / "02-reference-vs-studio.png",
)
side_by_side(
    ROOT / "references/reference-c-sidebar.png",
    ROOT / "after/desktop/sidebar-home-viewport-1440.png",
    COMP / "03-reference-vs-sidebar.png",
)
row(
    [
        ROOT / "after/desktop/mega-market-home-viewport-1440.png",
        ROOT / "after/desktop/studio-home-viewport-1440.png",
        ROOT / "after/desktop/sidebar-home-viewport-1440.png",
    ],
    COMP / "04-three-themes-desktop-comparison.png",
)
row(
    [
        ROOT / "after/mobile/mega-market-home-mobile-390.png",
        ROOT / "after/mobile/studio-home-mobile-390.png",
        ROOT / "after/mobile/sidebar-home-mobile-390.png",
    ],
    COMP / "05-three-themes-mobile-comparison.png",
    target_height=1200,
)