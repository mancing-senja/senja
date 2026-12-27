#!/usr/bin/env python3
"""Model desain untuk paket Mancing Hidup (fun tapi rileks) Senja.

Ini BUKAN kode produksi. Skrip membaca snapshot data repo main@cb8b71e dan
snapshot prototipe kerja Pixel (feat/mancing-hidup, 27 Des 2026), lalu:
  1. Menghitung peluang Tepat Riak untuk beberapa lebar pita dan profil reaksi.
  2. Menghitung dampak tempo & koin per menit di 10 perairan x 3 waktu.
  3. Menghitung peluang Goda Penuh untuk tiap jumlah manggut.
  4. Memvalidasi kolam julukan Kartu Hidup (panjang, duplikat, em dash) dan
     menyimulasikan keragaman julukan pada 20 tangkapan campuran.
  5. Menulis ../tabel/parameter-mancing-hidup.json dan
     ../tabel/model-mancing-hidup.csv.

Jalankan:  python3 model-mancing-hidup.py
           python3 model-mancing-hidup.py --cetak
"""
from __future__ import annotations

import csv
import json
import math
import os
import random
import sys
from collections import Counter

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(os.path.join(HERE, '..', 'tabel'))
REPO = os.path.normpath(os.path.join(HERE, '..', '..', '..'))
os.makedirs(OUT, exist_ok=True)

# ------------------------------------------------------------------ konstanta prototipe & rekomendasi
POWER_SPEED = 1.15              # fishing.ts: power += powerDir * dt * 1.15
POWER_MIN = 26                  # MIN_CAST px
POWER_MAX = 96                  # MAX_CAST px
TOL_PROTO = 0.14                # SWEET_POWER_TOL di prototipe
TOL_REKO = 0.16                 # usulan Gagas (lebih ramah HP)
TOL_UJI = [0.12, 0.14, 0.16, 0.18, 0.20]
SWEET_WAIT_MUL = 0.82           # biteAt x 0.82
SWEET_LUCK = 0.04               # luck + 0.04
SWEET_HOOK_HOLD = 0.03
SWEET_PROGRESS = 0.04
SWEET_LAND_PX = 12

GODA_WINDOW = 0.85              # detik per manggut
GODA_HOOK_HOLD = 0.10           # x godaBonus (maks +0.10)
GODA_PROGRESS = 0.06            # x godaBonus (maks +0.06)
GODA_MOMENTUM = 0.10            # x godaBonus (maks +0.10)
GODA_MAX_NEED = 5
GODA_MIN_NEED = 2               # prototipe: minimal 2 manggut (1 balasan + 1 commit)

# Asumsi model dari desain/04 (WAJIB diukur Vera; bukan hasil playtest)
WAIT_AVG = 6.15                 # rata-rata (2,4 + 9,9) / 2 detik
FIXED_TIME = 13.85              # detik tetap per tangkapan (lempar, reaksi, tarik, landing, kartu)
QUALITY_LABEL = 'rapi x1,10'

# Perairan: biteMul usulan yang sudah ada di build + EV per tangkapan (rapi) dari desain/04
SPOTS = [
    # id, label, biteMul, ev_siang, ev_senja, ev_malam
    ('dermaga', 'Dermaga Tua', 1.00, 94, 144, 193),
    ('teluk', 'Teluk Eceng', 0.70, 52, 85, 121),
    ('tanjung', 'Tanjung Batu', 1.15, 158, 218, 279),
    ('muara', 'Muara Sungai', 0.95, 95, 141, 190),
    ('sungai', 'Sungai Bening', 0.90, 79, 120, 156),
    ('rawa', 'Rawa Teduh', 1.05, 126, 182, 229),
    ('lubuk', 'Lubuk Dalam', 1.25, 153, 222, 291),
    ('benteng', 'Parit Benteng Lama', 1.00, 113, 154, 191),
    ('neon', 'Dermaga Neon', 1.00, 117, 164, 208),
    ('rimbun', 'Kolam Rimbun Cahaya', 1.00, 116, 175, 232),
]
TIMES = [('siang', 3), ('senja', 4), ('malam', 5)]

# Profil reaksi: waktu dari penanda masuk pita sampai tombol dilepas (detik)
REACTIONS = [
    ('desktop', 0.18, 0.04, 'keyboard/mouse, fokus'),
    ('hp', 0.23, 0.05, 'sentuh, jempol, fokus'),
    ('santai', 0.29, 0.07, 'setengah fokus / lelah'),
]

# Kebijakan pemain untuk model tempo & koin
POLICIES = [
    # id, label, peluang mencoba pita, profil, peluang balas tiap manggut
    ('nyantai', 'Nyantai (abaikan pita & goda)', 0.0, 'desktop', 0.0),
    ('sesekali_hp', 'Sesekali, HP (coba 50%)', 0.50, 'hp', 0.60),
    ('aktif_hp', 'Aktif, HP (coba 90%)', 0.90, 'hp', 0.85),
    ('aktif_desktop', 'Aktif, desktop (coba 100%)', 1.0, 'desktop', 0.90),
    ('selalu_tepat', 'Batas atas (selalu tepat riak)', 1.0, 'desktop', 1.0),
]

GRADES = [
    ('biasa', 1000, 0.00, 1.0, 0),
    ('bagus', 300, 0.10, 1.6, 1),
    ('langka', 80, 0.22, 2.8, 2),
    ('epik', 18, 0.38, 5.5, 3),
    ('legendaris', 3.5, 0.58, 12.0, 4),
    ('mitos', 0.6, 0.80, 30.0, 5),
]

# Kolam julukan prototipe (snapshot dari diff Pixel 27 Des 2026)
EPITHET_POOLS = {
    'goda_penuh': ['Si Penasaran', 'Ahli Goda', 'Murid Sabar', 'Teman Curiga'],
    'tepat_riak': ['Tepat Riak', 'Bintang Riak', 'Jago Lempar', 'Anak Sungai'],
    'hujan': ['Kawan Hujan', 'Anak Gerimis', 'Si Bibir Basah'],
    'grade_legendaris_plus': ['Hadiah Senja', 'Tamu Langit', 'Legenda Pulang', 'Bintang Malam'],
    'ikan_besar': ['Si Paling Gede', 'Raksasa Hati', 'Moyang Kolam', 'Raja Tepi'],
    'ikan_kecil': ['Si Mungil', 'Kecil Berani', 'Saku Danau', 'Anak Baru'],
    'grade_langka_plus': ['Bintang Danau', 'Tamu Istimewa', 'Si Langka', 'Naik Kelas'],
    'landing_mulus': ['Murid Sabar', 'Jagoan Reel', 'Tangan Dingin', 'Rapi Sekali'],
    'landing_kasar': ['Berkat Tekad', 'Si Apa Adanya', 'Butuh Pelukan', 'Hari Berkah'],
    'gaya_lincah': ['Si Cepat', 'Kilat Kecil', 'Kaki Ringan'],
    'gaya_menyelam': ['Tukang Selam', 'Raja Dasar', 'Dasar Kolam'],
    'gaya_menggetar': ['Si Gemeteran', 'Getar Cinta', 'Gigi Gemetar'],
    'gaya_mengendap': ['Ahli Diam', 'Ninja Air', 'Tukang Ngumpet'],
    'gaya_lari': ['Si Tukang Lari', 'Murid Angin', 'Raja Kabur'],
    'gaya_tenang': ['Si Santai', 'Penghuni Tenang', 'Teman Senja', 'Kalem Sekali'],
    'cadangan': ['Kawan Mancing', 'Warga Danau', 'Cerita Hari Ini'],
}

# Gaya tarung dari fight.ts (NAMED + hash) untuk simulasi julukan
NAMED_STYLE = {
    'belut': 'mengendap', 'sidat': 'mengendap', 'lele': 'mengendap',
    'patin': 'mengendap', 'baung': 'mengendap',
    'seluang': 'lincah', 'wader': 'lincah', 'teri': 'lincah', 'impun': 'lincah',
    'japuh': 'lincah', 'selar': 'lincah',
    'betok': 'menggetar', 'sepat': 'menggetar', 'gabus': 'menggetar',
    'toman': 'menggetar', 'keting': 'menggetar', 'sembilang': 'menggetar',
    'gurame': 'menyelam', 'tawes': 'menyelam', 'nila': 'menyelam',
    'bawal': 'menyelam', 'kakap': 'menyelam', 'kerapu': 'menyelam',
    'tuna': 'lari', 'tenggiri': 'lari', 'layaran': 'lari', 'marlin': 'lari',
    'tongkol': 'lari', 'cakalang': 'lari', 'barakuda': 'lari',
}


# ------------------------------------------------------------------ util
def clamp01(v: float) -> float:
    return 0.0 if v < 0 else 1.0 if v > 1 else v


def norm_cdf(x: float) -> float:
    return 0.5 * (1 + math.erf(x / math.sqrt(2)))


def hit_prob(tol: float, mean: float, sd: float) -> float:
    """Peluangrelease masuk pita saat pemain melepas begitu penanda masuk pita."""
    max_delay = (2 * tol) / POWER_SPEED
    return norm_cdf((max_delay - mean) / sd)


def aim_seconds(tol: float, mean: float) -> float:
    """Perkiraan waktu dari tekan lempar sampai lepas (pita seragam di [tol, 1-tol])."""
    # jarak dari power 0 ke batas bawah pita: (sweetPower - tol)/POWER_SPEED
    return ((1 - 2 * tol) / 2) / POWER_SPEED + mean


def grade_probs(luck: float):
    k = 1 + clamp01(luck) * 1.1
    ws = [w * (k ** tier) for _, w, _, _, tier in GRADES]
    tot = sum(ws)
    return [w / tot for w in ws]


def ev_factor(luck: float) -> float:
    """Faktor nilai harapan per tangkapan (ukuran x grade), relatif terhadap nilai dasar."""
    out = 0.0
    for p, (_, _, size_bias, value_mul, _) in zip(grade_probs(luck), GRADES):
        k = 1 - 0.25 * (1 - size_bias)
        out += p * (0.6 + k * 0.9) * value_mul
    return out


def luck_ev_gain() -> float:
    """Kenaikan EV per tangkapan dari +0,04 luck, rata-rata luck 0,4 sampai 0,8."""
    vals = []
    for l in (0.4, 0.5, 0.6, 0.7, 0.8):
        vals.append(ev_factor(min(1.0, l + SWEET_LUCK)) / ev_factor(l) - 1)
    return sum(vals) / len(vals)


def fnv1a(text: str) -> int:
    h = 2166136261
    for ch in text:
        h ^= ord(ch)
        h = (h * 16777619) & 0xFFFFFFFF
    return h


def style_for(fish: dict) -> str:
    named = NAMED_STYLE.get(fish['id'])
    if named:
        return named
    h = fnv1a(fish['id']) / 4294967296
    big = fish['max'] >= 60
    fight = fish['fight']
    if fight >= 1.7 and big:
        return 'lari'
    if fight >= 1.3:
        return 'menyelam' if h < 0.5 else 'lari'
    if fight >= 0.95:
        return 'menggetar' if h < 0.55 else 'menyelam'
    if fight >= 0.6:
        return 'menggetar' if h < 0.5 else 'tenang'
    return 'lincah' if h < 0.6 else 'tenang'


def epithet_for(fish: dict, cm: int, grade: dict, quality: str, opts: dict,
                with_context: bool = False) -> str:
    """Port dari epithetFor() prototipe Pixel. with_context=True menambah
    perairan & fase ke seed (usulan P1 agar julukan lebih terasa memori)."""
    size_k = (cm - fish['min']) / max(1, fish['max'] - fish['min'])
    style_id = opts.get('styleId') or style_for(fish)
    rain = opts.get('rain', 0.0)
    seed_text = f"{fish['id']}:{cm}:{grade['id']}:{quality}:{round(rain * 10)}"
    if with_context:
        seed_text += f":{opts.get('where', '')}:{opts.get('phase', '')}"
    seed = fnv1a(seed_text)
    roll = seed % 100

    def pick(key: str, off: int = 0) -> str:
        pool = EPITHET_POOLS[key]
        return pool[(seed + off) % len(pool)]

    if opts.get('godaPerfect'):
        return pick('goda_penuh')
    if opts.get('sweet') and roll < 52:
        return pick('tepat_riak')
    if rain >= 0.55 and roll < 32:
        return pick('hujan')
    tier = grade['tier']
    if tier >= 4:
        return pick('grade_legendaris_plus')
    if size_k >= 0.82:
        return pick('ikan_besar')
    if size_k <= 0.18:
        return pick('ikan_kecil')
    if tier >= 2:
        return pick('grade_langka_plus')
    if quality == 'mulus':
        return pick('landing_mulus')
    if quality == 'kasar':
        return pick('landing_kasar', roll)
    return pick('gaya_' + style_id, roll)


# ------------------------------------------------------------------ model
def build():
    with open(os.path.join(HERE, '..', '..', 'alat', 'spesies-repo-a69eb9c.json'), encoding='utf-8') as f:
        species = json.load(f)
    fish = [s for s in species if s['value'] >= 7 and s['id'] not in
            ('oldboot', 'kaleng', 'jaringsobek', 'botolkaca', 'rantaikarat', 'papandermaga')]
    assert len(fish) == 80, f'ikan harus 80, dapat {len(fish)}'

    # 1. Tepat Riak: peluang masuk pita & waktu aim
    hit_table = []
    for tol in TOL_UJI:
        width = 2 * tol
        max_delay = width / POWER_SPEED
        row = {
            'tol': tol, 'lebar_pita': round(width, 3),
            'lebar_persen': round(width * 100, 1),
            'jendela_detik': round(max_delay, 3),
            'peluang': {}, 'aim_detik': {},
        }
        for name, mean, sd, _ in REACTIONS:
            row['peluang'][name] = round(hit_prob(tol, mean, sd), 3)
            row['aim_detik'][name] = round(aim_seconds(tol, mean), 2)
        hit_table.append(row)

    # 2. Goda: peluang penuh & bonus rata-rata per jumlah manggut
    goda_table = []
    for need in range(GODA_MIN_NEED, GODA_MAX_NEED + 1):
        reps = need - 1
        row = {'manggut': need, 'balasan_maks': reps, 'peluang_penuh': {}, 'bonus_rata': {}}
        for reply_p in (0.5, 0.7, 0.9):
            p_full = reply_p ** reps
            # E[combo]/reps saat balasan independen dan berhenti di reps
            exp_combo = sum(
                min(k, reps) * math.comb(reps, k) * (reply_p ** k) * ((1 - reply_p) ** (reps - k))
                for k in range(reps + 1)
            )
            row['peluang_penuh'][str(reply_p)] = round(p_full, 3)
            row['bonus_rata'][str(reply_p)] = round(exp_combo / reps, 3)
        goda_table.append(row)

    # 3. Dampak tempo & koin per menit
    hit_by_profile = {
        name: hit_prob(TOL_REKO, mean, sd) for name, mean, sd, _ in REACTIONS
    }
    luck_gain = luck_ev_gain()
    model_rows = []
    summary = {}
    for pid, plabel, attempt, profile, reply_p in POLICIES:
        p_sweet = 1.0 if pid == 'selalu_tepat' else attempt * hit_by_profile[profile]
        need_avg = 3  # rata-rata 1..4 balasan + 1 commit, dibulatkan ke 3 manggut
        p_goda_full = reply_p ** (need_avg - 1)
        for sid, slabel, bite_mul, ev_siang, ev_senja, ev_malam in SPOTS:
            for tlabel, ev in zip(('siang', 'senja', 'malam'), (ev_siang, ev_senja, ev_malam)):
                catch_base = WAIT_AVG * bite_mul + FIXED_TIME
                catch_new = WAIT_AVG * bite_mul * (1 - p_sweet * (1 - SWEET_WAIT_MUL)) + FIXED_TIME
                coins_base = ev * 60 / catch_base
                coins_new = ev * (1 + p_sweet * luck_gain) * 60 / catch_new
                delta_pct = (coins_new / coins_base - 1) * 100
                model_rows.append({
                    'kebijakan': pid, 'label': plabel, 'spot': sid, 'perairan': slabel,
                    'waktu': tlabel, 'ev_tangkapan': ev,
                    'p_tepat_riak': round(p_sweet, 3), 'p_goda_penuh_rata': round(p_goda_full, 3),
                    'dtk_tangkapan_baseline': round(catch_base, 2),
                    'dtk_tangkapan_baru': round(catch_new, 2),
                    'koin_menit_baseline': round(coins_base, 1),
                    'koin_menit_baru': round(coins_new, 1),
                    'delta_persen': round(delta_pct, 2),
                })
                key = pid
                summary.setdefault(key, []).append(delta_pct)

    policy_summary = []
    for pid, plabel, attempt, profile, reply_p in POLICIES:
        ds = summary[pid]
        p_eff = 1.0 if pid == 'selalu_tepat' else attempt * hit_by_profile[profile]
        policy_summary.append({
            'id': pid, 'label': plabel,
            'peluang_coba': attempt, 'profil': profile,
            'p_tepat_riak_efektif': round(p_eff, 3),
            'p_goda_penuh_rata3': round(reply_p ** 2, 3),
            'delta_koin_menit_min': round(min(ds), 2),
            'delta_koin_menit_rata': round(sum(ds) / len(ds), 2),
            'delta_koin_menit_maks': round(max(ds), 2),
        })

    # 4. Validasi kolam julukan
    all_epithets = [e for pool in EPITHET_POOLS.values() for e in pool]
    counts = Counter(all_epithets)
    duplicates = sorted([e for e, n in counts.items() if n > 1])
    too_long = [e for e in all_epithets if len(e) > 15]
    too_short = [e for e in all_epithets if len(e) < 3]
    em_dash = [e for e in all_epithets if '\u2014' in e]

    # Simulasi 20 tangkapan campuran, 400 kali, untuk keragaman julukan
    rng = random.Random(20261227)
    grade_objs = [dict(id=g[0], tier=g[4]) for g in GRADES]
    grade_weights = [g[1] for g in GRADES]
    qualities = [('kasar', 0.12), ('rapi', 0.58), ('mulus', 0.30)]
    q_names = [q[0] for q in qualities]
    q_weights = [q[1] for q in qualities]
    distinct_mixed = []
    distinct_same_fish = []
    epithets_seen = set()
    total_sim = 0
    for trial in range(400):
        picks = []
        for _ in range(20):
            f = rng.choice(fish)
            cm = rng.randint(f['min'], f['max'])
            # grade sederhana: 80% biasa, 15% bagus, 5% sisanya langka+
            r = rng.random()
            if r < 0.80:
                g = grade_objs[0]
            elif r < 0.95:
                g = grade_objs[1]
            else:
                g = rng.choices(grade_objs[2:], weights=[80, 18, 3.5, 0.6])[0]
            q = rng.choices(q_names, weights=q_weights)[0]
            rain = rng.choices([0.0, 0.2, 0.7], weights=[70, 15, 15])[0]
            sweet = rng.random() < 0.45
            goda = rng.random() < 0.25
            opts = {'styleId': style_for(f), 'rain': rain, 'sweet': sweet, 'godaPerfect': goda}
            picks.append(epithet_for(f, cm, g, q, opts))
        distinct_mixed.append(len(set(picks)))
        epithets_seen.update(picks)
        total_sim += 20
        # 20 tangkapan ikan yang sama (Wader) untuk melihat variasi
        wader = next(s for s in fish if s['id'] == 'wader')
        same = []
        for _ in range(20):
            cm = rng.randint(wader['min'], wader['max'])
            g = grade_objs[0] if rng.random() < 0.85 else grade_objs[1]
            q = rng.choices(q_names, weights=q_weights)[0]
            rain = rng.choices([0.0, 0.2, 0.7], weights=[70, 15, 15])[0]
            same.append(epithet_for(wader, cm, g, q, {
                'styleId': style_for(wader), 'rain': rain,
                'sweet': rng.random() < 0.45, 'godaPerfect': rng.random() < 0.25,
            }))
        distinct_same_fish.append(len(set(same)))

    epithet_stats = {
        'total_frasa_unik': len(counts),
        'total_slot': len(all_epithets),
        'duplikat_lintas_kolam': duplicates,
        'terlalu_panjang': too_long,
        'terlalu_pendek': too_short,
        'ada_em_dash': em_dash,
        'rata_distinct_20_campuran': round(sum(distinct_mixed) / len(distinct_mixed), 1),
        'min_distinct_20_campuran': min(distinct_mixed),
        'rata_distinct_20_wader': round(sum(distinct_same_fish) / len(distinct_same_fish), 1),
        'min_distinct_20_wader': min(distinct_same_fish),
        'frasa_terpakai_di_simulasi': len(epithets_seen),
        'total_tangkapan_simulasi': total_sim,
    }

    # Opsi kalibrasi bila bonus terasa terlalu besar: dampak saat selalu tepat riak.
    calibration = []
    for wait_mul, luck_add, label in (
        (0.82, 0.04, 'prototipe (disarankan untuk playtest pertama)'),
        (0.84, 0.03, 'sedang'),
        (0.86, 0.02, 'hemat'),
        (0.86, 0.00, 'tanpa bonus luck'),
    ):
        gains = [ev_factor(min(1.0, l + luck_add)) / ev_factor(l) - 1 for l in (0.4, 0.5, 0.6, 0.7, 0.8)]
        lg = sum(gains) / len(gains)
        deltas = []
        for _, _, bm, ev_s, ev_e, ev_m in SPOTS:
            for ev in (ev_s, ev_e, ev_m):
                cb = WAIT_AVG * bm + FIXED_TIME
                cn = WAIT_AVG * bm * wait_mul + FIXED_TIME
                deltas.append(((ev * (1 + lg) * 60 / cn) / (ev * 60 / cb) - 1) * 100)
        calibration.append({
            'label': label, 'waitMul': wait_mul, 'luck': luck_add,
            'ev_gain_persen': round(lg * 100, 2),
            'delta_min_persen': round(min(deltas), 2),
            'delta_rata_persen': round(sum(deltas) / len(deltas), 2),
            'delta_maks_persen': round(max(deltas), 2),
        })

    # 5. P1 riak: bobot spawn, cek total 100
    riak_types = [
        {'id': 'kecil', 'label': 'Riak Kecil', 'bobot_dangkal': 45, 'bobot_dalam': 20,
         'bobot_distrik': 30, 'waitMul': 0.78, 'bias': 'maxCm <= 28 x1,30',
         'sizeBias': 0.0, 'luck': 0.04, 'nibbleGapMul': 0.88,
         'visual': 'cincin tipis ganda, kuning lemon', 'suara': 'plip-plip tinggi lembut'},
        {'id': 'tenang', 'label': 'Riak Tenang', 'bobot_dangkal': 35, 'bobot_dalam': 35,
         'bobot_distrik': 40, 'waitMul': 0.82, 'bias': 'tanpa bias', 'sizeBias': 0.0,
         'luck': 0.04, 'nibbleGapMul': 1.0,
         'visual': 'cincin aqua tunggal, pelan', 'suara': 'denting lembut (default P0)'},
        {'id': 'besar', 'label': 'Riak Besar', 'bobot_dangkal': 12, 'bobot_dalam': 37,
         'bobot_distrik': 22, 'waitMul': 0.90, 'bias': 'maxCm >= 55 x1,30',
         'sizeBias': 0.06, 'luck': 0.05, 'nibbleGapMul': 1.0,
         'visual': 'cincin emas tebal, denyut pelan', 'suara': 'blup rendah'},
        {'id': 'kilau', 'label': 'Riak Kilau', 'bobot_dangkal': 8, 'bobot_dalam': 8,
         'bobot_distrik': 8, 'waitMul': 0.86, 'bias': 'tanpa bias', 'sizeBias': 0.0,
         'luck': 0.08, 'nibbleGapMul': 1.0,
         'visual': 'kilau bintang, warna pelangi', 'suara': 'akor dua nada'},
    ]
    for rt in riak_types:
        for grp in ('bobot_dangkal', 'bobot_dalam', 'bobot_distrik'):
            pass
    for grp in ('bobot_dangkal', 'bobot_dalam', 'bobot_distrik'):
        assert sum(rt[grp] for rt in riak_types) == 100, f'bobot {grp} tidak 100'

    params = {
        'versi': '1.0-draf',
        'tanggal': '2026-12-27',
        'basis_repo': 'mancing-senja/senja@cb8b71e (main)',
        'prototipe_dibaca': 'kerja Pixel di feat/mancing-hidup, 27 Des 2026 (belum final)',
        'status': 'draf desain [usulan]; belum diuji di build atau playtest',
        'asumsi_model': {
            'kualitas_landing': QUALITY_LABEL,
            'waktu_tunggu_rata_detik': WAIT_AVG,
            'waktu_tetap_per_tangkapan_detik': FIXED_TIME,
            'ev_sumber': 'desain/04-balancing-dan-tabel-angka.md',
            'catatan': 'Waktu tetap 13,85 dtk adalah asumsi; wajib diukur Vera.',
        },
        'prinsip': [
            'Satu tombol utama (Spasi / LEMPAR); tanpa baris tombol baru.',
            'Semua lapisan opsional: mengabaikan Tepat Riak dan Goda Ikan mengembalikan aturan V2 persis.',
            'Tidak ada hukuman, kehilangan umpan, atau cooldown karena salah waktu.',
            'Hadiah kecil: tempo, kenyamanan, dan julukan; tanpa mata uang baru, tanpa ubah harga/grade dasar.',
            'Cue memakai air, warna, suara, dan satu baris teks; tanpa panel HUD baru.',
        ],
        'tepat_riak': {
            'status': '[putusan] P0 sudah ada di prototipe Pixel; angka rekomendasi di bawah',
            'power_speed_per_detik': POWER_SPEED,
            'jarak_lempar_px': [POWER_MIN, POWER_MAX],
            'tol_prototipe': TOL_PROTO,
            'tol_rekomendasi': TOL_REKO,
            'lebar_pita_rekomendasi': round(2 * TOL_REKO, 2),
            'land_tolerance_px': SWEET_LAND_PX,
            'sweet_power_clamp': [TOL_REKO, round(1 - TOL_REKO, 2)],
            'hadiah': {
                'waitMul': SWEET_WAIT_MUL, 'luck': SWEET_LUCK,
                'hookHold': SWEET_HOOK_HOLD, 'progress': SWEET_PROGRESS,
            },
            'peluang_masuk_pita': hit_table,
            'efek_luck_ke_ev_per_tangkapan_persen': round(luck_gain * 100, 2),
            'opsi_kalibrasi_jika_bonus_terlalu_besar': calibration,
            'catatan': 'Pita di dekat ujung bar harus dijepit ke [tol, 1-tol] agar lebarnya tidak menyusut.',
        },
        'goda_ikan': {
            'status': '[putusan] P0 sudah ada di prototipe Pixel',
            'jendela_detik': GODA_WINDOW,
            'min_manggut': GODA_MIN_NEED,
            'maks_manggut': GODA_MAX_NEED,
            'balasan_maks': 'nibbleNeed - 1 (1 sampai 4)',
            'input': 'Spasi saat jendela terbuka; tap di luar jendela tidak menghukum',
            'hadiah': {
                'hookHold_x_bonus': GODA_HOOK_HOLD,
                'progress_x_bonus': GODA_PROGRESS,
                'momentum_x_bonus': GODA_MOMENTUM,
                'epitet': 'goda_penuh saat godaBonus >= 0,999',
            },
            'tabel': goda_table,
            'catatan': 'Goda tidak mengubah waktu tunggu atau peluang spesies. Satu balasan per manggut; tap beruntun tidak menumpuk.',
        },
        'kartu_hidup': {
            'status': '[putusan] P0 epitet sudah ada di prototipe Pixel',
            'panjang_maks': 15,
            'deterministik': True,
            'prioritas': [
                'goda penuh', 'tepat riak (52% saat tepat riak)', 'hujan >= 0,55 (32%)',
                'grade Legendaris/Mitos', 'ikan sangat besar (>= 82% rentang)',
                'ikan sangat kecil (<= 18% rentang)', 'grade Langka/Epik',
                'landing mulus', 'landing kasar', 'gaya tarung ikan',
            ],
            'kolam_prototipe': EPITHET_POOLS,
            'statistik': epithet_stats,
            'catatan_simpan': 'Catch.epithet hanya di memori; farm.ts SavedCatch belum menyalinnya (opsional untuk P0 karena kartu tampil langsung).',
            'usulan_p1': [
                'Tambah perairan dan fase ke seed agar julukan terasa seperti memori tempat.',
                'Ganti "Anak Sungai" dengan frasa netral karena Tepat Riak bisa terjadi di semua perairan.',
                'Simpan kartu terbaik per spesies di jurnal (butuh simpan-muat, P1).',
            ],
        },
        'riak_p1': {
            'status': '[usulan] P1, belum dirakit; P0 cukup satu riak emas',
            'jenis': riak_types,
            'catatan': 'Bobot per kelompok perairan: dangkal (teluk, sungai, dermaga), dalam (tanjung, muara, rawa, lubuk), distrik (benteng, neon, rimbun). Semua hanya berlaku saat Tepat Riak; lempar biasa tetap V2.',
        },
        'fight_p1': {
            'status': '[usulan] P1 opsional untuk Bima/Pixel; bukan syarat P0',
            'ide': 'Napas Ikan: setelah pump/recovery berhasil, zona melebar +15% selama 0,7 dtk; veil grade atas dibatasi 0,55 dtk; zona minimum 0,13.',
            'alasan': 'Fight grade atas bisa 12-19 dtk dan sebagian pemain lelah; beri jeda bernapas tanpa menurunkan hadiah.',
        },
        'kpi': {
            'tepat_riak_hit_rate_desktop': '>= 0,75 saat mencoba',
            'tepat_riak_hit_rate_hp': '>= 0,55 saat mencoba',
            'porsi_lempar_mengabaikan_pita': '20-45% (bukti tidak terasa wajib)',
            'goda_balas_rata': '1-2 per tangkapan',
            'goda_penuh_rate': '0,25-0,55',
            'delta_koin_menit_sesekali_persen': [2.5, 4.5],
            'delta_koin_menit_aktif_hp_persen': [5.0, 7.5],
            'delta_koin_menit_aktif_desktop_persen': [7.0, 10.0],
            'delta_koin_menit_abaikan_persen': 0.0,
            'catatan_dampak': 'Dihitung dari model 13,85 dtk tetap; bukan hasil playtest. Bila terasa terlalu besar, pakai opsi kalibrasi waitMul 0,86 + luck 0,02 (maks sekitar 6,7%).',
            'epitet_unik_20_tangkapan_campuran_min': 8,
            'kuesioner_hidup_min': 4.0,
            'kuesioner_rileks_min': 4.0,
            'kuesioner_ingin_lagi_min': 4.0,
        },
        'ringkasan_kebijakan': policy_summary,
    }

    # CSV model
    csv_path = os.path.join(OUT, 'model-mancing-hidup.csv')
    with open(csv_path, 'w', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, fieldnames=list(model_rows[0].keys()))
        w.writeheader()
        w.writerows(model_rows)

    json_path = os.path.join(OUT, 'parameter-mancing-hidup.json')
    with open(json_path, 'w', encoding='utf-8') as f:
        json.dump(params, f, ensure_ascii=False, indent=2)

    return {
        'hit_table': hit_table, 'goda_table': goda_table, 'policy_summary': policy_summary,
        'model_rows': model_rows, 'epithet_stats': epithet_stats, 'params': params,
        'json_path': json_path, 'csv_path': csv_path,
    }


def print_summary(res):
    p = res['params']
    print('=== Tepat Riak: peluang masuk pita (lepas saat penanda masuk pita) ===')
    print('tol   lebar  jendela  desktop   hp    santai  aim_dtk(desktop/hp)')
    for row in res['hit_table']:
        e = row['peluang']
        t = row['aim_detik']
        print(f"{row['tol']:.2f}  {row['lebar_persen']:5.1f}%  {row['jendela_detik']:.3f}s   "
              f"{e['desktop']*100:5.1f}%  {e['hp']*100:5.1f}%  {e['santai']*100:5.1f}%   "
              f"{t['desktop']:.2f}s / {t['hp']:.2f}s")
    print('\n=== Goda Ikan: peluang penuh & bonus rata-rata ===')
    for row in res['goda_table']:
        pf = row['peluang_penuh']
        bb = row['bonus_rata']
        print(f"manggut {row['manggut']} (balasan maks {row['balasan_maks']}): "
              f"penuh r=0,5 {pf['0.5']*100:4.1f}%  r=0,7 {pf['0.7']*100:4.1f}%  r=0,9 {pf['0.9']*100:4.1f}% | "
              f"bonus rata r=0,7 {bb['0.7']:.2f}")
    print(f"\n=== Dampak koin per menit (tol {TOL_REKO}, asumsi 13,85 dtk tetap) ===")
    print('kebijakan                         p_tepat  delta min  rata   maks')
    for row in res['policy_summary']:
        print(f"{row['label']:33s} {row['p_tepat_riak_efektif']*100:5.1f}%  "
              f"{row['delta_koin_menit_min']:+6.2f}%  {row['delta_koin_menit_rata']:+5.2f}%  {row['delta_koin_menit_maks']:+5.2f}%")
    print('\nContoh spot (malam):')
    for sid in ('teluk', 'dermaga', 'tanjung', 'lubuk'):
        for pid in ('nyantai', 'sesekali_hp', 'aktif_desktop', 'selalu_tepat'):
            r = next(x for x in res['model_rows'] if x['spot'] == sid and x['waktu'] == 'malam' and x['kebijakan'] == pid)
            print(f"  {r['perairan']:14s} {pid:14s} {r['koin_menit_baseline']:6.1f} -> {r['koin_menit_baru']:6.1f} "
                  f"({r['delta_persen']:+.2f}%)  dtk {r['dtk_tangkapan_baseline']:.2f} -> {r['dtk_tangkapan_baru']:.2f}")
    print('\n=== Opsi kalibrasi bila bonus terasa terlalu besar (saat selalu tepat riak) ===')
    for row in p['tepat_riak']['opsi_kalibrasi_jika_bonus_terlalu_besar']:
        print(f"waitMul {row['waitMul']:.2f}, luck +{row['luck']:.2f} ({row['label']}): "
              f"min {row['delta_min_persen']:+.2f}%  rata {row['delta_rata_persen']:+.2f}%  maks {row['delta_maks_persen']:+.2f}%")
    e = res['epithet_stats']
    print('\n=== Kartu Hidup: kolam julukan ===')
    print(f"frasa unik {e['total_frasa_unik']} dari {e['total_slot']} slot; duplikat lintas kolam: {e['duplikat_lintas_kolam']}")
    print(f"terlalu panjang: {e['terlalu_panjang']}; terlalu pendek: {e['terlalu_pendek']}; em dash: {e['ada_em_dash']}")
    print(f"dugaan julukan berbeda per 20 tangkapan campuran: rata {e['rata_distinct_20_campuran']} (min {e['min_distinct_20_campuran']})")
    print(f"dugaan julukan berbeda per 20 Wader: rata {e['rata_distinct_20_wader']} (min {e['min_distinct_20_wader']})")
    print(f"frasa terpakai di {e['total_tangkapan_simulasi']} tangkapan simulasi: {e['frasa_terpakai_di_simulasi']}")
    print(f"\nTulis: {res['json_path']}")
    print(f"Tulis: {res['csv_path']}")


if __name__ == '__main__':
    result = build()
    if '--cetak' in sys.argv:
        print_summary(result)
    else:
        print(f"OK: {result['params']['versi']} | {result['json_path']} | {result['csv_path']}")
