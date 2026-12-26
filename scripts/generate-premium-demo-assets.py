#!/usr/bin/env python3
"""
Özgün (original) vektör tabanlı demo görselleri üretir — yalnızca geliştirme önizlemesi içindir.
Çıktı: public/dev-preview/premium-demo/source/*.svg  (PNG'ye scripts/render-premium-demo-assets.mjs çevirir)
Lisans: Proje içinde üretilmiş özgün çizimler; üçüncü taraf fotoğraf / logo içermez.
"""
from pathlib import Path

OUT = Path(__file__).resolve().parents[1] / "public/dev-preview/premium-demo/source"
OUT.mkdir(parents=True, exist_ok=True)


def svg(w, h, body, defs=""):
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">'
        f"<defs>{defs}</defs>{body}</svg>"
    )


def grad(id_, c1, c2, x2="0", y2="1"):
    return (
        f'<linearGradient id="{id_}" x1="0" y1="0" x2="{x2}" y2="{y2}">'
        f'<stop offset="0" stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/></linearGradient>'
    )


def sneaker(x, y, s=1.0, upper="#1e3a8a", accent="#f97316"):
    return f"""
<g transform="translate({x},{y}) scale({s})">
  <ellipse cx="200" cy="205" rx="190" ry="14" fill="#000" opacity="0.14"/>
  <path d="M18 168 Q18 148 62 148 L336 148 Q392 150 392 176 Q392 198 342 198 L52 198 Q18 198 18 168Z" fill="#f8fafc"/>
  <path d="M26 180 L384 180 Q380 198 342 198 L52 198 Q30 198 26 180Z" fill="#cbd5e1"/>
  <path d="M38 150 L44 78 Q56 40 108 44 L150 58 Q196 98 252 94 Q336 98 364 144 L374 152Z" fill="{upper}"/>
  <path d="M44 78 Q56 40 108 44 L112 70 Q70 70 52 100Z" fill="#0f2561"/>
  <path d="M150 58 Q196 98 252 94 Q300 96 330 118 Q262 112 214 108 Q172 100 150 58Z" fill="#fff" opacity="0.18"/>
  <path d="M120 118 Q200 150 330 120 Q300 142 228 146 Q160 146 120 118Z" fill="{accent}"/>
  <g stroke="#f8fafc" stroke-width="7" stroke-linecap="round">
    <path d="M146 64 L176 90"/><path d="M168 56 L200 84"/><path d="M190 52 L224 78"/><path d="M214 56 L248 80"/>
  </g>
  <path d="M60 148 Q70 118 92 112 L96 148Z" fill="#0f2561" opacity="0.5"/>
</g>"""


def slipper(x, y, s=1.0, sole="#e8dcc3", top="#2f7d74", shade="#bfa87f"):
    return f"""
<g transform="translate({x},{y}) scale({s})">
  <ellipse cx="150" cy="128" rx="160" ry="11" fill="#000" opacity="0.16"/>
  <path d="M4 96 Q0 78 26 76 L250 84 Q304 88 304 106 Q304 124 252 126 L28 126 Q6 124 4 96Z" fill="{shade}"/>
  <path d="M4 92 Q0 74 26 72 L250 78 Q304 82 304 98 Q300 108 252 110 L28 110 Q6 108 4 92Z" fill="{sole}"/>
  <path d="M26 72 L250 78" stroke="#fff" stroke-width="3" opacity="0.5"/>
  <path d="M104 76 Q150 -12 238 80 L206 82 Q154 30 134 80Z" fill="{top}"/>
  <path d="M120 66 Q150 10 214 60" stroke="#fff" stroke-width="4" fill="none" opacity="0.28"/>
</g>"""


def car(x, y, s=1.0, body="#0f766e", bed=True, glow=False):
    interior = (
        '<rect x="214" y="66" width="168" height="40" rx="6" fill="#fbbf24"/>'
        '<rect x="222" y="70" width="40" height="24" rx="8" fill="#fff7ed"/>'
        '<path d="M262 82 L382 82 L382 104 L262 104Z" fill="#2563eb" opacity="0.85"/>'
        if bed
        else '<rect x="214" y="66" width="168" height="40" rx="6" fill="#bfdbfe"/>'
    )
    glow_el = (
        '<ellipse cx="300" cy="86" rx="150" ry="50" fill="#fde68a" opacity="0.35"/>' if glow else ""
    )
    return f"""
<g transform="translate({x},{y}) scale({s})">
  {glow_el}
  <ellipse cx="300" cy="226" rx="270" ry="14" fill="#000" opacity="0.25"/>
  <path d="M30 190 L30 146 Q40 120 96 114 L168 62 Q182 54 204 54 L408 54 Q444 54 462 84 L516 112 Q574 120 580 150 L580 190Z" fill="{body}"/>
  <path d="M180 70 L206 70 L206 112 L124 112Z" fill="#bfdbfe"/>
  <path d="M206 62 L398 62 Q420 62 432 82 L440 112 L206 112Z" fill="#0b1220" opacity="0.88"/>
  {interior}
  <path d="M30 170 L580 170" stroke="#000" stroke-width="2" opacity="0.15"/>
  <rect x="540" y="136" width="30" height="12" rx="4" fill="#fef08a"/>
  <rect x="34" y="136" width="22" height="12" rx="4" fill="#ef4444"/>
  <g fill="#111827"><circle cx="130" cy="192" r="36"/><circle cx="470" cy="192" r="36"/></g>
  <g fill="#9ca3af"><circle cx="130" cy="192" r="16"/><circle cx="470" cy="192" r="16"/></g>
</g>"""


def care_kit(x, y, s=1.0):
    return f"""
<g transform="translate({x},{y}) scale({s})">
  <ellipse cx="220" cy="262" rx="230" ry="16" fill="#000" opacity="0.14"/>
  <!-- havlu yığını -->
  <rect x="10" y="190" width="150" height="26" rx="6" fill="#2563eb"/>
  <rect x="14" y="166" width="142" height="26" rx="6" fill="#60a5fa"/>
  <rect x="18" y="142" width="134" height="26" rx="6" fill="#bfdbfe"/>
  <rect x="10" y="216" width="150" height="26" rx="6" fill="#1d4ed8"/>
  <!-- sprey -->
  <rect x="190" y="110" width="64" height="140" rx="12" fill="#0ea5e9"/>
  <rect x="198" y="140" width="48" height="60" rx="6" fill="#e0f2fe"/>
  <rect x="204" y="86" width="36" height="28" rx="4" fill="#0f172a"/>
  <path d="M204 90 L170 80 L170 94 L204 100Z" fill="#0f172a"/>
  <!-- köpük şişesi -->
  <rect x="274" y="130" width="70" height="120" rx="14" fill="#f8fafc" stroke="#cbd5e1" stroke-width="3"/>
  <rect x="284" y="168" width="50" height="52" rx="6" fill="#2563eb"/>
  <rect x="288" y="112" width="42" height="22" rx="5" fill="#2563eb"/>
  <!-- sünger -->
  <rect x="362" y="210" width="72" height="40" rx="12" fill="#facc15"/>
  <rect x="362" y="238" width="72" height="12" rx="6" fill="#16a34a"/>
  <g fill="#fff" opacity="0.8"><circle cx="372" cy="220" r="3"/><circle cx="392" cy="224" r="3"/><circle cx="414" cy="218" r="3"/></g>
</g>"""


def mountains(w, h, base_y, c1, c2, c3):
    return (
        f'<path d="M0 {base_y} L{w*0.12} {base_y-h*0.28} L{w*0.24} {base_y-h*0.1} L{w*0.4} {base_y-h*0.38} L{w*0.56} {base_y-h*0.12} L{w*0.72} {base_y-h*0.32} L{w*0.88} {base_y-h*0.1} L{w} {base_y-h*0.22} L{w} {h} L0 {h}Z" fill="{c1}"/>'
        f'<path d="M0 {base_y+h*0.08} L{w*0.18} {base_y-h*0.12} L{w*0.34} {base_y+h*0.02} L{w*0.52} {base_y-h*0.2} L{w*0.7} {base_y+h*0.04} L{w*0.86} {base_y-h*0.1} L{w} {base_y+h*0.04} L{w} {h} L0 {h}Z" fill="{c2}"/>'
        f'<rect x="0" y="{base_y+h*0.1}" width="{w}" height="{h}" fill="{c3}"/>'
    )


def pines(xs, base, s, color):
    out = []
    for x in xs:
        out.append(
            f'<path d="M{x} {base-110*s} L{x-34*s} {base-40*s} L{x-18*s} {base-40*s} L{x-44*s} {base} L{x+44*s} {base} L{x+18*s} {base-40*s} L{x+34*s} {base-40*s}Z" fill="{color}"/>'
        )
    return "".join(out)


files = {}

# ---- ürünler (1200x800) ----
files["product-spor-ayakkabi"] = svg(
    1200, 800,
    f'<rect width="1200" height="800" fill="url(#bg)"/><circle cx="600" cy="410" r="300" fill="#fff" opacity="0.7"/>'
    + sneaker(210, 270, 2.0),
    grad("bg", "#f1f5f9", "#e2e8f0"),
)
files["product-konfor-terlik"] = svg(
    1200, 800,
    f'<rect width="1200" height="800" fill="url(#bg)"/><circle cx="600" cy="400" r="290" fill="#fff" opacity="0.65"/>'
    + slipper(200, 240, 2.0) + slipper(280, 460, 2.0, sole="#cdb994", top="#d9772b"),
    grad("bg", "#fef3e2", "#fde7c8"),
)
files["product-arac-kamp-yatagi"] = svg(
    1200, 800,
    f'<rect width="1200" height="800" fill="url(#sky)"/>'
    + mountains(1200, 800, 470, "#334155", "#1e293b", "#0f172a")
    + pines([120, 220, 1010, 1100], 640, 1.3, "#064e3b")
    + car(280, 350, 1.2, glow=True),
    grad("sky", "#fb923c", "#312e81"),
)
files["product-oto-bakim-seti"] = svg(
    1200, 800,
    f'<rect width="1200" height="800" fill="url(#bg)"/><circle cx="600" cy="420" r="300" fill="#fff" opacity="0.7"/>'
    + care_kit(220, 190, 1.7),
    grad("bg", "#eff6ff", "#dbeafe"),
)

# ---- kategori kapakları (1200x800) ----
files["category-ayakkabi"] = svg(
    1200, 800,
    '<rect width="1200" height="800" fill="url(#bg)"/><circle cx="880" cy="180" r="130" fill="#fff" opacity="0.12"/>'
    + sneaker(150, 230, 2.4, upper="#fff", accent="#f97316"),
    grad("bg", "#0f766e", "#134e4a"),
)
files["category-terlik"] = svg(
    1200, 800,
    '<rect width="1200" height="800" fill="url(#bg)"/><circle cx="260" cy="620" r="220" fill="#fff" opacity="0.1"/>'
    + slipper(150, 200, 2.6) + slipper(300, 470, 2.2, sole="#d3bb93", top="#1f2937"),
    grad("bg", "#fdba74", "#f97316"),
)
files["category-arac-yatak"] = svg(
    1200, 800,
    '<rect width="1200" height="800" fill="url(#sky)"/>'
    + mountains(1200, 800, 440, "#475569", "#334155", "#1e293b")
    + pines([80, 170, 1050, 1130], 690, 1.4, "#022c22")
    + car(210, 380, 1.4, bed=True, glow=True),
    grad("sky", "#f59e0b", "#1e1b4b"),
)
files["category-oto-bakim"] = svg(
    1200, 800,
    '<rect width="1200" height="800" fill="url(#bg)"/><circle cx="1000" cy="150" r="170" fill="#fff" opacity="0.09"/>'
    + care_kit(170, 170, 2.0),
    grad("bg", "#1d4ed8", "#1e3a8a"),
)

# ---- hero ve bannerlar ----
files["hero-ayakkabi-kampanya"] = svg(
    1600, 700,
    '<rect width="1600" height="700" fill="url(#bg)"/><circle cx="1160" cy="350" r="300" fill="#fff" opacity="0.7"/>'
    '<circle cx="1360" cy="120" r="80" fill="#93c5fd" opacity="0.5"/><circle cx="880" cy="600" r="50" fill="#fdba74" opacity="0.55"/>'
    + sneaker(840, 150, 1.8),
    grad("bg", "#e0f2fe", "#bfdbfe", "1", "0"),
)
files["hero-kamp-koleksiyon"] = svg(
    1800, 900,
    '<rect width="1800" height="900" fill="url(#sky)"/><circle cx="1350" cy="260" r="90" fill="#fff7d6" opacity="0.95"/>'
    + mountains(1800, 900, 520, "#6b7280", "#4b5563", "#1f2937")
    + pines([120, 240, 380, 1500, 1620, 1730], 760, 1.9, "#052e16")
    + car(820, 520, 1.1, body="#c2410c", glow=True),
    grad("sky", "#fed7aa", "#fb923c"),
)
files["banner-konfor-her-yerde"] = svg(
    1600, 640,
    '<rect width="1600" height="640" fill="url(#sky)"/>'
    + mountains(1600, 640, 330, "#334155", "#1e293b", "#0f172a")
    + '<path d="M0 640 L720 440 L880 440 L1600 640Z" fill="#111827"/>'
    + '<path d="M800 440 L800 640" stroke="#fbbf24" stroke-width="8" stroke-dasharray="26 22"/>'
    + car(900, 300, 0.95, body="#0f766e", glow=True),
    grad("sky", "#f97316", "#1e1b4b"),
)
files["banner-oto-bakim"] = svg(
    1600, 450,
    '<rect width="1600" height="450" fill="url(#bg)"/><circle cx="1200" cy="220" r="260" fill="#fff" opacity="0.07"/>'
    + care_kit(980, 70, 1.35),
    grad("bg", "#0b1b3d", "#1d4ed8", "1", "0"),
)

# ---- SSS illüstrasyonları (800x700) ----
files["faq-mega-market"] = svg(
    800, 700,
    '<circle cx="400" cy="350" r="300" fill="#dbeafe"/>'
    '<rect x="150" y="150" width="360" height="220" rx="36" fill="#2563eb"/><path d="M230 370 L210 450 L310 370Z" fill="#2563eb"/>'
    '<text x="330" y="300" font-family="Arial" font-size="130" font-weight="700" fill="#fff" text-anchor="middle">?</text>'
    '<rect x="330" y="300" width="320" height="200" rx="32" fill="#fff" stroke="#93c5fd" stroke-width="6"/><path d="M570 500 L600 570 L500 500Z" fill="#fff" stroke="#93c5fd" stroke-width="6"/>'
    '<g fill="#93c5fd"><rect x="370" y="350" width="240" height="18" rx="9"/><rect x="370" y="392" width="200" height="18" rx="9"/><rect x="370" y="434" width="150" height="18" rx="9"/></g>',
)
files["faq-studio"] = svg(
    800, 700,
    '<path d="M400 40 Q700 80 700 360 Q700 640 400 660 Q100 640 100 360 Q100 80 400 40Z" fill="#e7dcc8"/>'
    '<path d="M250 260 Q250 170 340 170 L470 170 Q560 170 560 260 Q560 350 470 350 L380 350 L310 410 L320 350 Q250 350 250 260Z" fill="#f8f3ea" stroke="#7a8b6f" stroke-width="6"/>'
    '<g fill="#7a8b6f"><circle cx="340" cy="260" r="12"/><circle cx="405" cy="260" r="12"/><circle cx="470" cy="260" r="12"/></g>'
    '<ellipse cx="520" cy="500" rx="110" ry="70" fill="#a8b79a"/><path d="M430 500 Q520 380 610 500Z" fill="#8c9d7d"/>',
)
files["faq-sidebar"] = svg(
    800, 700,
    '<rect x="60" y="60" width="680" height="580" rx="48" fill="#f1e4cd"/>'
    '<circle cx="270" cy="270" r="90" fill="#ea580c"/><text x="270" y="310" font-family="Arial" font-size="110" font-weight="700" fill="#fff" text-anchor="middle">?</text>'
    '<rect x="390" y="230" width="280" height="140" rx="28" fill="#fff" stroke="#ea580c" stroke-width="6"/>'
    '<g fill="#f5b78a"><rect x="420" y="268" width="210" height="16" rx="8"/><rect x="420" y="304" width="160" height="16" rx="8"/></g>'
    '<rect x="150" y="440" width="280" height="130" rx="28" fill="#ea580c"/><g fill="#fff" opacity="0.9"><rect x="180" y="474" width="210" height="16" rx="8"/><rect x="180" y="508" width="150" height="16" rx="8"/></g>',
)

for name, content in files.items():
    (OUT / f"{name}.svg").write_text(content, encoding="utf-8")
    print("wrote", name)
