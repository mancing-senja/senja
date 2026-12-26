#!/usr/bin/env python3
"""Model desain & pembangkit data untuk paket desain sistem Senja (basis Fishing V2).

Ini BUKAN kode produksi. Skrip ini menyalin angka dari repo
mancing-senja/senja commit a69eb9c (Fishing Gameplay V2 sudah merge), berisi
tabel multiplier usulan, lalu menghitung perkiraan peluang & nilai tangkapan
untuk tabel balancing dan matriks habitat.

Jalankan:  python3 bangun-data-desain.py
Keluaran:  ../tabel/matriks-habitat-86.csv, ../tabel/parameter-desain.json
           (tambahkan argumen --cetak untuk mencetak tabel ringkas ke layar)
"""
import csv, json, os, sys
from collections import Counter, defaultdict

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.normpath(os.path.join(HERE, '..', 'tabel'))
os.makedirs(DATA, exist_ok=True)

BASIS = 'mancing-senja/senja@a69eb9c (Fishing Gameplay V2 merged)'
QUALITY_MUL = 1.10      # asumsi 'rapi' (kasar 1.00; mulus 1.25)
T_FIXED = 13.85         # dtk: cast + reaksi + nibble + tarik + landing + kartu (asumsi; wajib diukur)
WAIT_AVG = 6.15         # dtk: rata-rata (2,4 + 9,9) / 2

PHASES = ['pagi', 'siang', 'senja', 'malam']

GRADES = [
    dict(id='biasa', label='Biasa', tier=0, weight=1000, sizeBias=0.00, valueMul=1.0, fightMul=1.00),
    dict(id='bagus', label='Bagus', tier=1, weight=300, sizeBias=0.10, valueMul=1.6, fightMul=1.08),
    dict(id='langka', label='Langka', tier=2, weight=80, sizeBias=0.22, valueMul=2.8, fightMul=1.22),
    dict(id='epik', label='Epik', tier=3, weight=18, sizeBias=0.38, valueMul=5.5, fightMul=1.45),
    dict(id='legendaris', label='Legendaris', tier=4, weight=3.5, sizeBias=0.58, valueMul=12.0, fightMul=1.75),
    dict(id='mitos', label='Mitos', tier=5, weight=0.6, sizeBias=0.80, valueMul=30.0, fightMul=2.20),
]
SEASONS = {
    'semi': dict(shallowBias=1.30, deepBias=0.90),
    'panas': dict(shallowBias=0.80, deepBias=1.35),
    'gugur': dict(shallowBias=1.15, deepBias=1.15),
    'dingin': dict(shallowBias=0.60, deepBias=1.50),
}
SPECIES = json.load(open(os.path.join(HERE, 'spesies-repo-a69eb9c.json'), encoding='utf-8'))
JUNK = ['oldboot', 'kaleng', 'jaringsobek', 'botolkaca', 'rantaikarat', 'papandermaga']
BY = {s['id']: s for s in SPECIES}

# ------------------------------------------------------------------ peta & perairan (repo + usulan biteMul)
SPOTS = {
    'dermaga': dict(label='Dermaga Tua', depth=0.45, biteMul=1.00, cover=0.18, abrasion=0.18, current=0.08, mult={}),
    'teluk': dict(label='Teluk Eceng', depth=0.12, biteMul=0.70, cover=0.82, abrasion=0.12, current=0.03, mult=dict(sepat=3.5, betok=3, seluang=3, wader=2.5, nila=1.6, arwana=0.2, belida=0.2, ikanhantu=0.1, duskeel=0.4, patin=0.3)),
    'tanjung': dict(label='Tanjung Batu', depth=0.90, biteMul=1.15, cover=0.14, abrasion=0.88, current=0.18, mult=dict(belida=3, arwana=2.6, patin=2.4, duskeel=2.2, bawal=1.8, glassfin=1.8, wader=0.3, seluang=0.3, sepat=0.3)),
    'muara': dict(label='Muara Sungai', depth=0.50, biteMul=0.95, cover=0.24, abrasion=0.22, current=0.76, mult=dict(hampala=3, jelawat=2.6, tawes=2.4, nila=2, bawal=1.6, ikanhantu=0.3)),
    'sungai': dict(label='Sungai Bening', depth=0.28, biteMul=0.90, cover=0.20, abrasion=0.16, current=0.58, mult=dict(hampala=2.6, seluang=2.6, wader=2.2, tawes=1.8, jelawat=1.6, lele=0.4, gabus=0.5, ikanhantu=0.15, belida=0.4)),
    'rawa': dict(label='Rawa Teduh', depth=0.72, biteMul=1.05, cover=0.90, abrasion=0.30, current=0.05, mult=dict(gabus=3.4, lele=3.2, ikanhantu=2.6, duskeel=2.2, betok=1.8, tawes=0.3, seluang=0.4, sunfish=0.2, bintangair=0.4)),
    'lubuk': dict(label='Lubuk Dalam', depth=1.00, biteMul=1.25, cover=0.10, abrasion=0.38, current=0.32, mult=dict(ikanhantu=3.2, bintangair=3, glassfin=2.6, arwana=2.4, belida=2, wader=0.2, seluang=0.2, sepat=0.2, oldboot=0.3, kaleng=0.3)),
    'kolam': dict(label='Perairan Distrik (spot bawaan)', depth=0.35, biteMul=1.00, cover=0.08, abrasion=0.05, current=0.04, mult={}),
}
DISTRICTS = {
    'benteng': dict(label='Benteng Lama', mult=dict(belida=2.4, gabus=2.0, patin=1.8, duskeel=1.6, lelemail=3.2, koibenteng=3.0, ikanpanji=2.6, seluang=0.5, sunfish=0.4)),
    'neon': dict(label='Dermaga Neon', mult=dict(kromsirip=3.4, ikanstatik=3.0, nikelmas=2.6, glassfin=2.0, bawal=1.6, kaleng=2.2, wader=0.4, jelawat=0.3, sunfish=0.2)),
    'rimbun': dict(label='Rimbun Cahaya', mult=dict(ikanrembulan=3.4, sisikembun=3.0, naganila=2.4, bintangair=2.6, ikanhantu=2.0, glassfin=1.8, kaleng=0.2, oldboot=0.2)),
}

# ------------------------------------------------------------------ usulan habitat
DIST_ADD = {
    'benteng': dict(ikankunci=3.0, koipusaka=2.8, lelemenara=2.8, ikanlonceng=2.8, ikanperisai=3.0, belutparit=3.2, guramibatu=2.6, lele=1.6, bawal=1.2),
    'neon': dict(ikansolder=3.2, sirippanel=3.0, ikankabel=3.0, parineon=2.6, ikanglitch=2.4, bawalkrom=2.8, lelevoltase=3.0, ikanpendingin=2.8),
    'rimbun': dict(ikanlentera=3.2, sisikkabut=3.0, ikanakar=3.0, ikandoa=2.6, naganilamuda=2.8, ikanpurnama=2.2, ikanbisik=3.0, sidatcahaya=1.8),
}
SPOT_ADD = {
    'dermaga': dict(emberkoi=3.2, sunfish=2.2, bawal=2.0, jambal=1.8, tawes=1.6, nila=1.4, oldboot=2.5, papandermaga=4.0, botolkaca=2.0),
    'teluk': dict(waderpari=3.2, paray=3.2, beunteur=3.0, sepatsiam=2.8, genggehek=2.8, tambakan=2.4, moonperch=1.8, kepitingrawa=2.0, ikankaca=1.6, lukas=2.6, oldboot=4.0, kaleng=4.0, botolkaca=4.0, jaringsobek=4.0, rantaikarat=4.0, papandermaga=0.5),
    'tanjung': dict(toman=2.2, gabusraja=2.2, jambal=2.2, sidatcahaya=1.6, hampalaraja=1.6, kaleng=0.2, oldboot=0.2, botolkaca=0.2, jaringsobek=0.2, rantaikarat=0.2, papandermaga=0.2),
    'muara': dict(patin=2.0, lais=3.0, baung=2.8, kelabau=2.6, tengadak=2.2, gurame=2.2, keting=2.0, nilem=2.2, kaleng=2.5, botolkaca=2.5, jaringsobek=2.5, oldboot=1.5),
    'sungai': dict(sidatmuda=3.4, betikapi=3.2, udanggalah=3.0, ikankaca=3.0, moonperch=2.8, sili=2.6, betutu=2.4, baung=2.2, keting=2.0, kepitingrawa=1.6, lele=1.2, gabus=1.0, bader=2.4, jaringsobek=2.5, botolkaca=2.5, kaleng=2.0, oldboot=1.5),
    'rawa': dict(lelebulan=3.4, gabusraja=3.0, toman=2.4, betutu=2.2, sili=2.0, baung=2.2, kepitingrawa=2.4, jaringsobek=2.5, oldboot=2.5, rantaikarat=2.0, kaleng=1.5),
    'lubuk': dict(sidatcahaya=1.8, kaleng=0.15, oldboot=0.15),
}
JUNK_WEIGHT = [4.0, 4.0, 3.2, 3.2]

# ------------------------------------------------------------------ gear V2: data saat ini vs usulan
RODS_CURRENT = [
    dict(level=0, id='bambu', label='Joran Bambu', cost=0, waitMul=1.00, sizeBias=0.00, strength=1.10, shockAbsorb=0.18),
    dict(level=1, id='serat', label='Joran Serat', cost=90, waitMul=0.90, sizeBias=0.04, strength=1.62, shockAbsorb=0.28),
    dict(level=2, id='danau', label='Joran Danau', cost=220, waitMul=0.82, sizeBias=0.08, strength=2.30, shockAbsorb=0.38),
]
RODS_PROPOSED = [
    dict(level=0, id='bambu', label='Joran Bambu', cost=0, waitMul=1.00, sizeBias=0.00, strength=1.10, shockAbsorb=0.18),
    dict(level=1, id='serat', label='Joran Serat', cost=700, waitMul=0.86, sizeBias=0.05, strength=1.62, shockAbsorb=0.28),
    dict(level=2, id='danau', label='Joran Danau', cost=2800, waitMul=0.74, sizeBias=0.10, strength=2.30, shockAbsorb=0.38),
    dict(level=3, id='senja', label='Joran Senja', cost=8500, waitMul=0.64, sizeBias=0.16, strength=2.95, shockAbsorb=0.48),
    dict(level=4, id='lembah', label='Joran Lembah', cost=19000, waitMul=0.55, sizeBias=0.22, strength=3.60, shockAbsorb=0.58),
]
LINES = [
    dict(level=0, id='nilon', label='Senar Nilon', cost=0, costNow=0, strength=1.00, elasticity=0.38, capacity=1.00, abrasionResist=0.42, slackGrace=0.00, failGrace=0.00),
    dict(level=1, id='kepang', label='Senar Kepang', cost=450, costNow=75, strength=1.52, elasticity=0.08, capacity=1.12, abrasionResist=0.72, slackGrace=0.45, failGrace=0.04),
    dict(level=2, id='danau', label='Senar Danau', cost=1600, costNow=185, strength=2.18, elasticity=0.22, capacity=1.26, abrasionResist=0.90, slackGrace=0.90, failGrace=0.08),
]
HOOKS = [
    dict(level=0, id='biasa', label='Kail Biasa', cost=0, costNow=0, strength=0.98, cleanWindow=0.65, biteWindow=2.10),
    dict(level=1, id='tajam', label='Kail Tajam', cost=400, costNow=65, strength=1.42, cleanWindow=0.78, biteWindow=2.18),
    dict(level=2, id='lingkar', label='Kail Lingkar', cost=1400, costNow=170, strength=2.02, cleanWindow=0.90, biteWindow=2.28),
]
BAITS_NOW = [
    dict(id='cacing', label='Cacing Tanah', costNow=12, cost=24, casts=6, hint='serbaguna · ikan tenang'),
    dict(id='serangga', label='Serangga Air', costNow=18, cost=18, casts=6, hint='ikan kecil · lincah'),
    dict(id='udang', label='Udang Sungai', costNow=26, cost=70, casts=5, hint='predator · ikan berat'),
    dict(id='kilau', label='Umpan Kilau', costNow=34, cost=96, casts=4, hint='langka · ikan aneh'),
]
SERVICE_NOW = 'repairCost = ceil(rodBase×sisa/100 + lineBase×sisa/100 + hookBase×sisa/100); rodBase=max(18, 0,28×harga joran), lineBase=max(12, 0,25×harga senar), hookBase=max(8, 0,22×harga kail)'
SERVICE_PROPOSED = dict(cap=2000, note='rumus sama, harga dasar ikut harga baru, total per servis dibatasi maksimal 2.000 koin')

# ------------------------------------------------------------------ usulan ekonomi lain
CROPS = {
    'cabai': dict(label='Cabai', seedNow=7, sellNow=19, seed=28, sell=76, growMul=2/3, cycleSeconds=200, profit=48, profitPerMin=14.4),
    'jagung': dict(label='Jagung', seedNow=8, sellNow=22, seed=32, sell=88, growMul=2/3, cycleSeconds=200, profit=56, profitPerMin=16.8),
    'tomat': dict(label='Tomat', seedNow=10, sellNow=26, seed=40, sell=112, growMul=1.0, cycleSeconds=300, profit=72, profitPerMin=14.4),
    'kacangpanjang': dict(label='Kacang Panjang', seedNow=12, sellNow=32, seed=48, sell=132, growMul=1.0, cycleSeconds=300, profit=84, profitPerMin=16.8),
    'terong': dict(label='Terong', seedNow=13, sellNow=34, seed=52, sell=136, growMul=1.0, cycleSeconds=300, profit=84, profitPerMin=16.8),
    'labu': dict(label='Labu', seedNow=16, sellNow=44, seed=64, sell=176, growMul=4/3, cycleSeconds=400, profit=112, profitPerMin=16.8),
}
ECONOMY = dict(koin_awal_now=30, koin_awal=90, bibit_awal={'tomat': 3, 'jagung': 2}, petak_kebun=12,
               bibit_darurat='Bila semua bibit 0 dan koin < 28: papan bibit memberi 2 bibit Cabai gratis (1x per hari).')
REQUESTS = dict(per_hari=3, poin_ikan=20, poin_panen=20, poin_kualitas_bagus=30, poin_kualitas_langka=45, poin_tempat=25,
                bonus_semua_selesai=dict(poin=25, umpan='1 bungkus Udang Sungai (5 lempar)'),
                formula_koin=dict(ikan='round(1,6 * nilai_dasar) + 12', panen='round(1,5 * harga_jual * jumlah) + 10', kualitas_bagus=160, kualitas_langka=320, tempat=140),
                jumlah_panen='1 bila harga_jual >= 120, selain itu 2')
MILESTONES = dict(
    spesies=[
        dict(spesies=1, koin=50, umpan='-', gelar='Pemancing Baru'),
        dict(spesies=5, koin=150, umpan='1 bungkus Cacing Tanah (6 lempar)', gelar='Pengenal Air'),
        dict(spesies=10, koin=350, umpan='-', gelar='Penjaga Dermaga'),
        dict(spesies=20, koin=800, umpan='1 bungkus Serangga Air (6 lempar)', gelar='Pencari Arus'),
        dict(spesies=35, koin=1500, umpan='1 bungkus Udang Sungai (5 lempar)', gelar='Pembaca Danau'),
        dict(spesies=50, koin=2500, umpan='1 bungkus Umpan Kilau (4 lempar)', gelar='Penjelajah Empat Rasa'),
        dict(spesies=65, koin=4000, umpan='1 bungkus Umpan Kilau (4 lempar)', gelar='Pemburu Senja'),
        dict(spesies=80, koin=8000, umpan='-', gelar='Legenda Lembah'),
    ],
    grade={'bagus': [(10, 200), (40, 800), (80, 2000)], 'langka': [(5, 300), (25, 1200), (60, 3000)], 'epik': [(3, 500), (15, 2000), (40, 5000)],
           'legendaris': [(1, 800), (5, 3000), (15, 8000)], 'mitos': [(1, 1500), (5, 6000), (20, 15000)], 'mulus': [(10, 300), (40, 1200), (80, 3000)]},
)
RESTORATION = [
    dict(tahap=1, id='lapak_ramai', label='Lapak Ramai', poin=100, reward='Diskon 10% semua pembelian di kios pancing (joran, senar, kail, umpan) dan papan bibit; harga baru = max(1, round(harga x 0,9)).'),
    dict(tahap=2, id='dermaga_terang', label='Dermaga Terang', poin=400, reward='Pengali x1,25 untuk ikan bernilai dasar >= 70 di Dermaga Tua; lentera menyala di dermaga (visual).'),
    dict(tahap=3, id='kebun_berbunga', label='Kebun Berbunga', poin=1200, reward='Petak kebun 12 -> 16; bunga bermekaran di desa (visual).'),
    dict(tahap=4, id='lembah_pulih', label='Lembah Pulih', poin=3000, reward='Gelar room "Lembah Pulih"; lampion permanen; Pesta Raya saat Malam Lampion (bobot ikan bernilai >= 90 x1,5 di semua perairan selama senja).'),
]
FESTIVAL = dict(nama='Malam Lampion', hari_ke=7, jendela_waktu=[0.66, 0.86], ikan='ikanlentera', bobot_ikan_x=3.0, hadiah_koin_pesanan_x=1.5, poin_pesanan_tambahan=5)
ONBOARDING = [
    ('sapa_warga', 'Ngobrol dengan 1 warga'), ('lepas_kail', 'Lempar kail dan tangkap 1 ikan'), ('jual_keranjang', 'Jual hasil di keranjang desa'),
    ('beli_bibit', 'Beli 1 bibit di papan bibit'), ('tanam_siram', 'Tanam dan siram 1 petak'), ('baca_prasasti', 'Baca 1 prasasti atau catatan'),
]
DONATION_POIN_PER_KOIN = 0.1
DONATION_BUTTONS = [100, 500, 2000]

# ------------------------------------------------------------------ gaya tarik & umpan V2
NAMED = {'belut': 'mengendap', 'sidat': 'mengendap', 'lele': 'mengendap', 'patin': 'mengendap', 'baung': 'mengendap',
         'seluang': 'lincah', 'wader': 'lincah', 'teri': 'lincah', 'impun': 'lincah', 'japuh': 'lincah', 'selar': 'lincah',
         'betok': 'menggetar', 'sepat': 'menggetar', 'gabus': 'menggetar', 'toman': 'menggetar', 'keting': 'menggetar', 'sembilang': 'menggetar',
         'gurame': 'menyelam', 'tawes': 'menyelam', 'nila': 'menyelam', 'bawal': 'menyelam', 'kakap': 'menyelam', 'kerapu': 'menyelam',
         'tuna': 'lari', 'tenggiri': 'lari', 'layaran': 'lari', 'marlin': 'lari', 'tongkol': 'lari', 'cakalang': 'lari', 'barakuda': 'lari'}

def _fnv(s):
    h = 2166136261
    for ch in s:
        h ^= ord(ch); h = (h * 16777619) & 0xffffffff
    return h / 4294967296

def style_for(s):
    if s['id'] in NAMED: return NAMED[s['id']]
    h = _fnv(s['id']); big = s['max'] >= 60
    if s['fight'] >= 1.7 and big: return 'lari'
    if s['fight'] >= 1.3: return 'menyelam' if h < .5 else 'lari'
    if s['fight'] >= .95: return 'menggetar' if h < .55 else 'menyelam'
    if s['fight'] >= .6: return 'menggetar' if h < .5 else 'tenang'
    return 'lincah' if h < .6 else 'tenang'

def clamp01(x): return max(0.0, min(1.0, x))

def bait_w(bait, s):
    """Persis fungsi baitWeight() di shop.ts V2."""
    v = s['value']
    if v <= 6: return 0.55
    st = style_for(s)
    if bait == 'cacing':
        calm = st in ('tenang', 'menyelam'); ordinary = v < 90
        return 1 + (0.26 if calm else 0.08) + (0.08 if ordinary else -0.08)
    if bait == 'serangga':
        active = st in ('lincah', 'menggetar'); small = s['max'] <= 42
        return 0.82 + (0.42 if active else 0) + (0.24 if small else -0.08)
    if bait == 'udang':
        pred = st in ('mengendap', 'menyelam') or s['fight'] >= 1.45; big = s['max'] >= 45
        return 0.78 + (0.40 if pred else 0) + (0.28 if big else 0)
    if bait == 'kilau':
        rare = clamp01((v - 55) / 145); dramatic = st == 'lari' or s['fight'] >= 1.8
        return 0.72 + rare * 0.66 + (0.16 if dramatic else 0)
    return 1.0

def _surf(s): return s['max'] <= 42 and style_for(s) in ('lincah', 'menggetar')
def _curr(s, spot): return spot['current'] >= 0.45 and (style_for(s) in ('lari', 'menyelam') or s['fight'] >= 1.25)
def _deep(s): return min(1.0, s['max'] / 90.0)

# ------------------------------------------------------------------ mesin hitung
def phase_index(t):
    if t < 0.28: return 3
    if t < 0.45: return 0
    if t < 0.66: return 1
    if t < 0.86: return 2
    return 3

def nightness(t):
    p = phase_index(t)
    return 1.0 if p == 3 else 0.5 if p == 2 else 0.0

def grade_probs(luck):
    k = 1 + clamp01(luck) * 1.1
    ws = [g['weight'] * (k ** g['tier']) for g in GRADES]
    tot = sum(ws)
    return [w / tot for w in ws]

def ev_grade(grade, value, rod_bias=0.0):
    baseK = 1 - 0.25 * (1 - grade['sizeBias'])
    k = 1 - (1 - baseK) * (1 - rod_bias)
    return value * (0.6 + k * 0.9) * grade['valueMul']

def make_tables(proposed=True, junk_weight=None):
    sp = [dict(s) for s in SPECIES]
    spots = {k: dict(v, mult=dict(v['mult'])) for k, v in SPOTS.items()}
    dist = {k: dict(v, mult=dict(v['mult'])) for k, v in DISTRICTS.items()}
    if junk_weight is not None:
        for s in sp:
            if s['id'] in JUNK:
                s['w'] = list(junk_weight)
    if proposed:
        for d, add in DIST_ADD.items(): dist[d]['mult'].update(add)
        for s, add in SPOT_ADD.items(): spots[s]['mult'].update(add)
    return sp, spots, dist

TABLE_CURRENT = make_tables(False, None)
TABLE_NOW_JUNK4 = make_tables(False, JUNK_WEIGHT)
TABLE_PROPOSED = make_tables(True, JUNK_WEIGHT)

# feeding windows: (surfaceMul, currentMul, deepMul, preferredBait)
FEEDING = {
    'normal': dict(surfaceMul=1.0, currentMul=1.0, deepMul=1.0, pref=None, waitMul=1.0),
    'hatch': dict(surfaceMul=1.22, currentMul=1.02, deepMul=0.95, pref='serangga', waitMul=0.84),
    'drizzle': dict(surfaceMul=1.12, currentMul=1.06, deepMul=0.99, pref='cacing', waitMul=0.92),
    'runoff': dict(surfaceMul=0.96, currentMul=1.24, deepMul=1.04, pref='udang', waitMul=0.86),
    'deep-calm': dict(surfaceMul=0.92, currentMul=1.0, deepMul=1.14, pref='kilau', waitMul=1.02),
}

def weights(tables, pi, depth01, spot_id, district, season='semi', bait=None, feed='normal', rain=0.0):
    sp, spots, dist = tables
    spot = spots[spot_id]
    f = FEEDING[feed]
    out = []
    for s in sp:
        w = s['w'][pi]
        rarity = min(1, s['value'] / 120)
        w *= 1 + rarity * depth01 * 2.2
        if s['id'] in ('oldboot', 'kaleng'): w *= 1 - depth01 * 0.6
        w *= spot['mult'].get(s['id'], 1)
        if district: w *= dist[district]['mult'].get(s['id'], 1)
        se = SEASONS[season]; deep = _deep(s)
        w *= deep * se['deepBias'] + (1 - deep) * se['shallowBias']
        # weatherResponse(s, spot, rain)
        surf = _surf(s); cur = _curr(s, spot)
        if surf: w *= 1 + clamp01(rain) * 0.28
        if cur: w *= 1 + clamp01(rain) * 0.18
        if deep > 0.72 and clamp01(rain) > 0.65: w *= 0.96
        # feeding
        if surf: w *= f['surfaceMul']
        if cur: w *= f['currentMul']
        if deep > 0.68: w *= f['deepMul']
        if bait and f['pref'] == bait: w *= 1.10
        if bait: w *= bait_w(bait, s)
        out.append((s, w))
    return out

ENVS = [(SPOTS[s]['label'], s, None) for s in ('dermaga', 'teluk', 'tanjung', 'muara', 'sungai', 'rawa', 'lubuk')] + [
    ('Parit Benteng Lama', 'kolam', 'benteng'), ('Dermaga Neon', 'kolam', 'neon'), ('Kolam Rimbun Cahaya', 'kolam', 'rimbun')]

def ev(tables, spot_id, district, t, season='semi', from_shore=100, rod_bias=0.0, bait=None, feed='normal', quality=QUALITY_MUL, junk_factor=1.0, rain=0.0, override_junk=None):
    sp, spots, dist = tables
    spot = spots[spot_id]
    depth01 = clamp01(spot['depth'] + clamp01(from_shore / 200) * 0.45)
    pi = phase_index(t)
    luck = clamp01(depth01 * 0.5 + spot['depth'] * 0.3 + nightness(t) * 0.2)
    gp = grade_probs(luck)
    sw = weights(tables, pi, depth01, spot_id, district, season, bait, feed, rain)
    tot = sum(w * (override_junk.get(s['id'], 1.0) if override_junk and s['id'] in JUNK else 1.0) for s, w in sw)
    val = 0.0
    for s, w in sw:
        ww = w * (override_junk.get(s['id'], 1.0) if override_junk and s['id'] in JUNK else 1.0)
        e = sum(pg * ev_grade(g, s['value'], rod_bias) for g, pg in zip(GRADES, gp)) * quality
        val += ww / tot * e
    return val, luck

def best_by_species(tables):
    sp, spots, dist = tables
    best = {}
    for label, sid, did in ENVS:
        spot = spots[sid]; depth01 = clamp01(spot['depth'] + 0.225)
        for pi in range(4):
            for se in SEASONS:
                sw = weights(tables, pi, depth01, sid, did, se)
                tot = sum(w for _, w in sw)
                for s, w in sw:
                    p = w / tot
                    if s['id'] not in best or p > best[s['id']]['p']:
                        best[s['id']] = dict(p=p, env=label, phase=PHASES[pi], season=se, label=s['label'], value=s['value'])
    return best

def seconds_per_catch(spot_id, waitMul=1.0, biteMul_override=None, feed_wait=1.0, t_fixed=T_FIXED):
    b = SPOTS[spot_id]['biteMul'] if biteMul_override is None else biteMul_override
    return WAIT_AVG * waitMul * b * feed_wait + t_fixed

# ------------------------------------------------------------------ CSV & JSON
def fmt_boost(d):
    return '; '.join(f"{k}x{v:g}" for k, v in d.items() if v != 1) or '-'

def build_csv():
    best_c = best_by_species(TABLE_CURRENT)
    best_p = best_by_species(TABLE_PROPOSED)
    rows = []
    for s in SPECIES:
        sid = s['id']; cur = []; add = []
        for k, v in SPOTS.items():
            if k != 'kolam' and v['mult'].get(sid, 1) != 1: cur.append(f"{k}x{v['mult'][sid]:g}")
        for k, v in DISTRICTS.items():
            if v['mult'].get(sid, 1) != 1: cur.append(f"{k}x{v['mult'][sid]:g}")
        for k, v in SPOT_ADD.items():
            if v.get(sid, 1) != 1: add.append(f"{k}x{v[sid]:g}")
        for k, v in DIST_ADD.items():
            if v.get(sid, 1) != 1: add.append(f"{k}x{v[sid]:g}")
        if sid in JUNK: add.append('bobot dasar 1->4 (x3,2 malam)')
        bc, bp = best_c[sid], best_p[sid]
        rows.append(dict(
            id=sid, nama=s['label'], kategori=('temuan' if sid in JUNK else 'ikan'), nilai_dasar=s['value'], fase_puncak=PHASES[max(range(4), key=lambda i: s['w'][i])],
            habitat_utama_usulan=f"{bp['env']} ({bp['phase']}, {bp['season']})", boost_sekarang='; '.join(cur) if cur else '-',
            boost_usulan='; '.join(add) if add else '-', p_terbaik_sekarang=f"{bc['p']*100:.2f}", p_terbaik_usulan=f"{bp['p']*100:.2f}",
            perkiraan_lempar_usulan=round(1 / bp['p']),
            catatan=('sebelumnya tanpa pengali habitat' if (not cur and sid not in JUNK and add) else ''),
        ))
    rows.sort(key=lambda r: (0 if r['kategori'] == 'ikan' else 1, PHASES.index(r['fase_puncak']), -int(r['nilai_dasar'])))
    with open(os.path.join(DATA, 'matriks-habitat-86.csv'), 'w', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys())); w.writeheader(); w.writerows(rows)
    return rows

def build_json():
    data = dict(
        versi='2.0-draf', tanggal='2026-12-26', basis_repo=BASIS, status='usulan desain, belum dirakit dan belum diuji di build',
        asumsi_model=dict(kualitas_landing='rapi (x1,10)', waktu_tetap_per_tangkapan_detik=T_FIXED, waktu_tunggu_rata_detik=WAIT_AVG,
                          musim='semi', jarak_lempar_px=100, bait=None, feeding='normal', hujan=0.0),
        ekonomi=dict(koin_awal=ECONOMY['koin_awal'], bibit_awal=ECONOMY['bibit_awal'], petak_kebun=ECONOMY['petak_kebun'], bibit_darurat=ECONOMY['bibit_darurat'],
                     joran=RODS_PROPOSED, senar=LINES, kail=HOOKS, servis=SERVICE_PROPOSED, umpan=BAITS_NOW, tanaman=CROPS,
                     poin_lembah_per_koin=DONATION_POIN_PER_KOIN, donasi_koin=DONATION_BUTTONS),
        habitat=dict(tambahan_distrik=DIST_ADD, tambahan_spot=SPOT_ADD, bobot_temuan=JUNK_WEIGHT, spot_biteMul={k: v['biteMul'] for k, v in SPOTS.items() if k != 'kolam'},
                     temuan_dihitung_terpisah_dari_spesies=True),
        pesanan=REQUESTS, milestone=MILESTONES, pemulihan=RESTORATION, malam_lampion=FESTIVAL,
        onboarding=[dict(id=i, label=l) for i, l in ONBOARDING],
    )
    json.dump(data, open(os.path.join(DATA, 'parameter-desain.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=2)

# ------------------------------------------------------------------ cetak tabel
def cetak():
    print('== PELUANG GRADE ==')
    for l in (0, 0.25, 0.5, 0.75, 1.0):
        print(l, [round(x * 100, 2) for x in grade_probs(l)])
    print('\n== EV PER TANGKAPAN: SEKARANG (habitat lama, temuan bobot 1, rapi) ==')
    for label, sid, did in ENVS:
        v = [ev(TABLE_CURRENT, sid, did, t)[0] for t in (0.55, 0.76, 0.95)]
        print(f"{label:20s} {v[0]:6.1f} {v[1]:6.1f} {v[2]:6.1f}")
    print('\n== EV PER TANGKAPAN: USULAN (habitat baru, temuan bobot 4, rapi) ==')
    for label, sid, did in ENVS:
        v = [ev(TABLE_PROPOSED, sid, did, t)[0] for t in (0.55, 0.76, 0.95)]
        print(f"{label:20s} {v[0]:6.1f} {v[1]:6.1f} {v[2]:6.1f}")
    print('\n== KOIN/MENIT USULAN (rod0, rapi, tanpa umpan; dtk = 6,15*biteMul*waitMul + 13,85) ==')
    for label, sid, did in ENVS:
        sec = seconds_per_catch(sid); cpm = 60 / sec
        v = [ev(TABLE_PROPOSED, sid, did, t)[0] * cpm for t in (0.55, 0.76, 0.95)]
        print(f"{label:20s} {sec:5.2f}s {cpm:4.2f}/mnt  {v[0]:5.0f} {v[1]:5.0f} {v[2]:5.0f}")
    print('\n== JORAN USULAN ==')
    for r in RODS_PROPOSED:
        sec = seconds_per_catch('dermaga', r['waitMul']); sec_l = seconds_per_catch('lubuk', r['waitMul'])
        d = ev(TABLE_PROPOSED, 'dermaga', None, 0.95, rod_bias=r['sizeBias'])[0] * 60 / sec
        l = ev(TABLE_PROPOSED, 'lubuk', None, 0.95, rod_bias=r['sizeBias'])[0] * 60 / sec_l
        print(f"L{r['level']} {r['label']:13s} {r['cost']:6d} wait {r['waitMul']:.2f} size {r['sizeBias']:.2f} str {r['strength']:.2f} shock {r['shockAbsorb']:.2f} | {sec:5.2f}s | Dermaga {d:4.0f}/mnt Lubuk {l:4.0f}/mnt")
    print('\n== UMPAN V2: uplift EV & net per bungkus (harga usulan) ==')
    for sid in ('dermaga', 'teluk', 'tanjung', 'muara', 'sungai', 'rawa', 'lubuk'):
        for t, tag in ((0.55, 'siang'), (0.95, 'malam')):
            base = ev(TABLE_PROPOSED, sid, None, t)[0]; parts = []
            for b in BAITS_NOW:
                e = ev(TABLE_PROPOSED, sid, None, t, bait=b['id'])[0]
                net = b['casts'] * (e - base) - b['cost']
                parts.append(f"{b['id']} +{(e/base-1)*100:.1f}% net {net:+.0f} (harga {b['cost']})")
            if sid in ('dermaga', 'teluk', 'tanjung', 'lubuk'):
                print(f"{sid:8s} {tag:5s} EV {base:5.1f} | " + '; '.join(parts))
    print('\n== UMPAN: kondisi feeding (harga usulan) ==')
    for sid, t, feed, tag in (('dermaga', 0.36, 'hatch', 'Dermaga pagi hatch'), ('teluk', 0.36, 'hatch', 'Teluk pagi hatch'), ('muara', 0.55, 'runoff', 'Muara siang runoff (hujan .6)'), ('lubuk', 0.55, 'deep-calm', 'Lubuk siang deep-calm'), ('dermaga', 0.55, 'drizzle', 'Dermaga siang gerimis')):
        rain = 0.6 if feed == 'runoff' else 0.2 if feed == 'drizzle' else 0.0
        base = ev(TABLE_PROPOSED, sid, None, t, feed=feed, rain=rain)[0]; parts = []
        for b in BAITS_NOW:
            e = ev(TABLE_PROPOSED, sid, None, t, bait=b['id'], feed=feed, rain=rain)[0]
            parts.append(f"{b['id']} {(e/base-1)*100:+.1f}% net {b['casts']*(e-base)-b['cost']:+.0f}")
        print(f"{tag:30s} EV {base:5.1f} | " + '; '.join(parts))
    print('\n== TANAMAN ==')
    for k, c in CROPS.items():
        print(f"{c['label']:14s} now {c['seedNow']}/{c['sellNow']} -> usul {c['seed']}/{c['sell']} growMul {c['growMul']:.3f} siklus {c['cycleSeconds']}s laba {c['profit']} /mnt {c['profitPerMin']:.1f}")
    print('\n== RINGKASAN HABITAT ==')
    rows = list(csv.DictReader(open(os.path.join(DATA, 'matriks-habitat-86.csv'))))
    fish = [r for r in rows if r['kategori'] == 'ikan']; junk = [r for r in rows if r['kategori'] == 'temuan']
    import statistics as st
    print('ikan p terbaik sekarang min/median/maks:', min(float(r['p_terbaik_sekarang']) for r in fish), st.median(float(r['p_terbaik_sekarang']) for r in fish), max(float(r['p_terbaik_sekarang']) for r in fish))
    print('ikan p terbaik usulan min/median/maks:', min(float(r['p_terbaik_usulan']) for r in fish), st.median(float(r['p_terbaik_usulan']) for r in fish), max(float(r['p_terbaik_usulan']) for r in fish))
    print('total lempar 80 ikan:', sum(int(r['perkiraan_lempar_usulan']) for r in fish))
    print('temuan p terbaik:', {r['nama']: r['p_terbaik_usulan'] for r in junk})
    print('ikan tanpa pengali di repo:', sum(1 for r in fish if r['boost_sekarang'] == '-'))
    print('rumah terbaik:', Counter(r['habitat_utama_usulan'].split(' (')[0] for r in fish))

if __name__ == '__main__':
    rows = build_csv(); build_json()
    print(f"CSV: {len(rows)} baris; JSON: parameter-desain.json (basis {BASIS})")
    if '--cetak' in sys.argv: cetak()
