#!/usr/bin/env python3
"""Model desain Kasir 24: Kota & Pinggiran (Gagas, Studio Pixel).

Bukan kode produksi. Skrip ini menghitung ulang tabel angka di paket desain:
- upah shift cerita dan shift harian pada beberapa profil pemain,
- rasio waktu layanan vs kesabaran pelanggan (termasuk jam sibuk),
- kurva dan skor Mode Lembur,
- kecepatan relasi warga dan ambang akhir cerita.

Pakai:
    python3 model_kasir_kota.py            # ringkasan + tulis tabel/*.csv, *.json
    python3 model_kasir_kota.py --cetak    # ringkasan saja
"""
from __future__ import annotations

import csv
import json
import math
import random
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
DESAIN = HERE.parent
TABEL = DESAIN / "tabel"

# ---------------------------------------------------------------------------
# 1. Parameter upah, bintang, tips
# ---------------------------------------------------------------------------
UPAH_DASAR = 15_000
UPAH_PER_TUNTAS = 3_000
BONUS_BINTANG = {3: 20_000, 2: 8_000, 1: 0}
TIP_DASAR = 400
TIP_PER_RENOVASI = 100
FLOW_MAKS = 5
FLOW_TIER = [(0, 1.0), (2, 1.25), (4, 1.5), (5, 2.0)]  # (flow minimum, pengali)
RUSH_MULT_SABAR = 0.85
RUSH_MULT_TIPS = 1.5
PATIENCE_CELEMEK = 1.20

RENOVASI = [
    {"level": 1, "nama": "Lampu & Cat", "harga": 250_000, "efek": "tip dasar +Rp100"},
    {"level": 2, "nama": "Rak & Etalase", "harga": 400_000, "efek": "tip dasar +Rp100, etalase menu +2"},
    {"level": 3, "nama": "Neon Berkah 24", "harga": 600_000, "efek": "tip dasar +Rp100, +1 pelanggan shift harian"},
]
RENOVASI3_TAMBAH_PELANGGAN = 1
UPGRADE = [
    {"id": "celemek", "nama": "Celemek Kasir", "harga": 120_000, "efek": "kesabaran x1,20"},
    {"id": "sepeda", "nama": "Sepeda Ontel", "harga": 180_000, "efek": "kecepatan jalan x1,60"},
    {"id": "radio", "nama": "Radio Toko", "harga": 200_000, "efek": "salah: flow jadi separuh, bukan nol"},
]

# ---------------------------------------------------------------------------
# 2. Shift cerita (12 shift dalam 21 hari)
# ---------------------------------------------------------------------------
# fitur: l1,l2 = rentang lini; u1,u2 = rentang unit per lini; qris = peluang QRIS;
#         promo = jumlah barang promo; rush = panjang jendela jam sibuk (0 = tanpa);
#         retur = jumlah pelanggan dengan 1 lini retur; gajian = semua tunai pecahan besar.
STORY_SHIFTS = [
    {"no": 1, "hari": 1, "judul": "Pelanggan Pertama", "n": 6, "sabar": 50, "l1": 1, "l2": 2, "u1": 1, "u2": 2, "qris": 0.00, "promo": 0, "rush": 0, "retur": 0, "mod": None, "ajar": "pindai + tunai + kembalian"},
    {"no": 2, "hari": 2, "judul": "Promo Pertama", "n": 6, "sabar": 46, "l1": 1, "l2": 3, "u1": 1, "u2": 2, "qris": 0.00, "promo": 1, "rush": 0, "retur": 0, "mod": None, "ajar": "promo 1 barang"},
    {"no": 3, "hari": 4, "judul": "Uang di Layar", "n": 7, "sabar": 46, "l1": 2, "l2": 3, "u1": 1, "u2": 2, "qris": 0.35, "promo": 1, "rush": 0, "retur": 0, "mod": None, "ajar": "QRIS"},
    {"no": 4, "hari": 6, "judul": "Keranjang Penuh", "n": 8, "sabar": 44, "l1": 2, "l2": 4, "u1": 1, "u2": 3, "qris": 0.30, "promo": 1, "rush": 0, "retur": 0, "mod": None, "ajar": "3-5 lini, uang pas"},
    {"no": 5, "hari": 8, "judul": "Jam Sibuk", "n": 9, "sabar": 42, "l1": 2, "l2": 4, "u1": 1, "u2": 3, "qris": 0.30, "promo": 1, "rush": 3, "retur": 0, "mod": None, "ajar": "jam sibuk pertama"},
    {"no": 6, "hari": 10, "judul": "Dua Promo", "n": 9, "sabar": 41, "l1": 2, "l2": 4, "u1": 1, "u2": 3, "qris": 0.35, "promo": 2, "rush": 3, "retur": 0, "mod": None, "ajar": "2 promo sekaligus"},
    {"no": 7, "hari": 12, "judul": "Tukar Barang", "n": 10, "sabar": 40, "l1": 2, "l2": 4, "u1": 1, "u2": 3, "qris": 0.30, "promo": 2, "rush": 0, "retur": 1, "mod": None, "ajar": "retur (lini minus)"},
    {"no": 8, "hari": 14, "judul": "Hujan Sore", "n": 10, "sabar": 39, "l1": 2, "l2": 4, "u1": 1, "u2": 3, "qris": 0.45, "promo": 2, "rush": 3, "retur": 0, "mod": "hujan", "ajar": "hujan + QRIS"},
    {"no": 9, "hari": 16, "judul": "Pasar Ramai", "n": 11, "sabar": 38, "l1": 2, "l2": 4, "u1": 1, "u2": 3, "qris": 0.35, "promo": 2, "rush": 3, "retur": 1, "mod": None, "ajar": "pesanan panjang + retur"},
    {"no": 10, "hari": 18, "judul": "Hari Gajian", "n": 12, "sabar": 37, "l1": 2, "l2": 4, "u1": 1, "u2": 3, "qris": 0.00, "promo": 2, "rush": 3, "retur": 0, "mod": "gajian", "ajar": "semua tunai, pecahan besar"},
    {"no": 11, "hari": 20, "judul": "Semua Datang", "n": 12, "sabar": 37, "l1": 2, "l2": 4, "u1": 1, "u2": 3, "qris": 0.40, "promo": 2, "rush": 3, "retur": 1, "mod": None, "ajar": "gabungan"},
    {"no": 12, "hari": 21, "judul": "Malam Puncak", "n": 14, "sabar": 37, "l1": 2, "l2": 4, "u1": 1, "u2": 3, "qris": 0.40, "promo": 2, "rush": 4, "retur": 1, "mod": "puncak", "ajar": "semua fitur, satu jam sibuk panjang"},
]

HARI_BEBAS = [3, 5, 7, 9, 11, 13, 15, 17, 19]  # 9 hari tanpa shift cerita -> shift harian

# Modifier shift harian, berputar menurut urutan hari bebas.
DAILY_MODS = {
    "hujan": {"nama": "Hujan", "n": 6, "sabar": 0.95, "qris": 0.35, "promo": 1, "lines": (2, 4), "units": (1, 3),
              "efek": "pesanan minuman hangat lebih sering; sabar -5%; QRIS 35%"},
    "pasar": {"nama": "Hari Pasar", "n": 7, "sabar": 1.10, "qris": 0.25, "promo": 1, "lines": (2, 5), "units": (1, 3),
              "efek": "pelanggan pinggiran lebih banyak; sabar +10%; 7 pelanggan; 2-5 lini"},
    "promo2": {"nama": "Promo Ganda", "n": 7, "sabar": 1.0, "qris": 0.35, "promo": 2, "lines": (2, 4), "units": (1, 3),
               "efek": "2 barang promo; 7 pelanggan"},
    "gajian": {"nama": "Hari Gajian", "n": 6, "sabar": 1.05, "qris": 0.10, "promo": 1, "lines": (2, 4), "units": (1, 3),
               "efek": "90% tunai pecahan besar (50rb/100rb); sabar +5%"},
    "akhir_pekan": {"nama": "Akhir Pekan", "n": 7, "sabar": 0.95, "qris": 0.65, "promo": 2, "lines": (2, 4), "units": (1, 3),
                    "efek": "65% QRIS; 2 barang promo; 7 pelanggan; sabar -5%"},
}
DAILY_ROTATION = ["hujan", "pasar", "promo2", "gajian", "akhir_pekan", "hujan", "pasar", "promo2", "gajian"]
DAILY_BASE_SABAR = 40  # detik sebelum modifier dan celemek
DAILY_DEFAULT_N = 6    # sebelum modifier; renovasi 3 menambah +1 (kecuali sudah 7)

# ---------------------------------------------------------------------------
# 3. Waktu layanan (asumsi model, bukan hasil ukur)
# ---------------------------------------------------------------------------
WAKTU_BACA = 1.0
WAKTU_PER_UNIT = 1.2
WAKTU_TUNAI = 6.0
WAKTU_QRIS = 1.8
WAKTU_TRANSISI = 1.4
WAKTU_RETUR = 2.0
WAKTU_LINI_EKSTRA = 0.3
WAKTU_UMPAN_BALIK = 0.8  # umpan balik setelah transaksi selesai
PEMAIN_STANDAR = 1.0
PEMAIN_SANTAI = 1.45
TARGET_RASIO_STANDAR = 1.70   # p10: 10% pelanggan tersempit
TARGET_RASIO_SANTAI = 1.15    # p10 untuk pemain 1,45x lebih lambat

# ---------------------------------------------------------------------------
# 4. Bahan, resep, ikan, kegiatan sampingan, relasi, akhir
# ---------------------------------------------------------------------------
ITEMS = {
    "kopi": {"nama": "Kopi Tubruk", "rp": 3500}, "roti": {"nama": "Roti Cokelat", "rp": 4000},
    "mie": {"nama": "Mie Instan", "rp": 3500}, "susu": {"nama": "Susu UHT", "rp": 6500},
    "air": {"nama": "Air Mineral", "rp": 4000}, "biskuit": {"nama": "Biskuit Cokelat", "rp": 8000},
    "keripik": {"nama": "Keripik Singkong", "rp": 7500}, "kaleng": {"nama": "Kopi Kaleng", "rp": 9000},
    "teh": {"nama": "Teh Melati", "rp": 5000}, "permen": {"nama": "Permen Mint", "rp": 2000},
    "baterai": {"nama": "Baterai AA", "rp": 12000}, "tisu": {"nama": "Tisu Wajah", "rp": 6000},
    "cokelat": {"nama": "Cokelat Batang", "rp": 10000},
}
PROMO_POOL = [
    {"item": "teh", "harga": 4000}, {"item": "keripik", "harga": 6000}, {"item": "cokelat", "harga": 8000},
    {"item": "kaleng", "harga": 7000}, {"item": "roti", "harga": 3000}, {"item": "biskuit", "harga": 6500},
]
RESEP = [
    {"id": "kopi_panas", "nama": "Kopi Tubruk Panas", "bahan": "kopi", "harga_bahan": 2800, "jual": 7000, "bonus_dapur": 4000, "buka": "awal"},
    {"id": "roti_bakar", "nama": "Roti Bakar Cokelat", "bahan": "roti", "harga_bahan": 3200, "jual": 9000, "bonus_dapur": 4000, "buka": "setelah Shift 1"},
    {"id": "es_teh", "nama": "Es Teh Jumbo", "bahan": "teh", "harga_bahan": 4000, "jual": 8000, "bonus_dapur": 4000, "buka": "thread Bu Ratna"},
]
ETALASE_BASE = 4
ETALASE_PER_RENOV2 = 2
SPESIAL_PER_PELANGGAN = 4  # 1 porsi menu spesial per 4 pelanggan per shift
MINI_GAME_ZONA = [(0.45, 0.0), (0.28, 0.0)]  # lebar zona tahap 1 dan 2 (0 = acak)
MINI_GAME_SAPUAN = 1.2  # detik per sapuan
PORSI_SEMPURNA = 2
PORSI_NORMAL = 1

IKAN = [
    {"id": "teri", "nama": "Teri Sungai", "peluang": 0.40, "harga": 1500},
    {"id": "mas", "nama": "Mas Sungai", "peluang": 0.30, "harga": 2500},
    {"id": "lele", "nama": "Lele Kampung", "peluang": 0.18, "harga": 4000},
    {"id": "gurame", "nama": "Gurame", "peluang": 0.09, "harga": 6000},
    {"id": "gabus", "nama": "Gabus", "peluang": 0.03, "harga": 12000},
]
IKAN_JUMBO_PELUANG = 0.08
IKAN_JUMBO_HARGA = 1.5
IKAN_SIKLUS_DETIK = 14.0  # lempar + tunggu + tarik + selesai (asumsi)
IKAN_SABAR_HOOK = 0.9
IKAN_REEL_DETIK = 2.5      # total progres 100% butuh ~2,5 dtk tenang
IKAN_REEL_SURGE_DETIK = 1.0  # tiap ~1 dtk ikan menarik, zona merah ~0,45 dtk
IKAN_REEL_ZONA_MERAH = 0.45
IKAN_REEL_LAJU_NAIK = 20.0   # % per detik saat menahan di zona hijau
IKAN_REEL_LAJU_TURUN = 25.0  # % per detik saat menahan di zona merah
IKAN_REEL_LAJU_DIAM = 5.0    # % per detik saat tidak menahan

KEGIATAN = {
    "antar_pesanan": {"maks_per_hari": 2, "upah": 6000, "bonus_cepat": 3000, "batas_cepat_detik": 90, "hati_poin": 1, "durasi_detik": 75, "jarak_maks_detik": 35},
    "papan_warga": {"maks_per_hari": 2, "upah_min": 5000, "upah_maks": 8000, "hati_poin": 1, "durasi_detik": 60},
    "dapur": {"maks_porsi": 4, "durasi_detik": 8, "bonus_dapur": 4000},
    "mancing": {"durasi_detik": IKAN_SIKLUS_DETIK},
    "kartu_pos": {"jumlah": 12, "hadiah": 5000},
    "lembur_milestone": [{"gelombang": 5, "hadiah": 25000}, {"gelombang": 10, "hadiah": 50000}, {"gelombang": 15, "hadiah": 100000}],
}

RELASI = {
    "warga_inti": 12, "warga_kota": 6, "warga_pinggiran": 6,
    "poin_per_hati": 5, "hati_maks": 5, "maks_poin": 25,
    "ngobrol_harian": 1, "hadiah_favorit": 3, "hadiah_suka": 2, "hadiah_biasa": 1,
    "batas_hadiah_per_hari": 1, "poin_tugas_thread": 2,
    "gerbang_babak": {1: 1, 2: 5, 3: 10, 4: 15},  # babak: hari minimum
    "harga_hadiah_rata": 6500,
}
BINTANG_CERITA = 12 * 3  # 36
HATI_TOTAL_MAKS = 12 * 5  # 60
WARGA_TUNTAS_MAKS = 12

AKHIR = [
    {"id": "jembatan", "nama": "Jembatan Dua Dunia", "syarat": "bintang >= 30 DAN hati >= 36 DAN warga tuntas >= 8"},
    {"id": "rumah", "nama": "Toko yang Menjadi Rumah", "syarat": "bintang >= 22 DAN (hati >= 20 ATAU warga tuntas >= 4)"},
    {"id": "lampu", "nama": "Lampu yang Tetap Menyala", "syarat": "selain di atas"},
]

# ---------------------------------------------------------------------------
# 5. Fungsi model
# ---------------------------------------------------------------------------
def flow_mult(flow: int) -> float:
    m = 1.0
    for minimum, mult in FLOW_TIER:
        if flow >= minimum:
            m = mult
    return m


def tips_ideal(n: int, rush_idx: set[int], tip_dasar: int = TIP_DASAR, rush_mult: float = 1.0) -> int:
    """Tips kalau semua transaksi tanpa salah (flow naik 1 tiap pelanggan, maks 5)."""
    total = 0.0
    for i in range(n):
        flow_before = min(i, FLOW_MAKS)
        mult = flow_mult(flow_before) * (RUSH_MULT_TIPS if i in rush_idx else 1.0) * rush_mult
        total += tip_dasar * mult
    return int(round(total))


def wage_ideal(n: int, stars: int, rush_idx: set[int], renov: int = 0, rush_mult: float = 1.0, tips_override: int | None = None) -> int:
    tips = tips_ideal(n, rush_idx, TIP_DASAR + TIP_PER_RENOVASI * renov, rush_mult) if tips_override is None else tips_override
    return UPAH_DASAR + UPAH_PER_TUNTAS * n + BONUS_BINTANG[stars] + tips


def rush_window(n: int, rush: int) -> set[int]:
    """Indeks 0-based pelanggan yang masuk jam sibuk; mulai dari tengah shift."""
    if rush <= 0:
        return set()
    start = n // 2
    return set(range(start, min(n, start + rush)))


def gen_customers(shift: dict, seed: int) -> list[dict]:
    rng = random.Random(seed)
    n = shift["n"]
    rush = rush_window(n, shift.get("rush", 0))
    retur_idx = set()
    if shift.get("retur", 0):
        # retur diletakkan di pelanggan ke-60% supaya tidak di awal
        retur_idx.add(min(n - 1, max(2, round(n * 0.6))))
    out = []
    for i in range(n):
        lines = rng.randint(shift["l1"], shift["l2"])
        units = 0
        for _ in range(lines):
            units += rng.randint(shift["u1"], shift["u2"])
        is_retur = i in retur_idx
        if is_retur:
            units += 1  # satu unit retur (minus)
        pay = "qris" if rng.random() < shift["qris"] else "tunai"
        if shift.get("mod") == "gajian" or shift.get("mod") == "puncak" and i < n - 2:
            pay = "tunai" if i % 3 != 2 else pay
        t = (WAKTU_BACA + WAKTU_PER_UNIT * units
             + (WAKTU_TUNAI if pay == "tunai" else WAKTU_QRIS)
             + WAKTU_TRANSISI + (WAKTU_RETUR if is_retur else 0)
             + WAKTU_LINI_EKSTRA * max(0, lines - 2))
        sabar = shift["sabar"] * (RUSH_MULT_SABAR if i in rush else 1.0)
        out.append({"i": i, "lines": lines, "units": units, "pay": pay, "retur": is_retur,
                    "rush": i in rush, "t": t, "sabar": sabar})
    return out


def shift_duration(customers: list[dict], speed: float = 1.0) -> float:
    return sum(c["t"] * speed + WAKTU_UMPAN_BALIK for c in customers)


def ratio_stats(shift: dict, trials: int = 300) -> dict:
    """Sebaran rasio sabar/waktu layanan lewat 300 undian pesanan ber-seed tetap.

    p10 = rasio pelanggan ke-10% tersempit (bukan kasus terburuk sekali undi).
    Target: p10 standar >= 1,70 dan p10 santai >= 1,15.
    """
    ratios_std: list[float] = []
    ratios_santai: list[float] = []
    dur_std: list[float] = []
    units_all: list[float] = []
    for k in range(trials):
        cs = gen_customers(shift, 9000 + k * 31 + shift["no"])
        for c in cs:
            r = c["sabar"] / c["t"]
            ratios_std.append(r)
            ratios_santai.append(r / PEMAIN_SANTAI)
        dur_std.append(shift_duration(cs, PEMAIN_STANDAR))
        units_all.append(sum(c["units"] for c in cs) / len(cs))
    ratios_std.sort()
    ratios_santai.sort()
    dur_std.sort()
    units_all.sort()
    i10 = int(0.10 * (len(ratios_std) - 1))
    return {
        "p10_std": ratios_std[i10],
        "p10_std_min": ratios_std[0],
        "p10_santai": ratios_santai[i10],
        "p10_santai_min": ratios_santai[0],
        "dur_std": dur_std[len(dur_std) // 2],
        "dur_std_max": dur_std[-1],
        "avg_units": units_all[len(units_all) // 2],
    }


def evaluate_shift(shift: dict, seed: int) -> dict:
    cs = gen_customers(shift, seed)
    rush = rush_window(shift["n"], shift.get("rush", 0))
    st = ratio_stats(shift)
    dur_std = st["dur_std"]
    w3 = wage_ideal(shift["n"], 3, rush)
    # 2 bintang: 1 pelanggan kabur (transaksi pertama hilang sehingga flow sempat nol),
    # sisanya tuntas tanpa salah; tuntas = n-1 >= ceil(0,75 n).
    w2 = UPAH_DASAR + UPAH_PER_TUNTAS * (shift["n"] - 1) + BONUS_BINTANG[2] + tips_ideal(shift["n"] - 1, rush, TIP_DASAR)
    # Kasus bawah: 0 tuntas (semua kabur) -> hanya upah dasar.
    w1_min = UPAH_DASAR
    return {
        "no": shift["no"], "hari": shift["hari"], "judul": shift["judul"], "n": shift["n"], "sabar": shift["sabar"],
        "rush": shift.get("rush", 0), "promo": shift.get("promo", 0), "qris": shift.get("qris", 0.0),
        "avg_units": round(st["avg_units"], 1),
        "avg_t": round(sum(c["t"] for c in cs) / len(cs), 1),
        "min_ratio_std": round(st["p10_std"], 2), "min_ratio_santai": round(st["p10_santai"], 2),
        "dur_std_s": round(dur_std, 1), "dur_santai_s": round(dur_std * PEMAIN_SANTAI, 1),
        "wage_3": w3, "wage_2": w2, "wage_1_min": w1_min,
        "tips_3": tips_ideal(shift["n"], rush),
        "customers": cs,
    }


def daily_shifts() -> list[dict]:
    out = []
    for idx, day in enumerate(HARI_BEBAS):
        key = DAILY_ROTATION[idx]
        mod = DAILY_MODS[key]
        n = mod["n"]
        sabar = round(DAILY_BASE_SABAR * mod["sabar"], 1)
        shift = {"no": 100 + idx, "hari": day, "judul": f"Shift Harian: {mod['nama']}", "n": n, "sabar": sabar,
                 "l1": mod["lines"][0], "l2": mod["lines"][1], "u1": mod["units"][0], "u2": mod["units"][1],
                 "qris": mod["qris"], "promo": mod["promo"], "rush": 0, "retur": 0, "mod": key}
        out.append(shift)
    return out


def evaluate_daily(shift: dict, seed: int) -> dict:
    cs = gen_customers(shift, seed)
    st = ratio_stats(shift)
    w3 = wage_ideal(shift["n"], 3, set())
    w2 = UPAH_DASAR + UPAH_PER_TUNTAS * (shift["n"] - 1) + BONUS_BINTANG[2] + tips_ideal(shift["n"] - 1, set())
    w0 = UPAH_DASAR
    mod = DAILY_MODS[shift["mod"]]
    return {
        "hari": shift["hari"], "mod": shift["mod"], "nama": mod["nama"], "n": shift["n"], "sabar": shift["sabar"],
        "avg_t": round(sum(c["t"] for c in cs) / len(cs), 1),
        "min_ratio_std": round(st["p10_std"], 2), "min_ratio_santai": round(st["p10_santai"], 2),
        "dur_std_s": round(st["dur_std"], 1), "wage_3": w3, "wage_2": w2, "wage_0": w0, "efek": mod["efek"],
    }


def lembur_waves(max_wave: int = 20) -> list[dict]:
    base_sabar = 36.0
    rows = []
    cum = 0
    for w in range(1, max_wave + 1):
        sabar = base_sabar * max(0.55, 1 - 0.03 * (w - 1))
        mod = ["hujan", "gajian", "akhir_pekan"][(w // 3 - 1) % 3] if w % 3 == 0 else ""
        # perkiraan waktu per pelanggan naik bertahap: 11 dtk (w1-2) -> 12 dtk (w3-5) -> 13 dtk (w6-9) -> 14 dtk (w10+)
        t = 11.0 if w <= 2 else 12.0 if w <= 5 else 13.0 if w <= 9 else 14.0
        score_wave = 5 * (100 * w) + 5 * 50
        cum += score_wave
        rows.append({
            "gelombang": w, "sabar": round(sabar, 1), "sabar_celemek": round(sabar * PATIENCE_CELEMEK, 1),
            "t_perkiraan": t, "rasio_standar": round(sabar / t, 2), "rasio_celemek": round(sabar * PATIENCE_CELEMEK / t, 2),
            "modifier": mod, "skor_gelombang_sempurna": score_wave, "skor_kumulatif": cum,
            "skor_akhir_dengan_3_nyawa": cum + 600,
        })
    return rows


def fish_model() -> dict:
    ev = sum(f["peluang"] * f["harga"] for f in IKAN)
    ev_jumbo = ev * (1 + IKAN_JUMBO_PELUANG * (IKAN_JUMBO_HARGA - 1))
    per_catch = ev_jumbo
    per_min = per_catch / IKAN_SIKLUS_DETIK * 60
    return {"ev_tangkapan": round(per_catch, 1), "pendapatan_per_menit": round(per_min, 1),
            "pendapatan_per_jam_game": round(per_min * 0.6, 0)}  # 1 jam game = 36 dtk nyata = 0,6 menit


def economy_summary(story: list[dict], daily: list[dict]) -> dict:
    story_3 = sum(s["wage_3"] for s in story)
    story_2 = sum(s["wage_2"] for s in story)
    story_0 = sum(s["wage_1_min"] for s in story)
    daily_3 = sum(d["wage_3"] for d in daily)
    daily_2 = sum(d["wage_2"] for d in daily)
    side_max_day = (KEGIATAN["antar_pesanan"]["maks_per_hari"] * (KEGIATAN["antar_pesanan"]["upah"] + KEGIATAN["antar_pesanan"]["bonus_cepat"])
                    + KEGIATAN["papan_warga"]["maks_per_hari"] * round((KEGIATAN["papan_warga"]["upah_min"] + KEGIATAN["papan_warga"]["upah_maks"]) / 2)
                    + 2 * KEGIATAN["dapur"]["bonus_dapur"])
    postcard = KEGIATAN["kartu_pos"]["jumlah"] * KEGIATAN["kartu_pos"]["hadiah"]
    lembur = sum(m["hadiah"] for m in KEGIATAN["lembur_milestone"])
    return {
        "story_3_total": story_3, "story_2_total": story_2, "story_0_total": story_0,
        "daily_3_total": daily_3, "daily_2_total": daily_2,
        "story_daily_3_total": story_3 + daily_3,
        "story_daily_2_total": story_2 + daily_2,
        "side_max_per_day": side_max_day,
        "side_21_hari_maks": side_max_day * 21,
        "kartu_pos_total": postcard, "lembur_milestones": lembur,
        "upgrade_total": sum(u["harga"] for u in UPGRADE),
        "renovasi_total": sum(r["harga"] for r in RENOVASI),
        "gift_all_4hati": 12 * 5 * RELASI["harga_hadiah_rata"],
        "gift_all_5hati": 12 * 7 * RELASI["harga_hadiah_rata"],
        "bahan_2masak_21hari": 21 * 2 * 3500,
    }


def ending_check(stars: int, hearts: int, tuntas: int) -> str:
    if stars >= 30 and hearts >= 36 and tuntas >= 8:
        return "jembatan"
    if stars >= 22 and (hearts >= 20 or tuntas >= 4):
        return "rumah"
    return "lampu"


def relation_pacing() -> list[dict]:
    """Hari ke berapa hati naik bila tiap hari ngobrol (+1) dan memberi hadiah favorit (+3)."""
    rows = []
    for hari in range(1, 12):
        pts = min(RELASI["maks_poin"], hari * (RELASI["ngobrol_harian"] + RELASI["hadiah_favorit"]))
        rows.append({"hari_ke": hari, "poin": pts, "hati": pts // RELASI["poin_per_hati"],
                     "biaya_hadiah": hari * RELASI["harga_hadiah_rata"]})
    return rows


def profiles(story: list[dict], daily: list[dict], eco: dict) -> list[dict]:
    """Tiga profil main untuk menguji keterjangkauan dan ambang akhir.

    Semua angka perkiraan model, bukan hasil playtest.
    - Santai: hanya 12 shift cerita, semua 2 bintang, tanpa sampingan.
    - Standar: 8 shift 3 bintang + 4 shift 2 bintang, 6 shift harian 2 bintang,
      10 hari sampingan @Rp20.000, milestone Lembur 5 & 10, 12 kartu pos.
    - Rajin: semua shift cerita & 9 shift harian 3 bintang, 15 hari sampingan
      @Rp39.000, semua milestone Lembur, 12 kartu pos.
    """
    # Ambil upah per shift dari model
    s3 = [s["wage_3"] for s in story]
    s2 = [s["wage_2"] for s in story]
    d3 = [d["wage_3"] for d in daily]
    d2 = [d["wage_2"] for d in daily]
    # 8 dari 12 shift 3 bintang: ambil 8 upah 3★ tertinggi; sisanya 2★
    std_story = sum(sorted(s3, reverse=True)[:8]) + sum(sorted(s2)[:4])
    santai = {"nama": "Santai", "bintang": 24, "penghasilan": sum(s2),
              "rencana": "tanpa upgrade; hadiah untuk 12 warga 4 hati", "biaya": 12 * 5 * RELASI["harga_hadiah_rata"]}
    standar_income = std_story + sum(sorted(d2, reverse=True)[:6]) + 10 * 20_000 + 75_000 + eco["kartu_pos_total"]
    standar_cost = 120_000 + 180_000 + 32_500 * 8 + 250_000 + 26_000 * 4
    standar = {"nama": "Standar", "bintang": 8 * 3 + 4 * 2, "penghasilan": standar_income,
               "rencana": "Celemek, Sepeda, Renovasi 1, 8 warga tuntas + 4 warga 3 hati", "biaya": standar_cost}
    rajin_income = sum(s3) + sum(d3) + 15 * 39_000 + eco["lembur_milestones"] + eco["kartu_pos_total"]
    rajin_cost = eco["upgrade_total"] + eco["renovasi_total"] + 12 * 5 * RELASI["harga_hadiah_rata"] + 6 * 2 * 6_500 + 147_000
    rajin = {"nama": "Rajin", "bintang": 36, "penghasilan": rajin_income,
             "rencana": "semua upgrade, semua renovasi, 12 warga 4 hati, 6 warga 5 hati, bahan masak 2/hari", "biaya": rajin_cost}
    out = []
    for p in (santai, standar, rajin):
        p["sisa"] = p["penghasilan"] - p["biaya"]
        # Perkiraan akhir: santai 12 warga tuntas (48 hati), standar 8 tuntas + 4 x 3 hati (44 hati), rajin 12 tuntas (>=48)
        if p["nama"] == "Santai":
            hearts, tuntas = 48, 12
        elif p["nama"] == "Standar":
            hearts, tuntas = 8 * 4 + 4 * 3, 8
        else:
            hearts, tuntas = 12 * 4, 12
        p["hati"] = hearts
        p["warga_tuntas"] = tuntas
        p["akhir"] = ending_check(p["bintang"], hearts, tuntas)
        out.append(p)
    return out


def main() -> None:
    cetak_saja = "--cetak" in sys.argv
    story = [evaluate_shift(s, 1000 + s["no"] * 17) for s in STORY_SHIFTS]
    daily = [evaluate_daily(s, 5000 + s["hari"] * 13) for s in daily_shifts()]
    lembur = lembur_waves(18)
    fish = fish_model()
    eco = economy_summary(story, daily)
    rel = relation_pacing()
    prof = profiles(story, daily, eco)

    warnings = []
    for s in story:
        if s["min_ratio_std"] < TARGET_RASIO_STANDAR:
            warnings.append(f"Shift {s['no']}: rasio standar {s['min_ratio_std']:.2f} < {TARGET_RASIO_STANDAR}")
        if s["min_ratio_santai"] < TARGET_RASIO_SANTAI:
            warnings.append(f"Shift {s['no']}: rasio santai {s['min_ratio_santai']:.2f} < {TARGET_RASIO_SANTAI}")
    for d in daily:
        if d["min_ratio_std"] < TARGET_RASIO_STANDAR:
            warnings.append(f"Shift harian hari {d['hari']}: rasio standar {d['min_ratio_std']:.2f} < {TARGET_RASIO_STANDAR}")
        if d["min_ratio_santai"] < TARGET_RASIO_SANTAI:
            warnings.append(f"Shift harian hari {d['hari']}: rasio santai {d['min_ratio_santai']:.2f} < {TARGET_RASIO_SANTAI}")

    print("== SHIFT CERITA ==")
    print(f"{'No':>2} {'Hari':>4} {'N':>2} {'Sabar':>5} {'Unit':>5} {'MntStd':>6} {'MntSnt':>6} {'DurStd':>6} {'3*':>7} {'2*':>7} {'0':>6}")
    for s in story:
        print(f"{s['no']:>2} {s['hari']:>4} {s['n']:>2} {s['sabar']:>5} {s['avg_units']:>5.1f} "
              f"{s['min_ratio_std']:>6.2f} {s['min_ratio_santai']:>6.2f} {s['dur_std_s']:>6.1f} "
              f"{s['wage_3']:>7} {s['wage_2']:>7} {s['wage_1_min']:>6}")
    print("\n== SHIFT HARIAN ==")
    print(f"{'Hari':>4} {'Mod':<12} {'N':>2} {'Sabar':>5} {'MntStd':>6} {'MntSnt':>6} {'DurStd':>6} {'3*':>7} {'2*':>7} {'0':>6}")
    for d in daily:
        print(f"{d['hari']:>4} {d['nama']:<12} {d['n']:>2} {d['sabar']:>5} {d['min_ratio_std']:>6.2f} {d['min_ratio_santai']:>6.2f} "
              f"{d['dur_std_s']:>6.1f} {d['wage_3']:>7} {d['wage_2']:>7} {d['wage_0']:>6}")
    print("\n== EKONOMI ==")
    for k, v in eco.items():
        print(f"{k:<26} {v:>12,.0f}")
    print("\n== PROFIL ==")
    for p in prof:
        print(f"{p['nama']:<8} bintang={p['bintang']} hati={p['hati']} tuntas={p['warga_tuntas']} "
              f"penghasilan={p['penghasilan']:,.0f} biaya={p['biaya']:,.0f} sisa={p['sisa']:,.0f} akhir={p['akhir']}")
    print("\n== IKAN ==")
    print(fish)
    print("\n== LEMBUR (pilihan gelombang) ==")
    for row in lembur:
        if row["gelombang"] in (1, 3, 5, 6, 8, 10, 12, 14, 15, 16, 18):
            print(row)
    print("\n== RELASI ==")
    for row in rel:
        print(row)
    print("\nPERINGATAN:", "tidak ada" if not warnings else "")
    for w in warnings:
        print(" -", w)

    if cetak_saja:
        return
    TABEL.mkdir(parents=True, exist_ok=True)
    # CSV shift
    with open(TABEL / "model-shift.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["jenis", "no", "hari", "judul", "pelanggan", "sabar_dasar_dtk", "rush", "promo", "qris_persen",
                    "rata_unit", "rasio_min_standar", "rasio_min_santai", "durasi_standar_dtk", "upah_3bintang", "upah_2bintang", "upah_0tuntas"])
        for s in story:
            w.writerow(["cerita", s["no"], s["hari"], s["judul"], s["n"], s["sabar"], s["rush"], s["promo"],
                        int(s["qris"] * 100), f"{s['avg_units']:.2f}", f"{s['min_ratio_std']:.2f}",
                        f"{s['min_ratio_santai']:.2f}", f"{s['dur_std_s']:.1f}", s["wage_3"], s["wage_2"], s["wage_1_min"]])
        for d in daily:
            w.writerow(["harian", "", d["hari"], d["nama"], d["n"], d["sabar"], "", "", "", "", f"{d['min_ratio_std']:.2f}",
                        f"{d['min_ratio_santai']:.2f}", f"{d['dur_std_s']:.1f}", d["wage_3"], d["wage_2"], d["wage_0"]])
    # CSV lembur
    with open(TABEL / "model-lembur.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=list(lembur[0].keys()))
        w.writeheader()
        w.writerows(lembur)
    # CSV profil
    with open(TABEL / "model-profil.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=["nama", "bintang", "hati", "warga_tuntas", "penghasilan", "biaya", "sisa", "akhir", "rencana"])
        w.writeheader()
        w.writerows(prof)

    params = {
        "meta": {"judul": "Kasir 24: Kota & Pinggiran (usulan Gagas)", "tanggal": "2026-12-27",
                 "status": "draf desain, belum dirakit dan belum diuji", "basis": "build Kasir 24: Lembah Kecil v2.0"},
        "upah": {"mataUang": "Rupiah", "dasar": UPAH_DASAR, "perTuntas": UPAH_PER_TUNTAS, "bonusBintang": BONUS_BINTANG,
                 "tipDasar": TIP_DASAR, "tipPerRenovasi": TIP_PER_RENOVASI, "flowMaks": FLOW_MAKS,
                 "flowTier": [{"min": a, "mult": b} for a, b in FLOW_TIER],
                 "rushMultSabar": RUSH_MULT_SABAR, "rushMultTips": RUSH_MULT_TIPS, "celemekMultSabar": PATIENCE_CELEMEK},
        "bintang": {"3": "kabur == 0 DAN salah <= 1", "2": "kabur <= 1 DAN tuntas >= ceil(0,75 * N)", "1": "selain itu"},
        "shiftCerita": STORY_SHIFTS, "hariBebas": HARI_BEBAS, "rotasiHarian": DAILY_ROTATION,
        "modifierHarian": DAILY_MODS, "sabarHarianDasar": DAILY_BASE_SABAR, "pelangganHarianDasar": DAILY_DEFAULT_N,
        "modeLembur": {"bukaSetelahShift": 3, "nyawa": 3, "pelangganPerGelombang": 5, "sabarDasar": 36,
                       "sabarTurunPerGelombang": 0.03, "sabarBatasBawah": 0.55,
                       "modifierPutaran": ["hujan", "gajian", "akhir_pekan"],
                       "skorPerTuntas": "100 x gelombang", "skorTransaksiSempurna": 50, "skorPerSisaNyawa": 200,
                       "milestone": KEGIATAN["lembur_milestone"]},
        "upgrade": UPGRADE, "renovasi": RENOVASI, "renovasi3TambahPelangganHarian": RENOVASI3_TAMBAH_PELANGGAN,
        "items": ITEMS, "promoPool": PROMO_POOL, "resep": RESEP,
        "dapur": {"etalaseDasar": ETALASE_BASE, "etalasePerRenovasi2": ETALASE_PER_RENOV2,
                  "spesialPerPelanggan": SPESIAL_PER_PELANGGAN, "zonaMiniGame": MINI_GAME_ZONA,
                  "sapuanDetik": MINI_GAME_SAPUAN, "porsiSempurna": PORSI_SEMPURNA, "porsiNormal": PORSI_NORMAL},
        "mancing": {"ikan": IKAN, "jumboPeluang": IKAN_JUMBO_PELUANG, "jumboHargaMult": IKAN_JUMBO_HARGA,
                    "siklusDetik": IKAN_SIKLUS_DETIK, "jendelaHookDetik": IKAN_SABAR_HOOK,
                    "reel": {"totalDetikTenang": IKAN_REEL_DETIK, "zonaMerahDetik": IKAN_REEL_ZONA_MERAH,
                             "lajuNaikPerDetik": IKAN_REEL_LAJU_NAIK, "lajuTurunPerDetik": IKAN_REEL_LAJU_TURUN,
                             "lajuDiamPerDetik": IKAN_REEL_LAJU_DIAM}},
        "kegiatan": KEGIATAN, "relasi": RELASI, "akhir": AKHIR,
        "targetBintangCerita": BINTANG_CERITA, "targetHatiMaks": HATI_TOTAL_MAKS,
        "waktu": {"jamGamePerDetikNyata": round(1 / 36, 5), "detikNyataPerJamGame": 36, "hariMenitNyata": 10.8,
                  "shiftMajuJamGame": 2, "tokoBuka": "06.00-23.00", "mulaiShift": "07.00-20.00"},
        "asumsiWaktuLayanan": {"baca": WAKTU_BACA, "perUnit": WAKTU_PER_UNIT, "tunai": WAKTU_TUNAI, "qris": WAKTU_QRIS,
                               "transisi": WAKTU_TRANSISI, "retur": WAKTU_RETUR, "liniEkstra": WAKTU_LINI_EKSTRA,
                               "umpanBalik": WAKTU_UMPAN_BALIK, "pemainSantai": PEMAIN_SANTAI,
                               "targetRasioStandar": TARGET_RASIO_STANDAR, "targetRasioSantai": TARGET_RASIO_SANTAI},
        "ringkasanModel": {"ekonomi": eco, "profil": prof, "ikan": fish, "shiftCerita": story, "shiftHarian": daily,
                           "lembur": lembur, "relasi": rel, "peringatan": warnings},
    }
    with open(TABEL / "parameter-kasir-kota.json", "w", encoding="utf-8") as f:
        json.dump(params, f, ensure_ascii=False, indent=1)
    print(f"\nTabel ditulis ke {TABEL}")


if __name__ == "__main__":
    main()
