#!/usr/bin/env python3
"""Menggambar peta desain dunia Senja dari data paket (tanpa mengubah game).

Butuh Pillow. Jalankan dari akar repo:
    python3 desain-dunia/alat/gambar-peta.py

Keluaran di desain-dunia/peta/:
  senja-atlas-dunia.png
  senja-peta-usulan.png
  senja-peta-eksplorasi.png
  senja-peta-pelabuhan-kabut.png
  senja-mockup-peta-panel.png
"""
from __future__ import annotations

import json
import math
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
OUT = ROOT / "peta"
OUT.mkdir(exist_ok=True)

FONT_DIR = "/usr/share/fonts/truetype/dejavu"
def F(size: int, bold: bool = False, mono: bool = False) -> ImageFont.FreeTypeFont:
    name = "DejaVuSansMono" if mono else "DejaVuSans"
    if bold and not mono:
        name = "DejaVuSans-Bold"
    elif bold and mono:
        name = "DejaVuSansMono-Bold"
    return ImageFont.truetype(f"{FONT_DIR}/{name}.ttf", size)

# Palet Senja (mengacu 78 warna game; turunan gelap untuk latar dokumen)
INK = (16, 19, 31)
INK2 = (28, 34, 51)
SLATE = (46, 56, 82)
SLATE_LT = (74, 90, 123)
MIST = (123, 139, 171)
PALE = (185, 196, 216)
WHITE = (244, 240, 228)
LANTERN = (255, 233, 168)
AMBER = (247, 185, 120)
ORANGE = (255, 157, 92)
ROSE = (216, 88, 107)
CYAN = (33, 230, 255)
MAGENTA = (255, 61, 151)
MINT = (140, 255, 207)
ARCANE = (185, 140, 255)
GOLD = (200, 147, 60)

TILE_COL = {
    "~": (21, 50, 74), "-": (39, 90, 112), ".": (206, 177, 124),
    " ": (70, 112, 72), ":": (144, 112, 76), "P": (190, 146, 80),
    "#": (176, 124, 74), "X": (36, 59, 48), "=": (45, 113, 137),
    "%": (48, 76, 69), "c": (116, 117, 129), "C": (70, 84, 102),
    "g": (106, 124, 140), "G": (62, 78, 112), "*": (118, 96, 172),
}


def load():
    snap = json.loads((DATA / "peta-ringkas-6795e03.json").read_text(encoding="utf-8"))
    plan = json.loads((DATA / "usulan-dunia.json").read_text(encoding="utf-8"))
    res = json.loads((DATA / "hasil-validasi.json").read_text(encoding="utf-8"))
    return snap, plan, res


def mix(a, b, t):
    return tuple(round(a[i] * (1 - t) + b[i] * t) for i in range(3))


def text_w(d: ImageDraw.ImageDraw, text: str, font) -> float:
    return d.textlength(text, font=font)


def wrap(d: ImageDraw.ImageDraw, text: str, font, max_w: int) -> list[str]:
    words = text.split()
    lines, cur = [], ""
    for w in words:
        test = (cur + " " + w).strip()
        if text_w(d, test, font) <= max_w or not cur:
            cur = test
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def para(d: ImageDraw.ImageDraw, xy, text: str, font, fill, max_w: int, leading: int = 6) -> int:
    x, y = xy
    lh = font.size + leading
    for line in wrap(d, text, font, max_w):
        d.text((x, y), line, font=font, fill=fill)
        y += lh
    return y


def rr(d: ImageDraw.ImageDraw, box, r, fill=None, outline=None, width=1):
    d.rounded_rectangle(box, radius=r, fill=fill, outline=outline, width=width)


def badge(d: ImageDraw.ImageDraw, xy, text: str, font, fg=INK, bg=LANTERN, pad_x=14, pad_y=7, r=10):
    x, y = xy
    w = text_w(d, text, font) + pad_x * 2
    h = font.size + pad_y * 2
    rr(d, (x, y, x + w, y + h), r, fill=bg)
    d.text((x + pad_x, y + pad_y - 1), text, font=font, fill=fg)
    return w, h


def chip(d: ImageDraw.ImageDraw, xy, text: str, font, fg=PALE, bg=SLATE, outline=None, pad_x=12, pad_y=6):
    x, y = xy
    w = text_w(d, text, font) + pad_x * 2
    h = font.size + pad_y * 2
    rr(d, (x, y, x + w, y + h), 9, fill=bg, outline=outline, width=1)
    d.text((x + pad_x, y + pad_y - 1), text, font=font, fill=fg)
    return w, h


def draw_tile_map(d: ImageDraw.ImageDraw, snap: dict, ox: int, oy: int, s: int,
                  dim: float = 0.0, water_hint: bool = True, texture: bool = True):
    rows = snap["tiles"]
    for y, row in enumerate(rows):
        for x, c in enumerate(row):
            col = TILE_COL.get(c, (0, 0, 0))
            if c == " " and texture and ((x * 7 + y * 13) % 5 == 0):
                col = mix(col, (110, 152, 98), 0.20)
            elif c == "~" and texture and ((x * 5 + y * 11) % 17 == 0):
                col = mix(col, (70, 130, 150), 0.32)
            elif c == "=" and texture and ((x * 3 + y * 7) % 11 == 0):
                col = mix(col, (130, 195, 205), 0.32)
            elif c == "G" and texture and ((x + y * 3) % 7 == 0):
                col = mix(col, (140, 110, 200), 0.25)
            if dim > 0:
                col = mix(col, (11, 15, 24), dim)
            d.rectangle((ox + x * s, oy + y * s, ox + x * s + s - 1, oy + y * s + s - 1), fill=col)
        # subtle horizontal shoreline glint
    if water_hint:
        # semi-transparent wash over deep water for depth
        d.rectangle((ox, oy, ox + len(rows[0]) * s, oy + 13 * s), fill=None)


def tc(snap, x, y, ox, oy, s):
    return ox + x * s, oy + y * s


def marker_circle(d, cx, cy, r, fill, outline=WHITE, width=3):
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=fill, outline=outline, width=width)


def num_marker(d, cx, cy, num: str, r=17, fill=INK2, outline=LANTERN, fg=LANTERN, font_size=18):
    marker_circle(d, cx, cy, r, fill, outline, 3)
    f = F(font_size, bold=True)
    tw = text_w(d, num, f)
    d.text((cx - tw / 2, cy - font_size * 0.62), num, font=f, fill=fg)


def callout(d, p, box_xy, title, sub, accent, title_size=23, sub_size=15, min_w=190, max_w=360,
            num=None, line_col=None, fill=(13, 18, 29), anchor_to="left"):
    """Kotak label dengan garis pemandu ke titik p. box_xy = pojok kiri atas kotak."""
    bx, by = box_xy
    tf, sf = F(title_size, bold=True), F(sub_size)
    title_txt = (f"{num}  " if num is not None else "") + title
    lines = wrap(d, sub, sf, max_w - 34) if sub else []
    w = max(min_w, text_w(d, title_txt, tf) + 34)
    for ln in lines:
        w = max(w, text_w(d, ln, sf) + 34)
    w = min(max_w, w)
    h = 20 + title_size + (len(lines) * (sub_size + 5) if lines else 0) + 16
    box = (bx, by, bx + w, by + h)
    # garis pemandu dari kotak ke titik
    cx = min(max(p[0], box[0]), box[2])
    cy = min(max(p[1], box[1]), box[3])
    if box[0] <= p[0] <= box[2] and box[1] <= p[1] <= box[3]:
        cx, cy = p
    lc = line_col or mix(accent, INK, 0.2)
    d.line((p[0], p[1], cx, cy), fill=mix(lc, INK, 0.45), width=3)
    d.ellipse((cx - 4, cy - 4, cx + 4, cy + 4), fill=lc)
    rr(d, box, 14, fill=fill, outline=mix(accent, INK, 0.25), width=2)
    d.rectangle((box[0] + 2, box[1] + 12, box[0] + 8, box[3] - 12), fill=accent)
    d.text((box[0] + 20, box[1] + 13), title_txt, font=tf, fill=WHITE)
    yy = box[1] + 13 + title_size + 7
    for ln in lines:
        d.text((box[0] + 20, yy), ln, font=sf, fill=PALE)
        yy += sub_size + 5
    return box


def peak(d, p, w, h, col, outline=None):
    """Segitiga kecil untuk gunung/atap."""
    x, y = p
    d.polygon([(x, y - h), (x - w, y), (x + w, y)], fill=col, outline=outline)


def compass(d, cx, cy, r=44):
    d.ellipse((cx - r, cy - r, cx + r, cy + r), outline=PALE, width=3, fill=(13, 18, 29))
    d.polygon([(cx, cy - r + 9), (cx - 9, cy + 3), (cx, cy - 2), (cx + 9, cy + 3)], fill=ORANGE)
    d.polygon([(cx, cy + r - 9), (cx - 9, cy - 3), (cx, cy + 2), (cx + 9, cy - 3)], fill=SLATE_LT)
    f = F(18, bold=True)
    d.text((cx - 6, cy - r - 26), "U", font=f, fill=LANTERN)
    d.text((cx - 5, cy + r + 6), "S", font=F(14, bold=True), fill=MIST)


def scale_bar(d, x, y, s, tiles=20, label="20 tile = 320 px = 7 dtk jalan"):
    w = tiles * s
    d.rectangle((x, y, x + w, y + 8), fill=WHITE)
    d.rectangle((x, y, x + w // 2, y + 8), fill=SLATE_LT)
    d.line((x, y - 4, x, y + 12), fill=WHITE, width=2)
    d.line((x + w, y - 4, x + w, y + 12), fill=WHITE, width=2)
    d.text((x, y + 14), label, font=F(17), fill=PALE)


# =====================================================================
# 1. ATLAS DUNIA
# =====================================================================

def make_atlas(snap, plan, res):
    W, H = 3200, 1900
    img = Image.new("RGB", (W, H), INK)
    d = ImageDraw.Draw(img)
    # header
    d.rectangle((0, 0, W, 132), fill=(13, 17, 27))
    d.rectangle((0, 130, W, 134), fill=SLATE)
    d.text((70, 34), "ATLAS DUNIA SENJA", font=F(58, bold=True), fill=WHITE)
    d.text((72, 98), "Satu danau, empat rasa, dua kampung kecil. Peta kerja desain dunia, basis mancing-senja/senja@6795e03.",
           font=F(21), fill=PALE)
    badge(d, (W - 330, 42), "PETA 01 · BASIS 6795e03", F(20, bold=True), fg=INK, bg=LANTERN)

    S = 8
    MX, MY = 70, 170
    MW, MH = 280 * S, 150 * S
    draw_tile_map(d, snap, MX, MY, S)

    # district overlays (tipis) + frame
    for dz in snap["districts"]:
        col = {"benteng": (185, 198, 230), "neon": CYAN, "rimbun": ARCANE}[dz["id"]]
        x0, y0 = MX + dz["tx0"] * S, MY + dz["ty0"] * S
        x1, y1 = MX + (dz["tx1"] + 1) * S, MY + (dz["ty1"] + 1) * S
        # tint strip atas dan bingkai
        d.rectangle((x0, y0, x0 + 300, y0 + 34), fill=mix(col, INK, 0.35))
        d.rectangle((x0, y0, x1, y1), outline=col, width=3)
        d.text((x0 + 10, y0 + 5), dz["label"].upper(), font=F(19, bold=True), fill=WHITE)
    # outpost frames
    for o, label in ((snap["outposts"]["east"], "POS TIMUR"), (snap["outposts"]["south"], "KAMPUNG SELATAN")):
        cx, cy, reach = o["cx"], o["cy"], o["reach"]
        x0, y0 = MX + (cx - reach) * S, MY + cy * S
        x1, y1 = MX + (cx + reach) * S, MY + (cy + reach + 10) * S
        d.rectangle((x0, y0, x1, y1), outline=AMBER, width=3)
        d.rectangle((x0, y0, x0 + min(x1 - x0, 190), y0 + 28), fill=(55, 43, 28))
        d.text((x0 + 8, y0 + 4), label, font=F(15, bold=True), fill=LANTERN)

    def pt(tx, ty):
        return MX + tx * S, MY + ty * S

    # road highlight? gambar jalur utama tipis putus-putus emas redup agar terbaca
    # Ikuti tile Dirt dari peta: tidak digambar ulang, cukup penanda.

    # lore kecil (pink) dan pintu (biru)
    for lp in snap["loreProps"]:
        x, y = pt(lp["tx"] + .5, lp["ty"] + .5)
        d.rectangle((x - 4, y - 4, x + 4, y + 4), fill=ROSE, outline=INK, width=1)
    for dr in snap["doors"]:
        if dr["style"] in ("cyber", "medieval"):
            x, y = pt(dr["tx"] + .5, dr["ty"] + .5)
            d.rectangle((x - 4, y - 4, x + 4, y + 4), fill=CYAN if dr["style"] == "cyber" else PALE, outline=INK, width=1)

    # perairan: nomor + marker
    waters = [
        ("1", 75, 4, "Dermaga Tua", "spot awal, 1 dtk dari spawn", LANTERN),
        ("2", 52, 5, "Tanjung Batu", "air dalam dekat batu, 13 dtk", LANTERN),
        ("3", 117, 19, "Teluk Eceng", "dangkal, eceng, jetty kecil, 21 dtk", LANTERN),
        ("4", 130, 10, "Muara Sungai", "arus bertemu danau, 44 dtk", LANTERN),
        ("5", 233, 106, "Sungai Bening", "paling jauh: 90 dtk dari spawn", LANTERN),
        ("6", 48, 54, "Rawa Teduh", "gelap, pohon mati, 26 dtk", LANTERN),
        ("7", 75, 1, "Lubuk Dalam", "lempar jauh ke utara dari dermaga", LANTERN),
        ("8", 18, 36, "Parit Benteng Lama", "perairan distrik benteng, 29 dtk", (215, 220, 240)),
        ("9", 158, 29, "Dermaga Neon", "perairan distrik neon, 40 dtk", CYAN),
        ("10", 84, 82, "Kolam Rimbun Cahaya", "kolam roh, perairan distrik, 31 dtk", ARCANE),
    ]
    # marker dulu semua
    for num, tx, ty, name, sub, col in waters:
        x, y = pt(tx + .5, ty + .5)
        num_marker(d, x, y, num, r=17, fill=(13, 18, 29), outline=col, fg=col, font_size=16)

    # landmark markers non-air
    for tx, ty in [(92, 27), (90, 40), (44, 41), (195, 72), (81, 69), (228, 49), (152, 124), (28, 34)]:
        x, y = pt(tx + .5, ty + .5)
        d.ellipse((x - 9, y - 9, x + 9, y + 9), fill=WHITE, outline=INK, width=3)
        d.ellipse((x - 4, y - 4, x + 4, y + 4), fill=INK)

    # callout perairan dan tempat
    callout(d, pt(52.5, 5.5), pt(7, 0.7), "Tanjung Batu", "batu & laut dalam, 13 dtk", LANTERN, num="2", min_w=225, max_w=260, title_size=21, sub_size=14)
    callout(d, pt(75.5, 4.5), pt(40, 0.7), "Dermaga Tua", "spawn & ritual pertama, 1 dtk", LANTERN, num="1", min_w=235, max_w=260, title_size=21, sub_size=14)
    callout(d, pt(75.5, 1.5), pt(80, 0.5), "Lubuk Dalam", "zona air dalam, bukan pulau", LANTERN, num="7", min_w=205, max_w=250, title_size=21, sub_size=14)
    callout(d, pt(130.5, 10.5), pt(132, 1.0), "Muara Sungai", "mulut sungai & arus, 44 dtk", LANTERN, num="4", min_w=250, max_w=320)
    callout(d, pt(117.5, 19.5), pt(119, 20.0), "Teluk Eceng", "dermaga kecil, eceng, 21 dtk", LANTERN, num="3", min_w=235, max_w=300)
    callout(d, pt(233.5, 106.5), pt(240, 101.0), "Sungai Bening", "rute terpanjang, 90 dtk", LANTERN, num="5", min_w=220, max_w=290)
    callout(d, pt(48.5, 54.5), pt(22, 54.0), "Rawa Teduh", "rawa gelap di barat daya, 26 dtk", LANTERN, num="6", min_w=230, max_w=290)
    callout(d, pt(18.5, 36.5), pt(2, 46.0), "Parit Benteng Lama", "perairan distrik benteng, 29 dtk", (215, 220, 240), num="8", min_w=240, max_w=310)
    callout(d, pt(158.5, 29.5), pt(161, 17.0), "Dermaga Neon", "distrik cyber & perairannya, 40 dtk", CYAN, num="9", min_w=250, max_w=330)
    callout(d, pt(84.5, 82.5), pt(66, 96.0), "Kolam Rimbun Cahaya", "kolam roh & perairan distrik, 31 dtk", ARCANE, num="10", min_w=270, max_w=350)
    callout(d, pt(92.5, 27.5), pt(96, 30.5), "Kampung Danau", "hub: papan, warung, sumur, 9 rumah", AMBER, min_w=235, max_w=310, title_size=21, sub_size=14)
    callout(d, pt(90.5, 40.5), pt(97, 38.5), "Kebun Bareng", "12 petak, jadi 16 di tahap 3", MINT, min_w=220, max_w=290, title_size=21, sub_size=14)
    callout(d, pt(44.5, 41.5), pt(31, 33.5), "Pos Jaga Terbengkalai", "api unggun dingin di jalan poros", AMBER, title_size=19, sub_size=13, min_w=215, max_w=270)
    callout(d, pt(195.5, 72.5), pt(200, 63.5), "Jembatan Bening", "simpul Sungai, Selatan, Neon", AMBER, title_size=21, sub_size=14, min_w=215, max_w=290)
    callout(d, pt(81.5, 69.5), pt(86, 64.5), "Ambang Rimbun", "usulan gerbang utara (P0)", ARCANE, title_size=20, sub_size=14, min_w=210, max_w=275)
    callout(d, pt(228.5, 49.5), pt(242, 51.0), "Pos Timur", "5 rumah, kebun, Dara & Pak Darto", AMBER, title_size=21, sub_size=14, min_w=220, max_w=290)
    callout(d, pt(152.5, 124.5), pt(166, 126.5), "Kampung Selatan", "6 rumah, kebun, Maya & Raka", AMBER, title_size=21, sub_size=14, min_w=225, max_w=295)
    # label kecil tanpa kotak untuk dua tengaran jalan
    lx, ly = pt(135, 31.8)
    d.text((lx, ly), "Garis Tiang Mati", font=F(16, bold=True), fill=PALE, stroke_width=3, stroke_fill=(11, 15, 24))
    lx, ly = pt(20, 43.8)
    d.text((lx, ly), "Kapel Runtuh", font=F(16, bold=True), fill=PALE, stroke_width=3, stroke_fill=(11, 15, 24))

    # bingkai peta
    d.rectangle((MX - 3, MY - 3, MX + MW + 3, MY + MH + 3), outline=SLATE_LT, width=3)

    # ============ panel kanan
    PX, PY, PW, PH = 2360, 170, 770, 1200
    rr(d, (PX, PY, PX + PW, PY + PH), 24, fill=INK2, outline=SLATE, width=3)
    d.text((PX + 34, PY + 28), "CARA BACA DUNIA", font=F(30, bold=True), fill=LANTERN)
    d.text((PX + 34, PY + 68), "Utara adalah danau. Jalan poros mengikat barat ke timur.", font=F(19), fill=PALE)
    y = PY + 112
    # legend tile
    legend_tiles = [("~", "Danau dalam"), ("-", "Air dangkal"), ("=", "Sungai"), ("%", "Rawa"),
                    ("*", "Kolam roh"), (" ", "Rumput liar"), (":", "Tanah & jalan"), ("c", "Halaman batu")]
    for i, (c, label) in enumerate(legend_tiles):
        col, row = i % 2, i // 2
        lx = PX + 36 + col * 350
        ly = y + row * 36
        d.rectangle((lx, ly + 3, lx + 24, ly + 23), fill=TILE_COL[c], outline=SLATE_LT, width=1)
        d.text((lx + 34, ly), label, font=F(19), fill=PALE)
    y += 4 * 36 + 20
    d.line((PX + 34, y, PX + PW - 34, y), fill=SLATE, width=2)
    y += 22
    # marker legend: 2x2, ikon di kiri teks
    for i, (kind, col, label) in enumerate([
        ("num", LANTERN, "lingkaran bernomor = 10 perairan"),
        ("square", ROSE, "kotak merah muda = 24 catatan sejarah"),
        ("square", CYAN, "kotak biru = pintu toko / aula"),
        ("dot", AMBER, "putih = desa, outpost, jembatan"),
    ]):
        lx = PX + 40 + (i % 2) * 360
        ly = y + (i // 2) * 34
        if kind == "num":
            num_marker(d, lx + 10, ly + 12, "1", r=11, fill=INK2, outline=col, fg=col, font_size=12)
        elif kind == "square":
            d.rectangle((lx + 2, ly + 5, lx + 18, ly + 19), fill=col)
        else:
            d.ellipse((lx + 2, ly + 4, lx + 18, ly + 20), fill=WHITE, outline=INK, width=2)
        d.text((lx + 28, ly), label, font=F(16), fill=PALE)
    y += 2 * 34 + 12
    # tiga distrik
    d.text((PX + 34, y), "TIGA RASA DI TEPI DANAU", font=F(23, bold=True), fill=WHITE)
    y += 38
    for name, bounds, desc, col in [
        ("Benteng Lama", "x 2..38 · y 8..56", "Batu, parit, kapel runtuh, kandang, tangga tembok.", (185, 198, 230)),
        ("Dermaga Neon", "x 140..178 · y 8..58", "Beton basah, 6 blok dekat, 5 menara jauh, 6 toko.", CYAN),
        ("Rimbun Cahaya", "x 54..116 · y 70..94", "Grove, kolam roh, tujuh rune, pohon bercahaya.", ARCANE),
    ]:
        rr(d, (PX + 34, y, PX + PW - 34, y + 76), 12, fill=(20, 27, 43), outline=mix(col, INK, 0.45), width=2)
        d.rectangle((PX + 34, y + 12, PX + 40, y + 64), fill=col)
        d.text((PX + 54, y + 10), name, font=F(21, bold=True), fill=col)
        d.text((PX + PW - 220, y + 13), bounds, font=F(16), fill=MIST)
        d.text((PX + 54, y + 42), desc, font=F(16), fill=PALE)
        y += 88
    # angka kunci
    d.text((PX + 34, y + 4), "ANGKA KUNCI", font=F(23, bold=True), fill=WHITE)
    y += 42
    cards = [("280×150", "tile (4.480×2.400 px)"), ("42.000", "tile, 12,0% air"), ("10", "perairan, 86 tangkapan"), ("24", "catatan, 6 per wilayah"),
             ("23", "warga outdoor"), ("28", "pintu, semua terjangkau"), ("12.795", "prop, 97,6% vegetasi & batu"), ("8+2+1", "rute pendek, 2 kampung, 1 cadangan")]
    for i, (big, small) in enumerate(cards):
        col, row = i % 2, i // 2
        cx = PX + 34 + col * 356
        cy = y + row * 85
        rr(d, (cx, cy, cx + 340, cy + 72), 12, fill=(20, 27, 43), outline=SLATE, width=1)
        d.text((cx + 18, cy + 10), big, font=F(27, bold=True), fill=LANTERN)
        d.text((cx + 18, cy + 45), small, font=F(14), fill=MIST)
    y += 4 * 85 + 6
    # kompas + skala
    compass(d, PX + 86, y + 50, 36)
    scale_bar(d, PX + 158, y + 24, S, tiles=20, label="20 tile = 320 px = 7 dtk jalan")
    d.text((PX + 158, y + 68), "Kecepatan jalan 46 px/dtk. Satu hari game = 20 menit.", font=F(15), fill=MIST)
    d.text((PX + 158, y + 92), "Jarak di peta ini BFS 4-arah dari tile spawn (75,6).", font=F(15), fill=MIST)

    # ============ strip bawah: 10 perairan
    BY = 1420
    rr(d, (70, BY, W - 70, H - 42), 24, fill=INK2, outline=SLATE, width=3)
    d.text((100, BY + 24), "SEPULUH PERAIRAN, SEPULUH ALASAN UNTUK JALAN", font=F(30, bold=True), fill=LANTERN)
    d.text((100, BY + 64), "Tujuh perairan danau/sungai + tiga perairan distrik. Waktu tempuh adalah jalan kaki dari spawn tanpa berhenti.",
           font=F(18), fill=PALE)
    roles = {
        "1": "spot awal aman, Koi Bara & Ikan Matahari",
        "2": "ikan besar, air dalam dekat batu",
        "3": "dangkal, cepat, temuan & pesanan kecil",
        "4": "ikan sungai sedang, arus, dekat Neon",
        "5": "benih sungai, sidat, udang; rute terpanjang",
        "6": "gabus, lele, toman; cover tinggi",
        "7": "puncak penghasilan, tunggu paling lama",
        "8": "10 ikan khas benteng & sejarah parit",
        "9": "11 ikan khas neon, hasil elektronik",
        "10": "10 ikan sihir, embun, bulan, akar",
    }
    for i, (num, tx, ty, name, sub, col) in enumerate(waters):
        c, r = i % 5, i // 5
        cx = 98 + c * 600
        cy = BY + 108 + r * 146
        rr(d, (cx, cy, cx + 574, cy + 128), 14, fill=(19, 25, 40), outline=SLATE, width=1)
        num_marker(d, cx + 34, cy + 34, num, r=17, fill=(13, 18, 29), outline=col, fg=col, font_size=16)
        d.text((cx + 64, cy + 14), name, font=F(23, bold=True), fill=WHITE)
        dtk = {"1": "1", "2": "13", "3": "21", "4": "44", "5": "90", "6": "26", "7": "1", "8": "29", "9": "40", "10": "31"}[num]
        d.text((cx + 432, cy + 18), f"{dtk} dtk", font=F(18, bold=True), fill=col)
        d.text((cx + 22, cy + 64), roles[num], font=F(17), fill=PALE)
        d.text((cx + 22, cy + 92), {"1": "Dermaga Tua", "2": "Tanjung Batu", "3": "Teluk Eceng / dermaga kecil", "4": "Muara Sungai", "5": "Sungai Bening", "6": "Rawa Teduh / tepi barat", "7": "zona air utara dari dermaga", "8": "Benteng Lama", "9": "Dermaga Neon", "10": "Rimbun Cahaya"}[num],
               font=F(15), fill=MIST)
    d.text((W - 760, H - 62), "Peta desain, bukan screenshot HUD. Sumber: buildMap() 6795e03; lihat 07-audit-tata-ruang-6795e03.md.",
           font=F(15), fill=MIST)
    img.save(OUT / "senja-atlas-dunia.png", optimize=True)
    return img


# =====================================================================
# 2. PETA USULAN
# =====================================================================

def make_overlay(snap, plan, res):
    W, H = 3200, 1980
    img = Image.new("RGB", (W, H), INK)
    d = ImageDraw.Draw(img)
    d.rectangle((0, 0, W, 132), fill=(13, 17, 27))
    d.rectangle((0, 130, W, 132), fill=SLATE)
    d.text((70, 32), "PETA USULAN: YANG DITAMBAH, BUKAN DIROMBAK", font=F(50, bold=True), fill=WHITE)
    d.text((72, 96), "36 POI (21 sudah ada, 15 usulan), 8 rute, 26 titik dekor Pemulihan Lembah, 3 ruang eksplorasi, 1 zona cadangan P2.",
           font=F(21), fill=PALE)
    bt = "PETA 02 · RENCANA INDUK DUNIA"
    bw = text_w(d, bt, F(20, bold=True)) + 28
    badge(d, (W - 70 - bw, 42), bt, F(20, bold=True), fg=INK, bg=MINT)

    S = 8
    MX, MY = 70, 170
    MW, MH = 280 * S, 150 * S
    draw_tile_map(d, snap, MX, MY, S, dim=0.52)

    def pt(tx, ty):
        return MX + tx * S, MY + ty * S

    # frame
    d.rectangle((MX - 3, MY - 3, MX + MW + 3, MY + MH + 3), outline=SLATE_LT, width=3)

    # Zona cadangan Pelabuhan Kabut (sketsa ringkas; detail di peta 04)
    pel = plan["pelabuhan_kabut"]
    zx0, zy0 = pt(pel["tx0"], pel["ty0"])
    zx1, zy1 = pt(pel["tx1"] + 1, pel["ty1"] + 1)
    d.rectangle((zx0, zy0, zx1, zy1), fill=(31, 27, 57), outline=ARCANE, width=4)
    # badge judul di dalam zona
    d.rectangle((zx0 + 10, zy0 + 10, zx1 - 10, zy0 + 54), fill=(22, 19, 43))
    d.text((zx0 + 24, zy0 + 18), "P2 · PELABUHAN KABUT (CADANGAN)", font=F(23, bold=True), fill=ARCANE)
    # ringkasan konsep di dalam zona (tanpa sketsa basin agar tidak menimpa judul)
    cy = zy0 + 70
    cy = para(d, (zx0 + 24, cy), "Zona kosong 71×41 tile: 0 bangunan, 0 pintu, 0 lore lama. Cocok untuk distrik kelima tanpa menggeser apa pun yang sudah ada.",
              F(17), PALE, zx1 - zx0 - 48, leading=5)
    cy += 14
    for i, (txt, cc) in enumerate([("basin air 28×8 tile", (143, 212, 196)), ("7 POI konsep", ARCANE), ("5 prop baru", LANTERN), ("8 ikan bonus", MINT)]):
        cxx = zx0 + 24 + (i % 2) * 260
        cyy = cy + (i // 2) * 40
        chip(d, (cxx, cyy), txt, F(15, bold=True), fg=cc, bg=(20, 20, 42), outline=mix(cc, INK, 0.45), pad_x=12, pad_y=6)
    # kartu info bawah di dalam zona
    card = (zx0 + 12, zy1 - 86, zx1 - 12, zy1 - 12)
    d.rectangle(card, fill=(16, 16, 32), outline=(92, 72, 140), width=2)
    cy = card[1] + 10
    cy = para(d, (card[0] + 14, cy), "Belum dirakit dan bukan syarat selesai 1.0. Rincian: 08-distrik-kelima-pelabuhan-kabut.md dan peta 04.",
             F(15), PALE, card[2] - card[0] - 28, leading=4)

    # highlight existing landmarks redup
    for tx, ty, label, col in [(92, 27, "Desa", AMBER), (18, 32, "Benteng", (185, 198, 230)), (158, 30, "Neon", CYAN),
                               (84, 87, "Rimbun", ARCANE), (228, 49, "Pos Timur", AMBER), (152, 124, "K. Selatan", AMBER)]:
        x, y = pt(tx + .5, ty + .5)
        d.ellipse((x - 8, y - 8, x + 8, y + 8), fill=INK2, outline=mix(col, INK, 0.15), width=3)
        d.text((x + 12, y - 11), label, font=F(19, bold=True), fill=mix(col, WHITE, 0.15), stroke_width=3, stroke_fill=(10, 14, 22))

    # Jalur Bening
    tapak_by_id = {t["id"]: t for t in plan["usulan_tapak"]}
    way = tapak_by_id["jalur-bening"]["waypoints"]
    pts = [pt(x + .5, y + .5) for x, y in way]
    for a, b in zip(pts, pts[1:]):
        d.line((a, b), fill=(11, 16, 26), width=13)
        d.line((a, b), fill=LANTERN, width=7)
    for p in pts:
        d.ellipse((p[0] - 7, p[1] - 7, p[0] + 7, p[1] + 7), fill=ORANGE, outline=INK, width=2)
    # label jalur
    callout(d, pt(210, 90), pt(214, 84), "2 · Jalur Bening", "2 tile lebar, 11 waypoint, +-25 dtk dari jembatan", LANTERN,
            title_size=22, sub_size=15, min_w=210, max_w=350)

    # marker usulan P0 (amber), P1 (cyan/mint), P2 (violet)
    def prop_marker(tx, ty, num, col, filled=False):
        x, y = pt(tx + .5, ty + .5)
        num_marker(d, x, y, str(num), r=17, fill=col if filled else (13, 18, 29), outline=col, fg=INK if filled else col, font_size=16)
        return x, y

    # 1 Gapura Rimbun
    prop_marker(81, 69, 1, LANTERN)
    # 3 Titian Bening
    d.rectangle((pt(231.8, 105.8)[0], pt(231.8, 105.8)[1], pt(234, 107.3)[0], pt(234, 107.3)[1]), fill=MINT, outline=INK, width=2)
    prop_marker(232.5, 106.2, 3, LANTERN)
    # 4 Papan Pos Timur
    prop_marker(224, 53, 4, LANTERN)
    # 5 Papan Kampung Selatan
    prop_marker(154, 126, 5, LANTERN)
    # 6 Patok Muara
    prop_marker(132, 14, 6, LANTERN)
    # 7 Petak baru
    for i, tx in enumerate([86, 88, 90, 92]):
        x0, y0 = pt(tx, 44)
        x1, y1 = pt(tx + 2, 45)
        d.rectangle((x0, y0, x1, y1), fill=(110, 190, 120), outline=INK, width=2)
    prop_marker(90, 44, 7, MINT, filled=True)
    # 8 Titian Rawa
    d.rectangle((pt(49, 54)[0], pt(49, 54)[1], pt(52, 56)[0], pt(52, 56)[1]), fill=MINT, outline=INK, width=2)
    prop_marker(50, 54, 8, MINT)
    # 9 bunga desa
    prop_marker(89, 30, 9, MINT)
    # 10 lampion alun-alun
    prop_marker(95, 32, 10, MINT)
    # 11 lentera dermaga (di tiang)
    for tx, ty in [(73, 3), (77, 3), (74, 8), (76, 8), (74, 12), (76, 12)]:
        x, y = pt(tx + .5, ty + .5)
        d.ellipse((x - 5, y - 5, x + 5, y + 5), fill=LANTERN, outline=INK, width=1)
    prop_marker(75, 6, 11, MINT)
    # 12 Aula Bawah Benteng
    prop_marker(20, 35, 12, (255, 170, 210))
    ex, ey = pt(16.5, 36.5)
    d.ellipse((ex - 6, ey - 6, ex + 6, ey + 6), fill=CYAN, outline=INK, width=2)
    d.line((pt(20.5, 35.5), (ex, ey)), fill=CYAN, width=3)
    # 13 Jalur Inspeksi Neon
    prop_marker(155, 44, 13, (255, 170, 210))
    ex, ey = pt(155.5, 40.5)
    d.ellipse((ex - 6, ey - 6, ex + 6, ey + 6), fill=CYAN, outline=INK, width=2)
    d.line((pt(155.5, 44.5), (ex, ey)), fill=CYAN, width=3)
    # 14 Akar Bawah Rimbun
    prop_marker(84, 94, 14, (255, 170, 210))

    # callout khusus marker yang penting
    callouts = [
        (prop_marker(81, 69, 1, LANTERN), pt(91, 63), "1 · Ambang Rimbun", "2 rune + 1 lentera; P0, tanpa mekanik", LANTERN),
        (prop_marker(155, 44, 13, (255, 170, 210)), pt(164, 50), "13 · Jalur Inspeksi Neon", "masuk blok-153, keluar di promenade", (255, 170, 210)),
        (prop_marker(90, 44, 7, MINT, filled=True), pt(102, 46), "7 · Petak 12..15", "baris y=44 + papan, lentera, bunga", MINT),
        (prop_marker(20, 35, 12, (255, 170, 210)), pt(3, 43), "12 · Aula Bawah Benteng", "pintas ke halaman (16,36)", (255, 170, 210)),
        (prop_marker(84, 94, 14, (255, 170, 210)), pt(101, 96), "14 · Akar Bawah Rimbun", "gerbang akar (84,94); 3 ruang", (255, 170, 210)),
    ]
    # Hindari marker ganda: gambar ulang marker nomor kecil di atas sudah ada; panggil callout tanpa gambar marker baru.
    # (num_marker digambar ulang di callout hanya teks; marker sudah di atas)
    for p, bxy, title, sub, col in callouts:
        callout(d, p, bxy, title, sub, col, title_size=21, sub_size=14, min_w=200, max_w=360)
    # tambahan label kecil untuk 2,3,4,5,6,8,9,10,11 di panel kanan saja (tidak di peta)

    # ===== Panel kanan
    PX, PY, PW, PH = 2360, 170, 770, 1200
    rr(d, (PX, PY, PX + PW, PY + PH), 24, fill=INK2, outline=SLATE, width=3)
    d.text((PX + 34, PY + 26), "RENCANA INDUK DUNIA", font=F(31, bold=True), fill=LANTERN)
    d.text((PX + 34, PY + 68), "Prinsip: tambah alasan untuk berhenti, bukan tambah luas kosong.", font=F(18), fill=PALE)
    y = PY + 106
    sections = [
        ("P0 · WAJIB UNTUK SELESAI 1.0", LANTERN, [
            ("1", "Ambang Rimbun: rune (79,69), rune (83,69), lentera (82,68)"),
            ("2", "Jalur Bening: 11 waypoint, 2 tile, dari jembatan ke tebing sungai"),
            ("3", "Titian Bening: 4 tile Dock, papan (226,102), lentera (228,104)"),
            ("4", "Papan Pos Timur di (224,53)"),
            ("5", "Papan Kampung Selatan di (154,126)"),
            ("6", "Patok Muara di (132,14)"),
        ]),
        ("P1 · PEMULIHAN LEMBAH + RUANG EKSPLORASI", MINT, [
            ("7", "Petak 12..15 di baris y=44, x=86..93; papan (84,45), lentera (94,45)"),
            ("8", "Titian Rawa: 6 tile Dock di (49..51,54..55)"),
            ("9", "Kebun Bunga: 7 rumpun di tepi alun-alun"),
            ("10", "Lampion Alun-Alun: 4 tiang di (86,31), (90,32), (95,32), (98,31)"),
            ("11", "Lentera Dermaga: 6 lentera di tiang dockpost yang ada"),
            ("12", "Aula Bawah Benteng: masuk aula (20,35), pintas ke (16,36)"),
            ("13", "Jalur Inspeksi Neon: masuk blok-153 (155,44), pintas ke (155,40)"),
            ("14", "Akar Bawah Rimbun: gerbang akar di (84,94)"),
        ]),
    ]
    for title, col, rows in sections:
        d.rectangle((PX + 34, y, PX + PW - 34, y + 38), fill=mix(col, INK, 0.72))
        d.text((PX + 48, y + 8), title, font=F(19, bold=True), fill=col)
        y += 46
        for num, txt in rows:
            num_marker(d, PX + 58, y + 13, num, r=13, fill=INK, outline=col, fg=col, font_size=13)
            lines = wrap(d, txt, F(17), PW - 156)
            for ln in lines:
                d.text((PX + 82, y + 2), ln, font=F(17), fill=PALE)
                y += 22
            y += 8
        y += 12
    d.rectangle((PX + 34, y, PX + PW - 34, y + 42), fill=(37, 31, 66))
    d.text((PX + 48, y + 10), "P2 · CADANGAN (BUKAN SYARAT 1.0)", font=F(19, bold=True), fill=ARCANE)
    y += 52
    y = para(d, (PX + 36, y), "Pelabuhan Kabut di zona barat daya x=24..94, y=102..142. Konsep 7 POI, basin air, 5 prop baru, 8 ikan bonus. Perlu persetujuan Pixel/Gagas dan lulus P0/P1 dulu.",
             F(17), PALE, PW - 72)
    y += 16
    d.line((PX + 34, y, PX + PW - 34, y), fill=SLATE, width=2)
    y += 20
    # mini inset kebun
    d.text((PX + 34, y), "INSET KEBUN: 12 → 16 PETAK", font=F(21, bold=True), fill=MINT)
    y += 36
    gx0, gy0 = PX + 44, y
    cell = 22
    for row in range(2):
        for col in range(6):
            x = gx0 + col * 2 * cell
            yy = gy0 + row * 3 * cell
            d.rectangle((x, yy, x + 2 * cell - 4, yy + cell - 4), fill=(88, 70, 46), outline=(190, 146, 80), width=2)
    for col in range(4):
        x = gx0 + col * 2 * cell
        yy = gy0 + 2 * 3 * cell
        d.rectangle((x, yy, x + 2 * cell - 4, yy + cell - 4), fill=(88, 122, 82), outline=MINT, width=3)
        d.text((x + 9, yy + 1), str(12 + col), font=F(14, bold=True), fill=WHITE)
    # panah oranye: titik awal jalur baru di kanan baris petak baru
    ay = gy0 + 6 * cell + 5
    d.line((gx0 + 8 * cell, ay, gx0 + 12 * cell - 6, ay), fill=ORANGE, width=4)
    d.polygon([(gx0 + 12 * cell - 4, ay), (gx0 + 12 * cell - 16, ay - 7), (gx0 + 12 * cell - 16, ay + 7)], fill=ORANGE)
    # kolom teks kanan inset
    tx0, ty0 = PX + 344, gy0
    d.text((tx0, ty0), "12 petak lama", font=F(18, bold=True), fill=PALE)
    d.text((tx0, ty0 + 26), "2 baris × 6 petak", font=F(15), fill=MIST)
    d.text((tx0, ty0 + 52), "4 petak baru: indeks 12..15", font=F(16, bold=True), fill=MINT)
    para(d, (tx0, ty0 + 78), "Garis oranye = awal Jalur Jembatan baru di (95,45). Awal lama (89,44) menabrak petak 12..15 dan wajib digeser saat tahap 3 aktif.", F(14), PALE, 380, leading=4)
    y = gy0 + 6 * cell + 34
    d.line((PX + 34, y - 12, PX + PW - 34, y - 12), fill=SLATE, width=2)
    d.text((PX + 34, y), "KEPEMILIKAN", font=F(21, bold=True), fill=WHITE)
    y += 34
    y = para(d, (PX + 36, y), "Bumi: peta & aturan. Dika/Pixel: tilemap, jalur, interior. Bima: petak & tuas. Palet: bunga, lampion, gerbang, rune. Tinta: papan & teks ruang. Nada: SFX ruang. Rupa: peta K & prompt. Gagas: hadiah dan angka.", F(15), PALE, PW - 72, leading=4)

    # ===== strip bawah: tabel usulan tapak verbose
    BY = 1420
    rr(d, (70, BY, W - 70, H - 42), 24, fill=INK2, outline=SLATE, width=3)
    d.text((100, BY + 24), "RINCIAN TAPAK YANG SUDAH DIVALIDASI TERHADAP PETA 6795e03", font=F(29, bold=True), fill=LANTERN)
    d.text((100, BY + 62), "Semua koordinat lulus validasi tapak (0 error). Dua peringatan kosmetik: 3 batu dekor di Jalur Bening dan 1 papan di dekat rumpun bunga.",
           font=F(18), fill=PALE)
    rows = [
        ("1", "P0", "Ambang Rimbun", "rune (79,69), rune (83,69), lentera (82,68) · scenic · Dika/Palet"),
        ("2", "P0", "Jalur Bening", "193,75 → 196,79 → 200,83 → 204,87 → 208,91 → 212,94 → 216,98 → 220,101 → 224,103 → 227,105 → 229,106 → 231,106 · 2 tile · Dika/Pixel"),
        ("3", "P0", "Titian Bening", "Dock (232..233,106..107), notice (226,102), lantern (228,104) · Dika/Palet/Tinta"),
        ("4", "P0", "Papan Pos Timur", "notice (224,53) · scenic · Dika/Tinta"),
        ("5", "P0", "Papan Kampung Selatan", "notice (154,126) · scenic · Dika/Tinta"),
        ("6", "P0", "Patok Muara", "sign (132,14) · scenic · Dika/Tinta"),
        ("7", "P1", "Empat Petak Baru", "Plot (86,44), (88,44), (90,44), (92,44) + sign (84,45) + lantern (94,45) · geser Jalur Jembatan ke (95,45) · Bima/Dika/Palet"),
        ("8", "P1", "Titian Rawa", "Dock (49..51,54..55); dockpost (49,54), (51,55) · 6 tile Swamp → Dock · Dika/Palet"),
        ("9", "P1", "Kebun Bunga Desa", "7 rumpun di (84,28), (85,30), (89,30), (95,30), (99,30), (90,33), (95,33) · non-solid · Palet/Dika"),
        ("10", "P1", "Lampion Alun-Alun", "4 tiang di (86,31), (90,32), (95,32), (98,31) · non-solid · Palet/Dika/Nada"),
        ("11", "P1", "Lentera Dermaga", "6 mount di dockpost (73,3), (77,3), (74,8), (76,8), (74,12), (76,12) · tanpa tile solid baru · Palet/Dika/Nada"),
        ("12", "P1", "Aula Bawah Benteng", "masuk pintu aula-benteng (20,35); exit (16,36) · interior authored 3 ruang · Dika/Bima/Tinta"),
        ("13", "P1", "Jalur Inspeksi Neon", "masuk blok-153 (155,44); exit (155,40) · interior authored 3 ruang · Dika/Bima/Tinta"),
        ("14", "P1", "Akar Bawah Rimbun", "gerbang akar (84,94) · interior authored 3 ruang · Dika/Bima/Tinta"),
    ]
    cols = [rows[:7], rows[7:]]
    for ci, chunk in enumerate(cols):
        base_x = 100 + ci * 1500
        yy = BY + 104
        for num, pri, name, detail in chunk:
            col = LANTERN if pri == "P0" else MINT
            num_marker(d, base_x + 14, yy + 13, num, r=13, fill=INK, outline=col, fg=col, font_size=13)
            d.text((base_x + 36, yy), pri, font=F(15, bold=True), fill=col)
            d.text((base_x + 80, yy - 1), name, font=F(17, bold=True), fill=WHITE)
            nx = base_x + 80 + int(text_w(d, name, F(17, bold=True))) + 22
            lines = wrap(d, detail, F(14), 1450 - 80 - (nx - base_x) + 80)
            # tulis detail di bawah nama supaya dua kolom lega
            lines = wrap(d, detail, F(14), 1390)
            for ln in lines[:2]:
                d.text((base_x + 80, yy + 20), ln, font=F(14), fill=PALE)
                yy += 18
            yy += 30
    img.save(OUT / "senja-peta-usulan.png", optimize=True)
    return img


def arrow(d, p1, p2, col, width=5, head=16):
    d.line((p1[0], p1[1], p2[0], p2[1]), fill=col, width=width)
    ang = math.atan2(p2[1] - p1[1], p2[0] - p1[0])
    left = (p2[0] - head * math.cos(ang - 0.55), p2[1] - head * math.sin(ang - 0.55))
    right = (p2[0] - head * math.cos(ang + 0.55), p2[1] - head * math.sin(ang + 0.55))
    d.polygon([p2, left, right], fill=col)


# =====================================================================
# 3. PETA RUANG EKSPLORASI
# =====================================================================

def make_exploration(snap, plan, res):
    W, H = 3200, 1330
    img = Image.new("RGB", (W, H), INK)
    d = ImageDraw.Draw(img)
    d.rectangle((0, 0, W, 132), fill=(13, 17, 27))
    d.rectangle((0, 130, W, 132), fill=SLATE)
    d.text((70, 30), "TIGA RUANG EKSPLORASI SANTAI", font=F(52, bold=True), fill=WHITE)
    d.text((72, 94), "Dungeon tanpa combat, tanpa gagal, tanpa timer. Tiga sampai lima menit, hadiah cerita dan satu pintas kecil.",
           font=F(21), fill=PALE)
    bt = "PETA 03 · P1 · BELUM DIRAKIT"
    bw = text_w(d, bt, F(20, bold=True)) + 28
    badge(d, (W - 70 - bw, 42), bt, F(20, bold=True), fg=INK, bg=(255, 170, 210))

    cards = [
        dict(x=70, accent=(205, 210, 235), num="A", title="AULA BAWAH BENTENG", dist="BENTENG LAMA",
             sub="Tema: air yang diam dibayar dengan garam.",
             masuk="Masuk: pintu Aula (20,35) → Balai Peta",
             keluar="Keluar: kembali ke Aula, atau pintas ke halaman (16,36)",
             reward="Hadiah: 2 catatan baru + pintas kecil + lonceng lembut"),
        dict(x=1095, accent=CYAN, num="B", title="JALUR INSPEKSI NEON", dist="DERMAGA NEON",
             sub="Tema: pompa yang berhenti sendiri, jangan diperbaiki.",
             masuk="Masuk: blok-153 (155,44) → Loket Pemeliharaan",
             keluar="Keluar: pintas ke promenade di (155,40)",
             reward="Hadiah: 1 catatan pemelihara + pintas + vista genangan"),
        dict(x=2120, accent=ARCANE, num="C", title="AKAR BAWAH RIMBUN", dist="RIMBUN CAHAYA",
             sub="Tema: air yang masuk tidak keluar.",
             masuk="Masuk: gerbang akar (84,94) → Akar Depan",
             keluar="Keluar: kembali ke gerbang akar; tanpa pintas",
             reward="Hadiah: 1 catatan akar + vista kolam pantul"),
    ]
    CY, CH = 170, 900
    CAN_H = 600
    for ci, c in enumerate(cards):
        cx, cy, cw = c["x"], CY, 985
        col = c["accent"]
        rr(d, (cx, cy, cx + cw, cy + CH), 24, fill=INK2, outline=SLATE, width=3)
        d.rectangle((cx + 26, cy + 24, cx + 78, cy + 76), fill=col)
        d.text((cx + 39, cy + 29), c["num"], font=F(30, bold=True), fill=INK)
        d.text((cx + 94, cy + 20), c["title"], font=F(31, bold=True), fill=WHITE)
        chip(d, (cx + 94, cy + 62), c["dist"], F(15, bold=True), fg=col, bg=mix(col, INK, 0.78), outline=mix(col, INK, 0.4), pad_y=5)
        d.text((cx + 28, cy + 100), c["sub"], font=F(18), fill=PALE)

        gx0, gy0, gw, gh = cx + 26, cy + 136, cw - 52, CAN_H
        rr(d, (gx0, gy0, gx0 + gw, gy0 + gh), 16, fill=(13, 18, 29), outline=SLATE, width=2)
        for xx in range(gx0 + 20, gx0 + gw - 10, 26):
            d.line((xx, gy0 + 8, xx, gy0 + gh - 8), fill=(20, 28, 45), width=1)
        for yy in range(gy0 + 20, gy0 + gh - 8, 26):
            d.line((gx0 + 8, yy, gx0 + gw - 8, yy), fill=(20, 28, 45), width=1)

        def room(x, y, w, h, title, sub, outline=None, fill=(25, 33, 52)):
            """x dan y relatif terhadap kiri-atas kanvas denah (gx0, gy0)."""
            ox, oy = gx0 + x, gy0 + y
            rr(d, (ox, oy, ox + w, oy + h), 10, fill=fill, outline=outline or col, width=3)
            tf = F(15, bold=True)
            while text_w(d, title, tf) > w - 20 and tf.size > 11:
                tf = F(tf.size - 1, bold=True)
            d.text((ox + 10, oy + 8), title, font=tf, fill=WHITE)
            yy = oy + 30
            for ln in wrap(d, sub, F(13), w - 20)[:2]:
                d.text((ox + 10, yy), ln, font=F(13), fill=MIST)
                yy += 16
            return ox, oy, w, h

        # panel petunjuk di atas denah
        rr(d, (gx0 + 26, gy0 + 18, gx0 + gw - 26, gy0 + 78), 10, fill=(20, 27, 43), outline=SLATE, width=1)
        d.text((gx0 + 42, gy0 + 27), "PETUNJUK DI LOKASI", font=F(15, bold=True), fill=LANTERN)

        if ci == 0:
            d.text((gx0 + 42, gy0 + 50), "Plakat Balai Peta: \"kiri ditutup, kanan dibuka\". Salah pasang hanya menutup gerbang lagi.", font=F(15), fill=PALE)
            r1 = room(40, 250, 235, 175, "Balai Peta · 14×10", "peta air lama, bendera, pintu ke lorong")
            r2 = room(320, 270, 350, 190, "Lorong Parit · 20×8", "saluran parit di dinding utara")
            r3 = room(715, 250, 215, 175, "Gudang Garam · 12×10", "peti, palung, jendela parit, tangga keluar")
            # koridor relatif terhadap r1/r2/r3
            d.rectangle((r1[0] + 235, r1[1] + 78, r2[0], r1[1] + 118), fill=(25, 33, 52), outline=col, width=2)
            d.rectangle((r2[0] + 350, r2[1] + 60, r3[0], r2[1] + 100), fill=(25, 33, 52), outline=col, width=2)
            # saluran air + dua roda parit
            d.rectangle((r2[0] + 14, r2[1] + 54, r2[0] + 336, r2[1] + 78), fill=(30, 73, 98), outline=(70, 140, 170), width=2)
            d.text((r2[0] + 24, r2[1] + 57), "saluran parit (visual)", font=F(13), fill=(143, 212, 196))
            for wx, lab, state, scol in [(r2[0] + 84, "RODA KIRI", "TUTUP", ORANGE), (r2[0] + 266, "RODA KANAN", "BUKA", MINT)]:
                wy = r2[1] + 116
                d.ellipse((wx - 24, wy - 24, wx + 24, wy + 24), fill=(13, 18, 29), outline=scol, width=4)
                d.line((wx - 16, wy, wx + 16, wy), fill=scol, width=4)
                d.line((wx, wy - 16, wx, wy + 16), fill=scol, width=4)
                d.text((wx - 36, wy + 28), lab, font=F(12, bold=True), fill=WHITE)
                d.text((wx - 28, wy + 43), state, font=F(12, bold=True), fill=scol)
            # label gerbang di atas koridor
            d.text((r2[0] + 350, r2[1] + 34), "gerbang", font=F(12, bold=True), fill=MINT)
            # panah masuk/keluar
            arrow(d, (r1[0] + 115, gy0 + 566), (r1[0] + 115, r1[1] + 175), MIST, width=5)
            d.text((r1[0] + 130, gy0 + 520), "dari Aula (20,35)", font=F(15, bold=True), fill=PALE)
            arrow(d, (r3[0] + 108, r3[1] + 175), (r3[0] + 108, gy0 + 566), CYAN, width=5)
            d.text((r3[0] + 124, gy0 + 506), "pintas ke halaman", font=F(15, bold=True), fill=CYAN)
            d.text((r3[0] + 124, gy0 + 526), "tile (16,36)", font=F(14), fill=PALE)
        elif ci == 1:
            d.text((gx0 + 42, gy0 + 50), "Diagram di Loket: buka katup berurutan Mint → Amber → Magenta. Salah urutan = reset.", font=F(15), fill=PALE)
            r1 = room(38, 250, 230, 180, "Loket Pemeliharaan · 12×8", "diagram urutan katup di dinding")
            r2 = room(308, 274, 360, 155, "Pipa Bawah · 19×7", "tiga katup warna; salah urutan = reset")
            r3 = room(720, 240, 210, 190, "Muka Air · 10×8", "jendela air, panel pompa, tangga servis")
            d.rectangle((r1[0] + 230, r1[1] + 76, r2[0], r1[1] + 114), fill=(25, 33, 52), outline=col, width=2)
            d.rectangle((r2[0] + 360, r2[1] + 66, r3[0], r2[1] + 104), fill=(25, 33, 52), outline=col, width=2)
            d.rectangle((r1[0] + 12, r1[1] + 64, r1[0] + 218, r1[1] + 164), fill=(13, 18, 29), outline=SLATE, width=1)
            d.text((r1[0] + 22, r1[1] + 70), "diagram urutan:", font=F(13), fill=MIST)
            for k, (cc, nm) in enumerate([(MINT, "Mint"), (AMBER, "Amber"), (MAGENTA, "Magenta")]):
                bx0 = r1[0] + 22 + k * 64
                d.rectangle((bx0, r1[1] + 94, bx0 + 42, r1[1] + 132), fill=cc, outline=WHITE, width=2)
                d.text((bx0, r1[1] + 136), nm, font=F(12, bold=True), fill=PALE)
            for k, (cc, nm) in enumerate([(MINT, "1 Mint"), (AMBER, "2 Amber"), (MAGENTA, "3 Magenta")]):
                vx = r2[0] + 70 + k * 110
                vy = r2[1] + 98
                d.line((vx - 42, r2[1] + 56, vx + 42, r2[1] + 56), fill=mix(cc, INK, 0.4), width=10)
                d.ellipse((vx - 22, vy - 22, vx + 22, vy + 22), fill=(13, 18, 29), outline=cc, width=4)
                d.ellipse((vx - 6, vy - 6, vx + 6, vy + 6), fill=cc)
                d.text((vx - 34, vy + 24), nm, font=F(13, bold=True), fill=cc)
            d.line((r2[0] + 312, r2[1] + 64, r2[0] + 312, r2[1] + 106), fill=MINT, width=7)
            d.text((r2[0] + 322, r2[1] + 32), "shutter", font=F(12, bold=True), fill=MINT)
            arrow(d, (r1[0] + 115, gy0 + 566), (r1[0] + 115, r1[1] + 180), MIST, width=5)
            d.text((r1[0] + 130, gy0 + 520), "dari blok-153 (155,44)", font=F(15, bold=True), fill=PALE)
            arrow(d, (r3[0] + 105, r3[1]), (r3[0] + 105, gy0 + 112), CYAN, width=5)
            d.text((r3[0] - 28, gy0 + 92), "pintas ke promenade (155,40)", font=F(15, bold=True), fill=CYAN)
        else:
            d.text((gx0 + 42, gy0 + 50), "Relief lantai: tiga garis cahaya menunjuk ke kolam tengah. Tekan E untuk memutar rune; tidak ada timer.", font=F(15), fill=PALE)
            r2 = room(340, 104, 335, 280, "Jantung Embun · 15×11", "tiga rune mengelilingi kolam tengah")
            r1 = room(398, 454, 220, 122, "Akar Depan · 10×8", "gerbang permukaan, akar, jamur")
            r3 = room(744, 164, 195, 205, "Kolam Bawah · 12×9", "vista & catatan akar; tanpa gagal")
            # koridor vertikal R1 -> R2 dan horizontal R2 -> R3
            d.rectangle((r2[0] + 140, r2[1] + 280, r2[0] + 180, r1[1]), fill=(25, 33, 52), outline=col, width=2)
            d.rectangle((r2[0] + 335, r2[1] + 204, r3[0], r2[1] + 240), fill=(25, 33, 52), outline=col, width=2)
            cx2, cy2 = r2[0] + 165, r2[1] + 156
            d.ellipse((cx2 - 72, cy2 - 56, cx2 + 72, cy2 + 56), fill=(44, 73, 118), outline=CYAN, width=4)
            d.ellipse((cx2 - 38, cy2 - 28, cx2 + 38, cy2 + 28), fill=(90, 70, 150))
            d.text((cx2 - 26, cy2 - 9), "kolam", font=F(15, bold=True), fill=WHITE)
            for rx, ry, lab in [(r2[0] + 44, cy2, "Rune Barat"), (cx2, r2[1] + 86, "Rune Utara"), (r2[0] + 290, cy2, "Rune Timur")]:
                d.ellipse((rx - 21, ry - 21, rx + 21, ry + 21), fill=(13, 18, 29), outline=ARCANE, width=4)
                dx = 21 if "Barat" in lab else -21 if "Timur" in lab else 0
                dy = 21 if "Utara" in lab else 0
                d.line((rx, ry, rx + dx, ry + dy), fill=CYAN, width=5)
                ly = ry + 25 if "Utara" in lab else ry - 34
                lx = rx - 38 if "Utara" not in lab else rx - 38
                if "Timur" in lab:
                    lx = rx - 28
                d.text((lx, ly), lab, font=F(13, bold=True), fill=PALE)
            arrow(d, (r1[0] + 110, gy0 + 570), (r1[0] + 110, r1[1] + 122), MIST, width=5)
            d.text((r1[0] + 125, gy0 + 542), "gerbang akar (84,94)", font=F(15, bold=True), fill=PALE)

        yy = gy0 + gh + 14
        d.text((cx + 30, yy), c["masuk"], font=F(16), fill=PALE)
        d.text((cx + 30, yy + 25), c["keluar"], font=F(16), fill=PALE)
        d.text((cx + 30, yy + 50), c["reward"], font=F(16, bold=True), fill=col)
        chip(d, (cx + cw - 190, yy - 4), "3-5 menit", F(15, bold=True), fg=col, bg=mix(col, INK, 0.82), outline=mix(col, INK, 0.45))

    fy = 1110
    rr(d, (70, fy, W - 70, H - 42), 24, fill=INK2, outline=SLATE, width=3)
    d.text((100, fy + 20), "ATURAN BERSAMA RUANG EKSPLORASI", font=F(25, bold=True), fill=LANTERN)
    rules = ["Tanpa combat", "Tanpa HP / gagal", "Tanpa timer", "Tanpa koin / ikan baru", "Keluar kapan saja", "Ramah 1 pemain & room"]
    for i, r in enumerate(rules):
        chip(d, (100 + i * 248, fy + 58), r, F(16, bold=True), fg=INK, bg=[LANTERN, MINT, CYAN, (255, 170, 210), ARCANE, AMBER][i], pad_x=16, pad_y=7)
    d.text((100, fy + 112), "Alur tiap ruang: masuk → baca petunjuk di ruang yang sama → 2-3 interaksi (E) → pintu terbuka → hadiah cerita / pintas → keluar. Salah langkah hanya mereset teka-teki lokal.",
           font=F(16), fill=PALE)
    d.text((100, fy + 138), "Dependensi: Dika (interior authored + portal/pintu keluar), Bima (tuas, urutan katup, rotasi rune), Tinta (teks catatan & papan), Palet (roda parit, katup, shutter, gerbang akar), Nada (SFX).",
           font=F(15), fill=MIST)
    img.save(OUT / "senja-peta-eksplorasi.png", optimize=True)
    return img


# =====================================================================
# 4. PETA KONSEP PELABUHAN KABUT (P2)
# =====================================================================

def make_harbor(snap, plan, res):
    W, H = 2400, 1700
    img = Image.new("RGB", (W, H), INK)
    d = ImageDraw.Draw(img)
    d.rectangle((0, 0, W, 132), fill=(13, 17, 27))
    d.rectangle((0, 130, W, 132), fill=SLATE)
    d.text((60, 28), "PELABUHAN KABUT", font=F(56, bold=True), fill=WHITE)
    d.text((62, 96), "Konsep distrik kelima (opsional, P2): pelabuhan tua di teluk selatan yang mulutnya sudah tertutup lumpur.",
           font=F(21), fill=PALE)
    bt = "PETA 04 · KONSEP P2 · BELUM DIRAKIT"
    bw = text_w(d, bt, F(19, bold=True)) + 28
    badge(d, (W - 60 - bw, 42), bt, F(19, bold=True), fg=INK, bg=ARCANE)

    # kanvas peta konsep 71x41 tile
    S = 20
    mx, my = 60, 170
    tw, th = 71, 41
    mw, mh = tw * S, th * S
    rr(d, (mx - 10, my - 10, mx + mw + 10, my + mh + 10), 18, fill=INK2, outline=SLATE, width=3)

    def rp(x, y):
        return mx + x * S, my + y * S

    # rumput + hutan tepi
    d.rectangle((mx, my, mx + mw, my + mh), fill=(58, 94, 64))
    for yy in range(0, th):
        for xx in range(0, tw):
            if (xx in (0, tw - 1) or yy in (0, th - 1) or (xx <= 2 and yy >= 2) or (xx >= tw - 3 and yy >= 2)) and (xx + yy) % 3 != 0:
                d.rectangle((mx + xx * S, my + yy * S, mx + xx * S + S, my + yy * S + S), fill=(39, 65, 55))
            elif (xx * 3 + yy * 5) % 11 == 0 and (yy < 4 or yy > 36 or xx < 5 or xx > 64):
                d.rectangle((mx + xx * S + 8, my + yy * S + 8, mx + xx * S + 12, my + yy * S + 12), fill=(86, 126, 82))

    # jalan tanah
    def path_tiles(tiles):
        for x, y in tiles:
            if 0 <= x < tw and 0 <= y < th:
                d.rectangle((mx + x * S, my + y * S, mx + x * S + S - 1, my + y * S + S - 1), fill=(145, 113, 78))
    north_path = [(35, 0), (36, 0), (35, 1), (36, 1), (35, 2), (36, 2)]
    path_tiles(north_path)
    north_quay = [(x, y) for x in range(27, 45) for y in (3, 4)]
    south_quay = [(x, y) for x in range(23, 49) for y in (14, 15)]
    west_lane = [(x, y) for y in range(3, 34) for x in (16, 17, 18)]
    east_lane = [(x, y) for y in range(3, 3 + 1) for x in (50, 51)] + [(51, 4), (51, 5)]
    # jalan timur dari mulut basin selatan ke jalan utama
    east_lane += [(x, y) for y in range(14, 21) for x in (52, 53)]
    main_street = [(x, y) for x in range(8, 65) for y in (20, 21)]
    promenade = [(x, y) for x in range(20, 52) for y in (16, 17)]
    south_path = [(x, y) for x in range(22, 58) for y in (30, 31)]
    for group, colr in [(west_lane, (126, 104, 78)), (east_lane, (126, 104, 78)), (promenade, (126, 104, 78)),
                        (main_street, (146, 113, 77)), (south_path, (126, 104, 78))]:
        for x, y in group:
            d.rectangle((mx + x * S, my + y * S, mx + x * S + S - 1, my + y * S + S - 1), fill=colr)
    # sambungan luar
    path_tiles([(36, 0), (35, 1), (36, 2)])
    for y in (20, 21):
        for x in range(65, 71):
            d.rectangle((mx + x * S, my + y * S, mx + x * S + S - 1, my + y * S + S - 1), fill=(146, 113, 77))

    # basin air (center rel 36,9 => global 60,111)
    bcx, bcy = rp(36, 9)
    d.ellipse((bcx - 14 * S, bcy - 4 * S, bcx + 14 * S, bcy + 4 * S), fill=(21, 50, 74), outline=(39, 90, 112), width=4)
    d.ellipse((bcx - 12 * S, bcy - 3 * S, bcx + 12 * S, bcy + 3 * S), outline=(45, 113, 137), width=2)
    # qiuq
    for k in range(5):
        d.arc((bcx - (10 - k) * S, bcy - (2.5 - k * .3) * S, bcx + (10 - k) * S, bcy + (2.5 - k * .3) * S), 200, 340, fill=(143, 212, 196), width=2)
    # dek kayu
    for x, y in north_quay + south_quay:
        d.rectangle((mx + x * S, my + y * S, mx + x * S + S - 1, my + y * S + S - 1), fill=(176, 124, 74), outline=(120, 82, 50), width=1)
    pier = [(x, y) for x in range(34, 38) for y in range(5, 11)]
    for x, y in pier:
        d.rectangle((mx + x * S, my + y * S, mx + x * S + S - 1, my + y * S + S - 1), fill=(190, 138, 82), outline=(120, 82, 50), width=1)
    # kabut tipis (garis putus-putus)
    for k in range(7):
        fx = mx + 160 + k * 180
        fy = my + 70 + (k % 3) * 30
        d.arc((fx, fy, fx + 220, fy + 50), 190, 350, fill=(180, 196, 210), width=2)

    # bangunan: rumah panggung, lumbung, kedai, mercusuar
    def house(rx, ry, w, h, roof=(150, 88, 72), wall=(92, 74, 64), label=None, lcol=MIST):
        x0, y0 = rp(rx, ry)
        d.rectangle((x0 + 6, y0 + 12, x0 + w * S - 6, y0 + h * S - 4), fill=wall, outline=INK, width=2)
        d.polygon([(x0 + 2, y0 + 14), (x0 + w * S // 2, y0 - 4), (x0 + w * S - 2, y0 + 14)], fill=roof, outline=INK)
        d.rectangle((x0 + w * S // 2 - 5, y0 + h * S - 18, x0 + w * S // 2 + 5, y0 + h * S - 4), fill=(46, 34, 28))
        if label:
            d.text((x0 + 6, y0 + h * S + 3), label, font=F(15, bold=True), fill=lcol, stroke_width=3, stroke_fill=INK)

    # mercusuar di barat
    lhx, lhy = rp(7, 7)
    # sinar mercusuar
    d.polygon([(lhx + 40, lhy + 30), (lhx + 380, lhy - 40), (lhx + 380, lhy + 96)], fill=(58, 53, 42))
    d.polygon([(lhx + 40, lhy + 30), (lhx + 310, lhy + 2), (lhx + 310, lhy + 78)], fill=(78, 67, 48))
    d.rectangle((lhx + 4, lhy + 26, lhx + 60, lhy + 100), fill=(200, 194, 188), outline=INK, width=3)
    d.rectangle((lhx + 14, lhy + 42, lhx + 30, lhy + 60), fill=CYAN, outline=INK, width=1)
    d.rectangle((lhx + 14, lhy + 74, lhx + 30, lhy + 92), fill=CYAN, outline=INK, width=1)
    d.rectangle((lhx - 6, lhy + 6, lhx + 70, lhy + 26), fill=(74, 58, 50), outline=INK, width=3)
    d.rectangle((lhx + 16, lhy - 8, lhx + 48, lhy + 8), fill=LANTERN, outline=INK, width=2)
    # lumbung kapal barat
    wx, wy = rp(10, 23)
    d.rectangle((wx, wy + 16, wx + 10 * S, wy + 6 * S), fill=(92, 74, 62), outline=INK, width=3)
    d.polygon([(wx - 8, wy + 16), (wx + 5 * S, wy - 12), (wx + 10 * S + 8, wy + 16)], fill=(110, 86, 68), outline=INK)
    for k in range(1, 5):
        d.line((wx + k * 2 * S, wy + 20, wx + k * 2 * S, wy + 6 * S - 2), fill=(58, 44, 36), width=2)
    d.rectangle((wx + 4 * S, wy + 4 * S, wx + 6 * S, wy + 6 * S), fill=(42, 32, 28), outline=INK)
    # kedai kabut
    kx, ky = rp(38, 21)
    d.rectangle((kx, ky + 14, kx + 6 * S, ky + 4 * S - 2), fill=(100, 80, 66), outline=INK, width=3)
    d.polygon([(kx - 8, ky + 14), (kx + 3 * S, ky - 8), (kx + 6 * S + 8, ky + 14)], fill=(170, 104, 72), outline=INK)
    d.rectangle((kx + 2 * S, ky + 3 * S, kx + 4 * S, ky + 4 * S - 2), fill=AMBER, outline=INK)
    # rumah-rumah panggung
    house(23, 17, 3, 2, roof=(142, 86, 74))
    house(40, 17, 3, 2, roof=(132, 82, 72))
    house(26, 23, 3, 3, roof=(150, 92, 76))
    house(46, 23, 4, 3, roof=(132, 84, 76))
    house(58, 23, 3, 3, roof=(152, 96, 78))
    # tiang pelampung lonceng di air timur
    lbx, lby = rp(58, 9)
    d.ellipse((lbx - 16, lby - 22, lbx + 16, lby + 10), fill=(143, 90, 70), outline=INK, width=3)
    d.line((lbx, lby - 22, lbx, lby - 42), fill=WHITE, width=3)
    d.ellipse((lbx - 12, lby - 48, lbx + 12, lby - 40), fill=LANTERN, outline=INK, width=2)
    # batu karam selatan
    for bx, by in [(26, 34), (28, 35), (30, 34), (24, 35), (32, 35)]:
        px, py = rp(bx, by)
        d.ellipse((px, py, px + 24, py + 16), fill=(96, 102, 112), outline=INK, width=2)

    # label tempat kunci + pintu masuk
    for txt, tx, ty, col in [
        ("↑ ke Rimbun", 37.6, 0.5, LANTERN), ("→ K. Selatan", 63.7, 17.2, LANTERN),
        ("basin & Dermaga Tambat", 45.2, 5.6, (143, 212, 196)),
    ]:
        px, py = rp(tx, ty)
        d.text((px, py), txt, font=F(16, bold=True), fill=col, stroke_width=3, stroke_fill=INK)

    # POI bernomor
    poi_pts = [(36, 0.8, "1"), (9.4, 9.5, "2"), (36, 7.2, "3"), (15, 25.3, "4"), (41.0, 22.6, "5"), (58, 8.1, "6"), (27.5, 34.6, "7")]
    for tx, ty, num in poi_pts:
        px, py = rp(tx, ty)
        num_marker(d, px, py, num, r=18, fill=(16, 19, 31), outline=ARCANE, fg=ARCANE, font_size=17)

    # kompas, skala
    compass(d, mx + mw - 70, my + 74, 36)

    # ===== panel kanan
    PX, PY, PW, PH = 1540, 170, 800, 1040
    rr(d, (PX, PY, PX + PW, PY + PH), 24, fill=INK2, outline=SLATE, width=3)
    d.text((PX + 30, PY + 24), "DISTRIK KELIMA: PELABUHAN KABUT", font=F(28, bold=True), fill=ARCANE)
    d.text((PX + 30, PY + 64), "Genre maritime · register harbor · id kabut · P2", font=F(18), fill=PALE)
    y = PY + 102
    y = para(d, (PX + 32, y), "Pelabuhan tua di teluk selatan yang mulut teluknya sudah tertutup lumpur. Dulu ramai sebelum Dermaga Neon berdiri; sekarang hidup pelan di kabut. Mercusuar Suar Senja tetap menyala tiap senja, dan lonceng pelampungnya berbunyi saat hujan.",
             F(17), PALE, PW - 64, leading=5)
    y += 16
    d.text((PX + 30, y), "DATA UNTUK DIRAKIT", font=F(21, bold=True), fill=WHITE)
    y += 36
    spec = [
        ("Batas", "x 24..94, y 102..142 (71×41 tile)"),
        ("Anchor", "(60,122) · 0 bangunan lama di zona"),
        ("Jarak", "8 tile selatan Rimbun · 46 tile barat K. Selatan"),
        ("Warna", "tint [0.86,0.90,0.96] · fog [0.42,0.48,0.52] · strength 0.60 · nightFloor 0.22"),
        ("Tile", "pakai Water, Shallow, Dock, Dirt, Cobble yang ada; tanpa Tile enum baru"),
        ("Prop baru", "lighthouse, harborhouse, warehouse, fogbuoy, dory (Palet)"),
    ]
    for k, v in spec:
        d.text((PX + 34, y), k, font=F(16, bold=True), fill=ARCANE)
        lines = wrap(d, v, F(16), PW - 210)
        for ln in lines:
            d.text((PX + 168, y), ln, font=F(16), fill=PALE)
            y += 22
        y += 5
    y += 8
    d.text((PX + 30, y), "TUJUH POI KONSEP", font=F(21, bold=True), fill=WHITE)
    y += 36
    pois = [
        ("1", "Gerbang Kabut (60,103)", "ambang utara; kabut menebal saat masuk"),
        ("2", "Mercusuar Suar Senja (33,112)", "sinar hangat berputar saat senja"),
        ("3", "Dermaga Tambat (60,110)", "perairan distrik; dek + pier di basin"),
        ("4", "Lumbung Kapal (38,127)", "gudang barat; potensi ruang eksplorasi P2"),
        ("5", "Kedai Kabut (64,124)", "tempat warga pelabuhan berkumpul"),
        ("6", "Lonceng Kabut (82,111)", "pelampung lonceng di mulut timur basin"),
        ("7", "Batu Karam (50,136)", "vista batu di ujung selatan, tanpa mekanik"),
    ]
    for num, name, sub in pois:
        num_marker(d, PX + 46, y + 12, num, r=13, fill=INK2, outline=ARCANE, fg=ARCANE, font_size=13)
        d.text((PX + 68, y), name, font=F(17, bold=True), fill=PALE)
        d.text((PX + 68, y + 21), sub, font=F(15), fill=MIST)
        y += 46
    y += 2
    d.text((PX + 30, y), "DELAPAN SLOT IKAN KERJA (ANGKA & NAMA FINAL: GAGAS/TINTA)", font=F(17, bold=True), fill=WHITE)
    y += 32
    fish = [("Teri Kabut", "dangkal"), ("Sepat Layar", "siang"), ("Bandeng Kabut", "senja"), ("Udang Suar", "malam"),
            ("Belut Jangkar", "dasar"), ("Kerapu Karam", "batu"), ("Kakap Tambat", "dalam"), ("Ikan Suar", "langka")]
    for i, (nm, role) in enumerate(fish):
        col, row = i % 4, i // 4
        fx = PX + 32 + col * 188
        fy = y + row * 42
        rr(d, (fx, fy, fx + 176, fy + 34), 8, fill=(16, 23, 39), outline=(82, 73, 116), width=1)
        d.text((fx + 10, fy + 3), nm, font=F(14, bold=True), fill=PALE)
        d.text((fx + 10, fy + 18), role, font=F(12), fill=ARCANE)
    y += 92
    d.text((PX + 30, y), "SYARAT SEBELUM DIRAKIT", font=F(21, bold=True), fill=WHITE)
    y += 34
    for txt in [
        "P0/P1 lulus uji, lalu Pixel dan Gagas setuju.",
        "8 ikan bonus terpisah dari 80 ikan inti; Legenda Lembah tidak berubah.",
        "Issue #11: renderer, roll ikan, dan dialog tidak disentuh. Jika terpaksa, catat kebocorannya.",
    ]:
        d.ellipse((PX + 36, y + 6, PX + 46, y + 16), fill=ARCANE)
        y = para(d, (PX + 58, y), txt, F(16), PALE, PW - 96, leading=4) + 5

    # ===== strip bawah
    BY = 1250
    rr(d, (60, BY, W - 60, H - 42), 24, fill=INK2, outline=SLATE, width=3)
    d.text((88, BY + 22), "CARA KERJA: TAMBAH DATA, BUKAN TAMBAH CABANG RENDERER", font=F(27, bold=True), fill=LANTERN)
    cols = [
        ("1 · PETA & JALUR", [
            "Basin air di (60,111), rx 14, ry 4: Water + Shallow.",
            "Dek utara x=52..68,y=105..106; pier x=58..61,y=107..111.",
            "Dek selatan x=48..72,y=116..117; jalan utama y=122.",
            "Jalur utara dari Rimbun (84,95) ke gerbang (60,103).",
            "Jalur timur dari Kampung Selatan ke gerbang timur (86,122).",
        ]),
        ("2 · ART BARU (PALET)", [
            "harbor.ts: lighthouse, harborhouse, warehouse, fogbuoy, dory.",
            "Hanya 78 warna yang ada: Wood, Stone, Water, Mist, Lantern.",
            "Kabut Mist transparan, maks 0,35, hanya di luar jalan.",
            "Daftarkan di atlas/VARIANTS + Prop union; tanpa ubah renderer.",
        ]),
        ("3 · SUARA & TEKS (NADA, TINTA)", [
            "Nada: foghorn rendah, tali berderit, lonceng pelampung saat hujan, tema pelabuhan.",
            "Tinta: pool register harbor, 7 nama POI, 4 catatan baru.",
            "Gaya: kalimat pendek, berat, percaya ombak, tidak percaya jadwal.",
        ]),
        ("4 · URUTAN & UJI", [
            "1. Tunggu P0/P1 lulus dan keputusan Pixel/Gagas.",
            "2. Data distrik + register + tabel ikan (angka Gagas).",
            "3. Generator art + buildHarbor() di map.ts, tanpa sentuh renderer/roll.",
            "4. Uji: pemain bisa masuk dari Rimbun & Selatan; 8 ikan baru muncul; dialog memakai register harbor; tidak ada perubahan pada rute lama.",
        ]),
    ]
    colw = 550
    for i, (title, lines) in enumerate(cols):
        x = 88 + i * 566
        y = BY + 72
        d.text((x, y), title, font=F(19, bold=True), fill=ARCANE)
        y += 32
        for ln in lines:
            d.ellipse((x + 2, y + 7, x + 10, y + 15), fill=ARCANE)
            y = para(d, (x + 20, y), ln, F(15), PALE, colw - 28, leading=4) + 6
    d.text((W - 780, H - 66), "Peta konsep, bukan tilemap final. 08-distrik-kelima-pelabuhan-kabut.md. P2, bukan syarat selesai 1.0.",
           font=F(14), fill=MIST)
    img.save(OUT / "senja-peta-pelabuhan-kabut.png", optimize=True)
    return img


# =====================================================================
# 5. MOCKUP PETA PANEL 320x180 (untuk Rupa/Dika)
# =====================================================================

def make_panel(snap, plan, res):
    W, H = 1280, 720
    img = Image.new("RGB", (W, H), (12, 16, 26))
    d = ImageDraw.Draw(img)
    # latar seperti layar game: pendar danau + rumput gelap
    d.rectangle((0, 0, W, 250), fill=(18, 38, 58))
    d.rectangle((0, 250, W, H), fill=(30, 52, 42))
    for i in range(0, W, 32):
        d.line((i, 250, i + 80, H), fill=(35, 60, 48), width=2)
    # bayangan panel
    rr(d, (68 + 10, 40 + 12, 1144 + 10, 680 + 12), 28, fill=(6, 8, 14))
    # panel: setara 286x160 di internal 320x180, diskalakan 4x
    px, py, pw, ph = 68, 40, 1076, 640
    rr(d, (px, py, px + pw, py + ph), 24, fill=(16, 21, 34), outline=(181, 138, 82), width=5)
    d.text((px + 26, py + 18), "PETA SENJA", font=F(30, bold=True), fill=LANTERN)
    d.text((px + 260, py + 26), "bukan GPS, cuma biar ga nyasar", font=F(17), fill=MIST)
    # area peta: 280x150 piksel diperbesar 3.6x = 1008x540
    mx, my, mw, mh = px + 34, py + 84, 1008, 540
    sx, sy = mw / 280, mh / 150
    mini = Image.new("RGB", (280, 150), INK)
    md = ImageDraw.Draw(mini)
    for yy, row in enumerate(snap["tiles"]):
        for xx, ch in enumerate(row):
            col = TILE_COL.get(ch, (0, 0, 0))
            md.point((xx, yy), fill=col)
    mini = mini.resize((mw, mh), Image.Resampling.NEAREST)
    # gelapkan sedikit agar teks terbaca
    ov = Image.new("RGB", (mw, mh), (10, 14, 24))
    mini = Image.blend(mini, ov, 0.18)
    img.paste(mini, (mx, my))
    d.rectangle((mx - 3, my - 3, mx + mw + 3, my + mh + 3), outline=(74, 90, 123), width=3)

    def pp(tx, ty):
        return mx + tx * sx, my + ty * sy

    # bingkai distrik + outpost
    for dz, col in zip(snap["districts"], [(185, 198, 230), CYAN, ARCANE]):
        x0, y0 = pp(dz["tx0"], dz["ty0"])
        x1, y1 = pp(dz["tx1"] + 1, dz["ty1"] + 1)
        d.rectangle((x0, y0, x1, y1), outline=col, width=2)
    for o, col in ((snap["outposts"]["east"], AMBER), (snap["outposts"]["south"], AMBER)):
        x0, y0 = pp(o["cx"] - o["reach"], o["cy"])
        x1, y1 = pp(o["cx"] + o["reach"], o["cy"] + o["reach"] + 10)
        d.rectangle((x0, y0, x1, y1), outline=col, width=2)

    # label kecil latar
    def small_label(tx, ty, text, col=WHITE, anchor="lt", font=None, box=True, lx=None, ly=None, leader=True):
        x, y = pp(tx, ty)
        f = font or F(15, bold=True)
        tw = text_w(d, text, f)
        bx = x if anchor == "lt" else x - tw
        by = y
        if lx is not None:
            bx, by = pp(lx, ly)
        tw = text_w(d, text, f)
        if box:
            d.rectangle((bx - 4, by - 2, bx + tw + 4, by + f.size + 3), fill=(12, 17, 28))
            d.rectangle((bx - 4, by - 2, bx + tw + 4, by + f.size + 3), outline=(46, 56, 82), width=1)
        if leader and (abs(bx - (x - 4)) > 12 or abs(by - y) > 12):
            d.line((x, y, bx + (tw / 2 if lx is None else 0), by + f.size / 2), fill=(123, 139, 171), width=1)
        d.text((bx, by), text, font=f, fill=col)
        return bx, by, tw, f.size

    # perairan berpip
    pips = [
        ("1", 75, 5, 54, 8.6, "1 Dermaga", "left"),
        ("7", 75, 1.3, 81, 0.7, "7 Lubuk", "left"),
        ("2", 52, 5, 33, 2.6, "2 Tanjung", "left"),
        ("4", 130, 10, 134, 5.4, "4 Muara", "left"),
        ("3", 117, 19, 121, 20.5, "3 Teluk", "left"),
        ("6", 48, 54, 53, 54.0, "6 Rawa", "left"),
        ("10", 84, 82, 91, 81.0, "10 Rimbun", "left"),
        ("5", 233, 106, 239, 101.5, "5 Sungai", "left"),
        ("8", 18, 34, 6, 24.0, "8 Benteng", "left"),
        ("9", 158, 29, 150, 15.0, "9 Neon", "left"),
    ]
    for num, tx, ty, lx, ly, label, _a in pips:
        x, y = pp(tx, ty)
        d.ellipse((x - 11, y - 11, x + 11, y + 11), fill=(13, 18, 29), outline=LANTERN, width=2)
        fnum = F(11, bold=True)
        d.text((x - text_w(d, num, fnum) / 2, y - 7), num, font=fnum, fill=LANTERN)
        bx, by = pp(lx, ly)
        tw = text_w(d, label, F(14, bold=True))
        d.line((x, y, bx if bx > x else bx + tw, by + 8), fill=MIST, width=1)
        d.rectangle((bx - 3, by - 1, bx + tw + 3, by + 17), fill=(13, 18, 29))
        d.text((bx, by), label, font=F(14, bold=True), fill=WHITE)
    # penanda non-air
    marks = [("Desa", 95, 25, 92, 27, AMBER), ("Kebun", 96, 41, 90, 41, MINT), ("Pos Timur", 233, 45, 228, 49, AMBER),
             ("K. Selatan", 160, 125, 152, 124, AMBER), ("Jembatan", 199, 67, 195, 72, PALE)]
    for label, lx, ly, tx, ty, col in marks:
        x, y = pp(tx, ty)
        d.ellipse((x - 5, y - 5, x + 5, y + 5), fill=INK, outline=col, width=2)
        bx, by = pp(lx, ly)
        tw = text_w(d, label, F(13, bold=True))
        d.line((x, y, bx if bx > x else bx + tw, by + 7), fill=MIST, width=1)
        d.rectangle((bx - 3, by - 1, bx + tw + 3, by + 16), fill=(13, 18, 29))
        d.text((bx, by), label, font=F(13, bold=True), fill=col)
    # pemain
    pxp, pyp = pp(75, 6)
    d.ellipse((pxp - 14, pyp - 14, pxp + 14, pyp + 14), outline=LANTERN, width=2)
    d.ellipse((pxp - 7, pyp - 7, pxp + 7, pyp + 7), fill=LANTERN, outline=INK, width=2)
    d.ellipse((pxp - 2, pyp - 2, pxp + 2, pyp + 2), fill=WHITE)
    # legenda kanan atas (area laut kosong, tidak menutup Tanjung)
    d.rectangle((mx + mw - 150, my + 6, mx + mw - 6, my + 30), fill=(13, 18, 29))
    d.rectangle((mx + mw - 150, my + 6, mx + mw - 6, my + 30), outline=(46, 56, 82), width=1)
    d.text((mx + mw - 142, my + 10), "utara / danau", font=F(14), fill=(143, 212, 196))
    # footer dalam peta
    d.rectangle((mx, my + mh - 30, mx + mw, my + mh), fill=(13, 18, 29))
    d.text((mx + 10, my + mh - 24), "angka 1-10 = perairan  ·  titik kuning = kamu  ·  K tutup  ·  utara selalu danau",
           font=F(14), fill=PALE)
    # di luar panel: catatan desain
    d.text((px, py + ph + 10), "Mockup peta K untuk Rupa/Dika: 10 perairan, 6 penanda utama, 2 kampung. Ruang kosong di peta adalah area jelajah, bukan bug.",
           font=F(14), fill=MIST)
    img.save(OUT / "senja-mockup-peta-panel.png", optimize=True)
    return img


if __name__ == "__main__":
    snap, plan, res = load()
    make_atlas(snap, plan, res)
    make_overlay(snap, plan, res)
    make_exploration(snap, plan, res)
    make_harbor(snap, plan, res)
    make_panel(snap, plan, res)
    print("5 peta selesai")
