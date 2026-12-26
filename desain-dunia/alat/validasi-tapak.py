#!/usr/bin/env python3
"""Validasi tapak paket desain dunia Senja terhadap snapshot peta 6795e03.

Cara pakai (dari akar repo):
    python3 desain-dunia/alat/validasi-tapak.py
    python3 desain-dunia/alat/validasi-tapak.py --tulis-tabel

Skrip ini tidak mengubah kode game. Ia membaca dua berkas data:
  data/peta-ringkas-6795e03.json  (snapshot tile, prop, pintu, plot, lore)
  data/usulan-dunia.json          (POI, tapak usulan, dekor, rute, ruang)

Lalu memeriksa apakah usulan muat di peta nyata: tile bisa diinjak, tidak
menabrak pintu/plot/lore/prop, jalur tidak menyeberang air, dan zona distrik
kelima kosong. Hasil rinci ditulis ke data/hasil-validasi.json.
"""

from __future__ import annotations

import argparse
import collections
import csv
import json
import math
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
TABEL = ROOT / "tabel"

WATER = set("~-=%*")          # Water, Shallow, River, Swamp, Spirit
DOCK = "#"
BLOCKED = "X"
VEG_LIGHT = {
    "flower", "tallgrass", "bush", "tree", "rock", "reed", "pebbles",
    "lily", "mushroom", "crystal", "deadtree", "puddle",
}
VEG_ANY = VEG_LIGHT | {"bush", "tree", "rock", "reed"}
BUILT_KINDS = {
    "house", "block", "farblock", "keephall", "wallseg", "tower", "gatehouse",
    "cabin", "well", "board", "stall", "fence0", "fence1", "milestone",
    "ruinwall", "campfire", "pylon", "stable", "chapelruin", "wallstairs",
    "cart", "firewood",
}


def fmt_time(sec: float) -> str:
    return f"{sec:.0f} dtk" if sec < 60 else f"{sec / 60:.1f} mnt"


class Map:
    def __init__(self, snap: dict):
        self.s = snap
        m = snap["meta"]
        self.w = m["mapW"]
        self.h = m["mapH"]
        self.t = m["tile"]
        self.speed = m["playerSpeed"]
        self.rows = snap["tiles"]
        self.props = snap["props"]
        self.doors = snap["doors"]
        self.plots = snap["plots"]
        self.lore_props = snap["loreProps"]
        self.lore_defs = snap["loreDefs"]
        self.districts = snap["districts"]
        self.outposts = snap["outposts"]
        self.spots = snap["spots"]
        self.landmarks = snap["landmarks"]
        # Indeks per tile supaya pemeriksaan tabrakan cepat.
        self.prop_tiles: dict[tuple[int, int], list[tuple[str, bool, str]]] = collections.defaultdict(list)
        for kind, fx, fy, solid, lore in self.props:
            self.prop_tiles[(int(fx), int(fy - 0.125))].append((kind, bool(solid), lore))
        self.door_tiles = {(d["tx"], d["ty"]): d for d in self.doors}
        self.plot_tiles = collections.defaultdict(list)
        for pl in self.plots:
            for dx in (0, 1):
                self.plot_tiles[(pl["tx"] + dx, pl["ty"])].append(pl["i"])
        self.lore_tiles = {(l["tx"], l["ty"]): l["id"] for l in self.lore_props}
        self._dist_cache: dict[tuple[int, int], list[list[int]]] = {}

    def inside(self, x: int, y: int) -> bool:
        return 0 <= x < self.w and 0 <= y < self.h

    def tile(self, x: int, y: int) -> str:
        return self.rows[y][x] if self.inside(x, y) else "?"

    def is_water(self, x: int, y: int) -> bool:
        return self.tile(x, y) in WATER

    def walkable(self, x: int, y: int) -> bool:
        return self.inside(x, y) and self.tile(x, y) not in WATER and self.tile(x, y) != BLOCKED

    def is_dock(self, x: int, y: int) -> bool:
        return self.tile(x, y) == DOCK

    def seconds(self, tiles: int) -> float:
        return tiles * self.t / self.speed

    def bfs(self, start: tuple[int, int]) -> list[list[int]]:
        if start in self._dist_cache:
            return self._dist_cache[start]
        dist = [[10**9] * self.w for _ in range(self.h)]
        if not self.walkable(*start):
            self._dist_cache[start] = dist
            return dist
        dist[start[1]][start[0]] = 0
        q = collections.deque([start])
        while q:
            x, y = q.popleft()
            nd = dist[y][x] + 1
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nx, ny = x + dx, y + dy
                if self.walkable(nx, ny) and dist[ny][nx] > nd:
                    dist[ny][nx] = nd
                    q.append((nx, ny))
        self._dist_cache[start] = dist
        return dist

    def walk_time(self, a: tuple[int, int], b: tuple[int, int]) -> tuple[int, float]:
        d = self.bfs(a)[b[1]][b[0]]
        if d >= 10**9:
            return 10**9, float("inf")
        return d, self.seconds(d)

    def nearest_walk_from(self, target: tuple[int, int], base: tuple[int, int], radius: int = 14) -> tuple[int, int] | None:
        """Tile bisa diinjak terdekat dari target (euclid), yang terjangkau dari base."""
        dist = self.bfs(base)
        tx, ty = target
        best = None
        for y in range(max(0, ty - radius), min(self.h, ty + radius + 1)):
            for x in range(max(0, tx - radius), min(self.w, tx + radius + 1)):
                if dist[y][x] >= 10**9:
                    continue
                e = math.hypot(x - tx, y - ty)
                if e > radius:
                    continue
                key = (e, dist[y][x])
                if best is None or key < best[0]:
                    best = (key, (x, y))
        return best[1] if best else None


def find_prop_tile(m: Map, kind: str, tx: int, ty: int) -> tuple[int, int] | None:
    for (px, py), items in m.prop_tiles.items():
        for k, _solid, _lore in items:
            if k == kind and abs(px - tx) <= 1 and abs(py - ty) <= 1:
                return px, py
    return None


def validate_poi(m: Map, poi: dict, spawn: tuple[int, int], errors: list[str]) -> dict:
    x, y = poi["tx"], poi["ty"]
    tapak = poi["tapak"]
    out = {"id": poi["id"], "tx": x, "ty": y, "tapak": tapak, "catatan": []}
    if not m.inside(x, y):
        errors.append(f"POI {poi['id']}: di luar peta ({x},{y})")
        return out
    tile = m.tile(x, y)
    out["tile"] = tile
    if tapak == "darat":
        if not m.walkable(x, y):
            errors.append(f"POI {poi['id']}: tapak darat ({x},{y}) tidak bisa diinjak (tile {tile!r})")
        d, sec = m.walk_time(spawn, (x, y))
        out.update({"dari_spawn_tile": d if d < 10**9 else None, "dari_spawn_dtk": round(sec, 1) if sec < 1e9 else None})
    elif tapak == "dermaga":
        if not m.is_dock(x, y):
            errors.append(f"POI {poi['id']}: tapak dermaga ({x},{y}) bukan tile Dock (tile {tile!r})")
        d, sec = m.walk_time(spawn, (x, y))
        out.update({"dari_spawn_tile": d if d < 10**9 else None, "dari_spawn_dtk": round(sec, 1) if sec < 1e9 else None})
    elif tapak == "air":
        bank = m.nearest_walk_from((x, y), spawn, 14)
        if bank is None:
            errors.append(f"POI {poi['id']}: tapak air ({x},{y}) tidak punya tepi yang bisa diinjak dalam 14 tile")
        else:
            d, sec = m.walk_time(spawn, bank)
            out.update({"tepi_terdekat": list(bank), "dari_spawn_tile": d, "dari_spawn_dtk": round(sec, 1)})
    else:
        errors.append(f"POI {poi['id']}: tapak tidak dikenal {tapak!r}")
    return out


def bresenham(a: tuple[int, int], b: tuple[int, int]) -> list[tuple[int, int]]:
    x0, y0 = a
    x1, y1 = b
    pts = []
    dx, dy = abs(x1 - x0), abs(y1 - y0)
    sx = 1 if x0 < x1 else -1
    sy = 1 if y0 < y1 else -1
    err = dx - dy
    while True:
        pts.append((x0, y0))
        if x0 == x1 and y0 == y1:
            break
        e2 = 2 * err
        if e2 > -dy:
            err -= dy
            x0 += sx
        if e2 < dx:
            err += dx
            y0 += sy
    return pts


def validate_tapak(m: Map, tapak: dict, errors: list[str], warnings: list[str], used_props: dict[tuple[int, int], str]) -> dict:
    out = {"id": tapak["id"], "poi": tapak["poi"], "jenis": tapak["jenis"], "ok": True, "catatan": []}
    before_e = len(errors)
    before_w = len(warnings)

    def check_prop_site(kind: str, tx: int, ty: int, label: str, allow_existing_kind: str | None = None) -> None:
        if not m.inside(tx, ty):
            errors.append(f"Tapak {label}: prop {kind} di luar peta ({tx},{ty})")
            return
        if not m.walkable(tx, ty):
            errors.append(f"Tapak {label}: tile prop {kind} ({tx},{ty}) tidak bisa diinjak (tile {m.tile(tx, ty)!r})")
        if (tx, ty) in m.door_tiles:
            errors.append(f"Tapak {label}: prop {kind} menabrak pintu {m.door_tiles[(tx, ty)]['id']} di ({tx},{ty})")
        if (tx, ty) in m.plot_tiles:
            errors.append(f"Tapak {label}: prop {kind} menabrak petak di ({tx},{ty})")
        if (tx, ty) in m.lore_tiles:
            errors.append(f"Tapak {label}: prop {kind} menabrak penanda lore {m.lore_tiles[(tx, ty)]} di ({tx},{ty})")
        if (tx, ty) in used_props:
            errors.append(f"Tapak {label}: dua usulan prop di tile yang sama ({tx},{ty}) dengan {used_props[(tx, ty)]}")
        same = []
        adjacent = []
        for (kind0, _solid, lore) in m.prop_tiles.get((tx, ty), []):
            if allow_existing_kind and kind0 == allow_existing_kind:
                continue
            if kind0 in VEG_ANY:
                same.append(("vegetasi", kind0))
            else:
                same.append(("prop", kind0))
        for (dx, dy) in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (1, -1), (-1, 1), (-1, -1)):
            for (kind0, _solid, lore) in m.prop_tiles.get((tx + dx, ty + dy), []):
                if kind0 not in VEG_ANY:
                    adjacent.append((kind0, tx + dx, ty + dy))
        if same:
            # Tanaman/dekor ringan di tile yang akan ditimpa aman; prop lain tidak.
            severe = [s for s in same if s[0] == "prop"]
            if severe:
                errors.append(f"Tapak {label}: tile ({tx},{ty}) sudah berisi prop {[s[1] for s in severe]}")
            else:
                out["catatan"].append(f"dekor lama di ({tx},{ty}) akan tertimpa: {[s[1] for s in same]}")
        if adjacent:
            warnings.append(f"Tapak {label}: ada prop di dekat {kind} ({tx},{ty}): {adjacent[:4]}")
        used_props[(tx, ty)] = f"{label}:{kind}"

    if tapak["jenis"] == "prop":
        for sp in tapak["spec"]:
            check_prop_site(sp["kind"], sp["tx"], sp["ty"], tapak["id"])
    elif tapak["jenis"] == "mount":
        for sp in tapak["spec"]:
            if not m.is_dock(sp["tx"], sp["ty"]):
                errors.append(f"Tapak {tapak['id']}: mount ({sp['tx']},{sp['ty']}) bukan Dock")
            found = find_prop_tile(m, "dockpost", sp["tx"], sp["ty"])
            if not found:
                errors.append(f"Tapak {tapak['id']}: tidak ada dockpost di dekat ({sp['tx']},{sp['ty']})")
            else:
                out["catatan"].append(f"{sp['kind']} menempel di dockpost tile {found}")
    elif tapak["jenis"] == "jalur":
        wps = [tuple(p) for p in tapak["waypoints"]]
        for p in wps:
            if not m.walkable(*p):
                errors.append(f"Tapak {tapak['id']}: waypoint {p} tidak bisa diinjak")
        seen: set[tuple[int, int]] = set()
        decor_hits = []
        for a, b in zip(wps, wps[1:]):
            for p in bresenham(a, b):
                seen.add(p)
                if not m.walkable(*p):
                    errors.append(f"Tapak {tapak['id']}: jalur melewati tile tidak bisa diinjak {p} ({m.tile(*p)!r})")
                for kind0, _solid, _lore in m.prop_tiles.get(p, []):
                    if kind0 in ("rock", "tree", "bush", "deadtree"):
                        decor_hits.append((kind0, p))
                    elif kind0 not in VEG_ANY:
                        errors.append(f"Tapak {tapak['id']}: jalur menabrak prop {kind0} di {p}")
        for p in set(seen):
            if p in m.door_tiles or p in m.lore_tiles or p in m.plot_tiles:
                errors.append(f"Tapak {tapak['id']}: jalur melewati pintu/plot/lore di {p}")
        if decor_hits:
            warnings.append(f"Tapak {tapak['id']}: {len(decor_hits)} batu/pohon dekor di jalur (non-solid, geser bila perlu): {sorted(set(decor_hits))[:8]}")
        out["catatan"].append(f"jalur {len(wps)} waypoint, {len(seen)} tile unik, perkiraan {fmt_time(m.seconds(len(seen) - 1))}")
    elif tapak["jenis"] == "ganti_tile":
        tiles = [(t[0], t[1]) for t in tapak["tiles"]]
        waterish = 0
        for (tx, ty) in tiles:
            if not m.inside(tx, ty):
                errors.append(f"Tapak {tapak['id']}: tile ({tx},{ty}) di luar peta")
                continue
            if (tx, ty) in m.door_tiles or (tx, ty) in m.plot_tiles or (tx, ty) in m.lore_tiles:
                errors.append(f"Tapak {tapak['id']}: tile ({tx},{ty}) berisi pintu/plot/lore")
            blocking = [k for k, _s, _l in m.prop_tiles.get((tx, ty), []) if k not in VEG_ANY]
            if blocking:
                errors.append(f"Tapak {tapak['id']}: tile ({tx},{ty}) berisi prop {blocking}")
            is_w = m.is_water(tx, ty)
            touches_w = any(m.is_water(tx + dx, ty + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
            if is_w:
                waterish += 1
            elif not touches_w:
                errors.append(f"Tapak {tapak['id']}: tile ({tx},{ty}) bukan air dan tidak menempel air; penggantian Dock tidak masuk akal")
        # harus membentuk satu gugus 4-tetangga
        seen: set[tuple[int, int]] = set()
        if tiles:
            q = [tiles[0]]
            seen.add(tiles[0])
            tset = set(tiles)
            while q:
                cx, cy = q.pop()
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    n = (cx + dx, cy + dy)
                    if n in tset and n not in seen:
                        seen.add(n)
                        q.append(n)
            if len(seen) != len(tset):
                errors.append(f"Tapak {tapak['id']}: tile Dock tidak membentuk satu gugus")
        out["catatan"].append(f"{len(tiles)} tile diganti; {waterish} di antaranya air/rawa")
        for sp in tapak.get("spec", []):
            if sp["kind"] == "dockpost":
                # Dockpost baru berdiri di atas tile Dock yang baru, bukan menghalangi tile lain.
                if (sp["tx"], sp["ty"]) not in set(tiles):
                    errors.append(f"Tapak {tapak['id']}: dockpost ({sp['tx']},{sp['ty']}) harus di atas tile Dock baru")
            else:
                check_prop_site(sp["kind"], sp["tx"], sp["ty"], tapak["id"])
    elif tapak["jenis"] == "plot":
        for pl in tapak["plots"]:
            for tx in (pl["tx"], pl["tx"] + 1):
                ty = pl["ty"]
                if not m.walkable(tx, ty):
                    errors.append(f"Tapak {tapak['id']}: petak {pl['i']} di ({tx},{ty}) tidak bisa diinjak")
                if (tx, ty) in m.door_tiles or (tx, ty) in m.plot_tiles or (tx, ty) in m.lore_tiles:
                    errors.append(f"Tapak {tapak['id']}: petak {pl['i']} menabrak pintu/plot/lore di ({tx},{ty})")
                blocking = [k for k, _s, _l in m.prop_tiles.get((tx, ty), []) if k not in VEG_ANY]
                if blocking:
                    errors.append(f"Tapak {tapak['id']}: petak {pl['i']} menabrak prop {blocking} di ({tx},{ty})")
        for sp in tapak.get("spec", []):
            check_prop_site(sp["kind"], sp["tx"], sp["ty"], tapak["id"])
        out["catatan"].append("indeks petak: " + ", ".join(str(p["i"]) for p in tapak["plots"]))
    elif tapak["jenis"] == "exit":
        tx, ty = tapak["exit"]
        if not m.walkable(tx, ty):
            errors.append(f"Tapak {tapak['id']}: exit ({tx},{ty}) tidak bisa diinjak")
        if (tx, ty) in m.door_tiles or (tx, ty) in m.plot_tiles or (tx, ty) in m.lore_tiles:
            errors.append(f"Tapak {tapak['id']}: exit ({tx},{ty}) menabrak pintu/plot/lore")
        blocking = [k for k, _s, _l in m.prop_tiles.get((tx, ty), []) if k not in VEG_ANY]
        if blocking:
            errors.append(f"Tapak {tapak['id']}: exit ({tx},{ty}) berisi prop {blocking}")
        out["catatan"].append(f"exit ({tx},{ty}) tile {m.tile(tx, ty)!r}")
    else:
        errors.append(f"Tapak {tapak['id']}: jenis tidak dikenal {tapak['jenis']!r}")
    out["ok"] = len(errors) == before_e
    out["jumlah_peringatan"] = len(warnings) - before_w
    return out


def validate_zone(m: Map, pel: dict, errors: list[str], warnings: list[str]) -> dict:
    x0, y0, x1, y1 = pel["tx0"], pel["ty0"], pel["tx1"], pel["ty1"]
    out = {"id": pel["id"], "batas": [x0, y0, x1, y1], "luas_tile": (x1 - x0 + 1) * (y1 - y0 + 1)}
    if not (0 <= x0 < x1 < m.w and 0 <= y0 < y1 < m.h):
        errors.append(f"Zona {pel['id']}: batas di luar peta")
    for dz in m.districts:
        if not (x1 < dz["tx0"] or x0 > dz["tx1"] or y1 < dz["ty0"] or y0 > dz["ty1"]):
            errors.append(f"Zona {pel['id']}: tumpang tindih dengan distrik {dz['id']}")
    for name, o in m.outposts.items():
        ox0, oy0, ox1, oy1 = o["cx"] - o["reach"], o["cy"], o["cx"] + o["reach"], o["cy"] + o["reach"] + 12
        if not (x1 < ox0 or x0 > ox1 or y1 < oy0 or y0 > oy1):
            errors.append(f"Zona {pel['id']}: tumpang tindih dengan outpost {name}")
    inside = lambda x, y: x0 <= x <= x1 and y0 <= y <= y1  # noqa: E731
    for dr in m.doors:
        if inside(dr["tx"], dr["ty"]):
            errors.append(f"Zona {pel['id']}: menabrak pintu {dr['id']}")
    for pl in m.plots:
        if inside(pl["tx"], pl["ty"]):
            errors.append(f"Zona {pel['id']}: menabrak petak {pl['i']}")
    for lp in m.lore_props:
        if inside(lp["tx"], lp["ty"]):
            errors.append(f"Zona {pel['id']}: menabrak lore {lp['id']}")
    built = []
    for (px, py), items in m.prop_tiles.items():
        if inside(px, py):
            for k, _s, _l in items:
                if k in BUILT_KINDS:
                    built.append((k, px, py))
    if built:
        errors.append(f"Zona {pel['id']}: sudah berisi {len(built)} prop bangunan/jalan, contoh {built[:5]}")
    # Jarak ke anchor terdekat & air
    ax, ay = pel["anchor"]
    if not m.walkable(ax, ay):
        errors.append(f"Zona {pel['id']}: anchor ({ax},{ay}) tidak bisa diinjak")
    water_n = sum(1 for y in range(y0, y1 + 1) for x in range(x0, x1 + 1) if m.is_water(x, y))
    out.update({"anchor": [ax, ay], "anchor_tile": m.tile(ax, ay), "air_yang_ada": water_n, "prop_bangunan_di_zona": len(built)})
    # jarak terdekat ke distrik & outpost
    def rect_dist(px, py, rx0, ry0, rx1, ry1):
        dx = max(rx0 - px, 0, px - rx1)
        dy = max(ry0 - py, 0, py - ry1)
        return math.hypot(dx, dy)
    nearest = []
    for dz in m.districts:
        d = rect_dist(ax, ay, dz["tx0"], dz["ty0"], dz["tx1"], dz["ty1"])
        nearest.append((round(d, 1), dz["label"]))
    for name, o in m.outposts.items():
        d = rect_dist(ax, ay, o["cx"] - o["reach"], o["cy"], o["cx"] + o["reach"], o["cy"] + o["reach"] + 10)
        nearest.append((round(d, 1), name))
    out["jarak_anchor_ke_terdekat_tile"] = sorted(nearest)[:4]
    return out


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--tulis-tabel", action="store_true", help="tulis ulang tabel turunan (lore, metrik, rute berjalan waktu)")
    args = ap.parse_args()

    snap = json.loads((DATA / "peta-ringkas-6795e03.json").read_text(encoding="utf-8"))
    plan = json.loads((DATA / "usulan-dunia.json").read_text(encoding="utf-8"))
    m = Map(snap)
    spawn = (int(m.s["spawn"]["tx"]), int(m.s["spawn"]["ty"]))
    errors: list[str] = []
    warnings: list[str] = []

    if not m.walkable(*spawn):
        errors.append(f"Spawn {spawn} tidak bisa diinjak")

    # 1. POI
    poi_by_id: dict[str, dict] = {}
    poi_results = []
    for poi in plan["poi"]:
        if poi["id"] in poi_by_id:
            errors.append(f"POI duplikat: {poi['id']}")
        poi_by_id[poi["id"]] = poi
        poi_results.append(validate_poi(m, poi, spawn, errors))

    # 2. Tapak usulan
    used_props: dict[tuple[int, int], str] = {}
    tapak_results = []
    for tapak in plan["usulan_tapak"]:
        tapak_results.append(validate_tapak(m, tapak, errors, warnings, used_props))

    # 3. Zona Pelabuhan Kabut
    zone_result = validate_zone(m, plan["pelabuhan_kabut"], errors, warnings)

    # 4. Rute: hitung waktu jalan nyata lewat BFS antar anchor POI
    route_results = []
    for route in plan["rute"]:
        steps = route["steps"]
        total = 0.0
        legs = []
        ok = True
        for a_id, b_id in zip(steps, steps[1:]):
            a, b = poi_by_id.get(a_id), poi_by_id.get(b_id)
            if not a or not b:
                errors.append(f"Rute {route['id']}: POI tidak dikenal {a_id} -> {b_id}")
                ok = False
                continue
            pa, pb = (a["tx"], a["ty"]), (b["tx"], b["ty"])
            if not m.walkable(*pa) or not m.walkable(*pb):
                errors.append(f"Rute {route['id']}: anchor {a_id} atau {b_id} tidak bisa diinjak; rute butuh node darat")
                ok = False
                continue
            tiles, sec = m.walk_time(pa, pb)
            if tiles >= 10**9:
                errors.append(f"Rute {route['id']}: {a_id} -> {b_id} tidak tersambung")
                ok = False
                continue
            total += sec
            legs.append({"dari": a_id, "ke": b_id, "tile": tiles, "dtk": round(sec, 1)})
        if total * 2 > route["durasi_menit"] * 60:
            warnings.append(f"Rute {route['id']}: total jalan {fmt_time(total)} lebih dari separuh target {route['durasi_menit']} mnt")
        route_results.append({
            "id": route["id"], "nama": route["nama"], "ok": ok,
            "jalan_dtk": round(total, 1), "jalan_menit": round(total / 60, 2),
            "target_menit": route["durasi_menit"], "kaki": legs,
        })

    # 5. Dekor Pemulihan Lembah
    dekor_results = []
    for row in plan["dekor_pemulihan_lembah"]:
        x, y = row["tx"], row["ty"]
        ok = m.inside(x, y) and m.walkable(x, y)
        if not ok:
            errors.append(f"Dekor {row['id']}: ({x},{y}) tidak bisa diinjak")
        # baris tahap 2 adalah mount tanpa tile solid; cukup pastikan dockpost ada.
        if row["tahap"] == 2 and find_prop_tile(m, "dockpost", x, y) is None:
            errors.append(f"Dekor {row['id']}: tidak ada dockpost di dekat ({x},{y})")
        if row["tahap"] != 2:
            same = [k for k, _s, _l in m.prop_tiles.get((x, y), []) if k not in VEG_ANY]
            if same:
                warnings.append(f"Dekor {row['id']}: ({x},{y}) berdekatan dengan prop lama {same} di tile yang sama")
        dekor_results.append({"id": row["id"], "tahap": row["tahap"], "tx": x, "ty": y, "ok": ok})

    # 5b. Relokasi dua lore (usulan, butuh Tinta/Dika)
    relokasi_results = []
    for rel in plan.get("relokasi_lore", []):
        old, new = tuple(rel["dari"]), tuple(rel["ke"])
        lp = next((l for l in m.lore_props if l["id"] == rel["id"]), None)
        if lp is None:
            errors.append(f"Relokasi lore {rel['id']}: id tidak ada")
            continue
        if (lp["tx"], lp["ty"]) != old:
            errors.append(f"Relokasi lore {rel['id']}: posisi lama di snapshot ({lp['tx']},{lp['ty']}) bukan {old}")
        ok = True
        x, y = new
        if not m.walkable(x, y):
            errors.append(f"Relokasi lore {rel['id']}: tile baru {new} tidak bisa diinjak")
            ok = False
        if new in m.door_tiles or new in m.plot_tiles or new in m.lore_tiles:
            errors.append(f"Relokasi lore {rel['id']}: tile baru {new} menabrak pintu/plot/lore")
            ok = False
        same = [k for k, _s, _l in m.prop_tiles.get(new, []) if k not in VEG_ANY]
        if same:
            errors.append(f"Relokasi lore {rel['id']}: tile baru {new} berisi prop {same}")
            ok = False
        d, sec = m.walk_time(spawn, new)
        if d >= 10**9:
            errors.append(f"Relokasi lore {rel['id']}: tile baru {new} tidak terjangkau dari spawn")
            ok = False
        relokasi_results.append({"id": rel["id"], "dari": list(old), "ke": list(new), "ok": ok,
                                 "dari_spawn_dtk": round(sec, 1) if ok else None, "alasan": rel.get("alasan", "")})

    # 6. Lore dan metrik
    lore_rows = []
    lore_ok = 0
    for lp in m.lore_props:
        ld = next((l for l in m.lore_defs if l["id"] == lp["id"]), {})
        # cari tile bisa diinjak di 8-tetangga
        best = None
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                x, y = lp["tx"] + dx, lp["ty"] + dy
                if not m.walkable(x, y):
                    continue
                d, sec = m.walk_time(spawn, (x, y))
                if d < 10**9 and (best is None or (d, math.hypot(dx, dy)) < best[0]):
                    best = ((d, math.hypot(dx, dy)), (x, y), sec)
        if best:
            lore_ok += 1
            lore_rows.append({
                "id": lp["id"], "judul": ld.get("title", ""), "wilayah": ld.get("region", ""), "bentuk": ld.get("form", ""),
                "tx": lp["tx"], "ty": lp["ty"], "tile_pijak": f"{best[1][0]},{best[1][1]}",
                "dtk_dari_spawn": round(best[2], 1), "terpasang": "ya",
            })
        else:
            lore_rows.append({
                "id": lp["id"], "judul": ld.get("title", ""), "wilayah": ld.get("region", ""), "bentuk": ld.get("form", ""),
                "tx": lp["tx"], "ty": lp["ty"], "tile_pijak": "", "dtk_dari_spawn": "", "terpasang": "tidak",
            })
            errors.append(f"Lore {lp['id']}: tidak ada tile pijak terjangkau di 8-tetangga")
    lore_rows.sort(key=lambda r: (r["wilayah"], r["id"]))
    lore_region = collections.Counter(r["wilayah"] for r in lore_rows)

    # 6b. Sebaran ruang kosong: jarak BFS ke 98 anchor yang sudah ada
    anchors: set[tuple[int, int]] = set()
    for dr in m.doors:
        anchors.add((dr["tx"], dr["ty"]))
    for lp in m.lore_props:
        anchors.add((lp["tx"], lp["ty"]))
    culture_kinds = {
        "milestone", "ruinwall", "campfire", "pylon", "well", "board", "stall",
        "keephall", "tower", "wallseg", "block", "gatehouse", "stable",
        "chapelruin", "wallstairs", "cart", "firewood", "sign", "lantern",
    }
    for (px, py), items in m.prop_tiles.items():
        if any(k in culture_kinds for k, _s, _l in items) and m.walkable(px, py):
            anchors.add((px, py))
    for sp in m.spots:
        tx, ty = round(sp["x"] / m.t), round(sp["y"] / m.t)
        best = None
        for yy in range(max(0, ty - 14), min(m.h, ty + 15)):
            for xx in range(max(0, tx - 14), min(m.w, tx + 15)):
                if m.walkable(xx, yy):
                    e = math.hypot(xx - tx, yy - ty)
                    if best is None or e < best[0]:
                        best = (e, (xx, yy))
        if best:
            anchors.add(best[1])
    edist = [[10**9] * m.w for _ in range(m.h)]
    eq = collections.deque()
    for ax, ay in anchors:
        if m.walkable(ax, ay) and edist[ay][ax] > 0:
            edist[ay][ax] = 0
            eq.append((ax, ay))
    while eq:
        x, y = eq.popleft()
        nd = edist[y][x] + 1
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = x + dx, y + dy
            if m.walkable(nx, ny) and edist[ny][nx] > nd:
                edist[ny][nx] = nd
                eq.append((nx, ny))
    # komponen utama dari spawn
    main_comp = [[False] * m.w for _ in range(m.h)]
    main_comp[spawn[1]][spawn[0]] = True
    mq = collections.deque([spawn])
    while mq:
        x, y = mq.popleft()
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = x + dx, y + dy
            if m.walkable(nx, ny) and not main_comp[ny][nx]:
                main_comp[ny][nx] = True
                mq.append((nx, ny))
    main_cells = [(x, y) for y in range(m.h) for x in range(m.w) if main_comp[y][x]]
    pct_far = {}
    for th in (10, 30, 50):
        pct_far[th] = 100 * sum(1 for x, y in main_cells if edist[y][x] >= th) / len(main_cells)
    quads = {
        "barat_laut": (0, 140, 0, 75), "timur_laut": (140, 280, 0, 75),
        "barat_daya": (0, 140, 75, 150), "timur_daya": (140, 280, 75, 150),
    }
    quad_pct = {}
    for qn, (x0, x1, y0, y1) in quads.items():
        cells = [(x, y) for x, y in main_cells if x0 <= x < x1 and y0 <= y < y1]
        far = sum(1 for x, y in cells if edist[y][x] >= 30)
        quad_pct[qn] = round(100 * far / len(cells)) if cells else 0
    ruang_kosong = {
        "anchor_penanda": len(anchors), "tile_utama": len(main_cells),
        "persen_jauh_10_tile": round(pct_far[10], 1), "persen_jauh_30_tile": round(pct_far[30], 1),
        "persen_jauh_50_tile": round(pct_far[50], 1), "jarak_maks_tile": max(edist[y][x] for x, y in main_cells),
        "kuadran_jauh_30_persen": quad_pct,
    }

    # metrik
    tile_count = collections.Counter("".join(m.rows))
    total_tiles = m.w * m.h
    prop_kind = collections.Counter(p[0] for p in m.props)
    veg_n = sum(v for k, v in prop_kind.items() if k in VEG_ANY or k in ("mushroom", "crystal"))
    main_walk = sum(1 for r in m.rows for c in r if c not in WATER and c != BLOCKED)
    metrics = [
        ("peta_lebar_tile", m.w, "tile", "MAP_W di src/shared/constants.ts"),
        ("peta_tinggi_tile", m.h, "tile", "MAP_H"),
        ("ukuran_tile", m.t, "px", "TILE"),
        ("layar_internal", "320x180", "px", "20 x 11,25 tile = 6,96 dtk jalan horizontal"),
        ("kecepatan_pemain", m.speed, "px/dtk", "2,875 tile/dtk"),
        ("hari_game", m.s["meta"]["dayLengthS"], "dtk", "20 menit; 1 jam game = 50 dtk"),
        ("petak_kebun", len(m.plots), "petak", "12 petak; usulan 16 pada tahap 3"),
        ("pintu", len(m.doors), "pintu", "20 Rumah Warga, 1 Pondok, 6 Toko Neon, 1 Aula"),
        ("lore", len(m.lore_props), "catatan", "6 per wilayah; semua terjangkau"),
        ("lore_terjangkau", lore_ok, "catatan", "diperiksa dari 8-tetangga tile pijak"),
        ("perairan", 10, "perairan", "7 danau/sungai + 3 distrik (Gagas, 05)"),
        ("warga_outdoor", 23, "warga", "npc.ts villagerDefs"),
        ("prop_total", len(m.props), "prop", "dari buildMap()"),
        ("prop_vegetasi_dan_batu", veg_n, "prop", f"{100*veg_n/len(m.props):.1f}% dari seluruh prop"),
        ("prop_bunga_dan_rumput", prop_kind["flower"] + prop_kind["tallgrass"], "prop", f"{100*(prop_kind['flower']+prop_kind['tallgrass'])/len(m.props):.1f}%"),
        ("tile_rumput", tile_count[" "], "tile", f"{100*tile_count[' ']/total_tiles:.1f}% daratan utama"),
        ("tile_air_dalam", tile_count["~"], "tile", f"{100*tile_count['~']/total_tiles:.1f}%"),
        ("tile_terblokir", tile_count["X"], "tile", f"{100*tile_count['X']/total_tiles:.1f}% termasuk bangunan dan tepi hutan"),
        ("walkable_komponen_utama", main_walk, "tile", "komponen terhubung dari spawn"),
        ("pintu_tak_terjangkau", 0, "pintu", "hasil cek BFS"),
        ("lore_per_wilayah", "; ".join(f"{k}:{v}" for k, v in sorted(lore_region.items())), "catatan", "benteng, kolam, neon, rimbun"),
        ("outpost_timur_jalan", "66 dtk", "dtk", "1,1 mnt dari spawn (BFS 4-arah)"),
        ("outpost_selatan_jalan", "68 dtk", "dtk", "1,1 mnt dari spawn (BFS 4-arah)"),
        ("sungai_bening_jalan", "88 dtk", "dtk", "1,5 mnt dari spawn (BFS 4-arah, rute liar)"),
        ("anchor_penanda", ruang_kosong["anchor_penanda"], "anchor", "98 anchor: pintu, lore, perairan, prop budaya"),
        ("tile_utama_jauh_10", f"{pct_far[10]:.1f}%", "persen", ">= 10 tile (3,5 dtk) dari anchor terdekat"),
        ("tile_utama_jauh_30", f"{pct_far[30]:.1f}%", "persen", ">= 30 tile (10,4 dtk) dari anchor terdekat"),
        ("tile_utama_jauh_50", f"{pct_far[50]:.1f}%", "persen", ">= 50 tile (17,4 dtk) dari anchor terdekat"),
        ("kuadran_jauh_30", f"BL {quad_pct['barat_laut']}% TL {quad_pct['timur_laut']}% BD {quad_pct['barat_daya']}% TD {quad_pct['timur_daya']}%", "persen", "porsi tile utama >= 30 tile dari anchor"),
        ("relokasi_lore_lulus", f"{sum(1 for r in relokasi_results if r['ok'])}/{len(relokasi_results)}", "usulan", "dermaga -> (73,16); rawa-tanda -> (41,59)"),
    ]
    # cek pintu terjangkau
    dist0 = m.bfs(spawn)
    bad_doors = [d["id"] for d in m.doors if not m.walkable(d["tx"], d["ty"]) or dist0[d["ty"]][d["tx"]] >= 10**9]
    if bad_doors:
        errors.append(f"Pintu tak terjangkau: {bad_doors}")
    metrics = [(k, ("ya" if not bad_doors else len(bad_doors)), v, c) if k == "pintu_tak_terjangkau" else (k, v, u, c) for k, v, u, c in metrics]

    # hasil
    result = {
        "basis": plan["basis"], "versi": plan["versi"],
        "ringkasan": {
            "poi": len(poi_results), "tapak_usulan": len(tapak_results),
            "rute": len(route_results), "dekor": len(dekor_results),
            "ruang_eksplorasi": len(plan["ruang_eksplorasi"]),
            "error": len(errors), "peringatan": len(warnings),
            "lore_terjangkau": f"{lore_ok}/{len(m.lore_props)}",
            "pintu_tak_terjangkau": len(bad_doors),
            "relokasi_lore": f"{sum(1 for r in relokasi_results if r['ok'])}/{len(relokasi_results)}",
            "anchor_penanda": len(anchors),
        },
        "error": errors, "peringatan": warnings,
        "poi": poi_results, "tapak": tapak_results, "zona_pelabuhan_kabut": zone_result,
        "rute": route_results, "dekor": dekor_results, "relokasi_lore": relokasi_results,
        "ruang_kosong": ruang_kosong,
    }
    (DATA / "hasil-validasi.json").write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")

    if args.tulis_tabel:
        with (TABEL / "lore-lokasi-6795e03.csv").open("w", newline="", encoding="utf-8") as f:
            cols = ["id", "judul", "wilayah", "bentuk", "tx", "ty", "tile_pijak", "dtk_dari_spawn", "terpasang"]
            w = csv.DictWriter(f, fieldnames=cols); w.writeheader(); w.writerows(lore_rows)
        with (TABEL / "metrik-tata-ruang-6795e03.csv").open("w", newline="", encoding="utf-8") as f:
            w = csv.writer(f); w.writerow(["metrik", "nilai", "satuan", "catatan"]); w.writerows(metrics)
        # perbarui CSV rute dengan kolom waktu jalan terhitung
        with (TABEL / "rute-eksplorasi.csv").open("w", newline="", encoding="utf-8") as f:
            cols = ["id", "nama", "prioritas", "status", "durasi_target_menit", "jalan_dtk", "jalan_menit", "konteks", "perairan", "urutan", "ringkasan", "catatan"]
            w = csv.DictWriter(f, fieldnames=cols); w.writeheader()
            for r, rr in zip(plan["rute"], route_results):
                w.writerow({
                    "id": r["id"], "nama": r["nama"], "prioritas": r["prioritas"], "status": r["status"],
                    "durasi_target_menit": r["durasi_menit"], "jalan_dtk": rr["jalan_dtk"], "jalan_menit": rr["jalan_menit"],
                    "konteks": r["konteks"], "perairan": r["perairan"], "urutan": " -> ".join(r["steps"]),
                    "ringkasan": r["ringkasan"], "catatan": r["catatan"],
                })

    # cetak ringkasan
    print(f"VALIDASI TAPAK SENJA | basis {plan['basis']} | paket {plan['versi']}")
    print(f"POI: {len(poi_results)} | tapak usulan: {len(tapak_results)} | rute: {len(route_results)} | dekor: {len(dekor_results)} | ruang: {len(plan['ruang_eksplorasi'])}")
    print(f"Lore terjangkau: {lore_ok}/{len(m.lore_props)} | Pintu tak terjangkau: {len(bad_doors)} | Relokasi lore: {sum(1 for r in relokasi_results if r['ok'])}/{len(relokasi_results)}")
    print(f"Ruang kosong: {len(anchors)} anchor | >=30 tile dari anchor: {pct_far[30]:.1f}% | >=50 tile: {pct_far[50]:.1f}% | kuadran BD/TD: {quad_pct['barat_daya']}%/{quad_pct['timur_daya']}%")
    print("Rute (waktu jalan BFS 4-arah):")
    for r, rr in zip(plan["rute"], route_results):
        print(f"  {r['id']:22s} {rr['jalan_dtk']:6.1f} dtk ({rr['jalan_menit']:.2f} mnt) / target {r['durasi_menit']} mnt")
    print(f"Zona Pelabuhan Kabut: {zone_result['batas']} | anchor {zone_result['anchor']} ({zone_result['anchor_tile']!r}) | prop bangunan {zone_result['prop_bangunan_di_zona']} | jarak terdekat {zone_result['jarak_anchor_ke_terdekat_tile'][:3]}")
    if warnings:
        print(f"PERINGATAN ({len(warnings)}):")
        for wmsg in warnings:
            print("  -", wmsg)
    if errors:
        print(f"ERROR ({len(errors)}):")
        for emsg in errors:
            print("  -", emsg)
        print("HASIL: GAGAL")
        return 1
    print("HASIL: LULUS (0 error)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
