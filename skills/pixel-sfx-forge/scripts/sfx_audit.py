#!/usr/bin/env python3
"""Audit WAV sound effects with the Python standard library only.

Measures duration, peak/RMS dBFS, clipped samples, DC offset, onset attack time (to 50% peak), spectral
centroid, band energy and the share of energy at 400 Hz and above (roughly what a
phone speaker keeps).

Examples:
  python sfx_audit.py cue.wav --max-peak-dbfs -1 --min-speaker-share 40
  python sfx_audit.py *.wav --max-attack-ms 40 --min-centroid 250 --json
"""
from __future__ import annotations

import argparse
import cmath
import json
import math
import sys
import wave
from pathlib import Path

EPS = 1e-12


def struct_int16(data: bytes, n: int) -> list[int]:
    import struct
    return list(struct.unpack("<%dh" % n, data[:n * 2]))


def struct_int32(data: bytes, n: int) -> list[int]:
    import struct
    return list(struct.unpack("<%di" % n, data[:n * 4]))


def read_wav(path: Path) -> tuple[int, int, int, list[float]]:
    with wave.open(str(path), "rb") as w:
        channels = w.getnchannels()
        width = w.getsampwidth()
        rate = w.getframerate()
        frames = w.readframes(w.getnframes())
    if width == 1:
        vals = [(b - 128) / 128.0 for b in frames]
    elif width == 2:
        n = len(frames) // 2
        vals = [v / 32768.0 for v in struct_int16(frames, n)]
    elif width == 3:
        vals = []
        for i in range(0, len(frames) - 2, 3):
            b = frames[i] | (frames[i + 1] << 8) | (frames[i + 2] << 16)
            if b & 0x800000:
                b -= 0x1000000
            vals.append(b / 8388608.0)
    elif width == 4:
        n = len(frames) // 4
        vals = [v / 2147483648.0 for v in struct_int32(frames, n)]
    else:
        raise ValueError(f"unsupported sample width: {width}")
    if channels > 1:
        mono = [sum(vals[i:i + channels]) / channels for i in range(0, len(vals), channels)]
    else:
        mono = vals
    return rate, channels, width * 8, mono


def fft(a: list[complex]) -> None:
    n = len(a)
    j = 0
    for i in range(1, n):
        bit = n >> 1
        while j & bit:
            j ^= bit
            bit >>= 1
        j ^= bit
        if i < j:
            a[i], a[j] = a[j], a[i]
    length = 2
    while length <= n:
        ang = -2.0 * math.pi / length
        wlen = cmath.exp(1j * ang)
        half = length // 2
        for i in range(0, n, length):
            w = 1 + 0j
            for k in range(half):
                u = a[i + k]
                v = a[i + k + half] * w
                a[i + k] = u + v
                a[i + k + half] = u - v
                w *= wlen
        length <<= 1


def spectral_metrics(samples: list[float], rate: int) -> dict:
    size = 1024
    if len(samples) < size:
        size = 512 if len(samples) >= 512 else 256 if len(samples) >= 256 else 64
    hop = size // 2
    window = [0.5 - 0.5 * math.cos(2 * math.pi * i / (size - 1)) for i in range(size)]
    power = [0.0] * (size // 2 + 1)
    for start in range(0, max(1, len(samples) - size + 1), hop):
        chunk = samples[start:start + size]
        if len(chunk) < size:
            chunk = chunk + [0.0] * (size - len(chunk))
        buf = [complex(chunk[i] * window[i], 0.0) for i in range(size)]
        fft(buf)
        for k in range(size // 2 + 1):
            power[k] += (buf[k].real ** 2 + buf[k].imag ** 2)
    bands = {"sub_lt120": 0.0, "lowmid_120_400": 0.0, "mid_400_2000": 0.0, "high_ge2000": 0.0}
    total = sum(power) + EPS
    weighted = 0.0
    for k, p in enumerate(power):
        hz = k * rate / size
        weighted += hz * p
        if hz < 120:
            bands["sub_lt120"] += p
        elif hz < 400:
            bands["lowmid_120_400"] += p
        elif hz < 2000:
            bands["mid_400_2000"] += p
        else:
            bands["high_ge2000"] += p
    return {
        "bands_pct": {name: round(100.0 * value / total, 1) for name, value in bands.items()},
        "centroid_hz": round(weighted / total, 1),
    }


def attack_ms(samples: list[float], rate: int, peak: float) -> float:
    if peak <= 0:
        return 0.0
    threshold = peak * 0.5
    for i, v in enumerate(samples):
        if abs(v) >= threshold:
            return round(1000.0 * i / rate, 2)
    return round(1000.0 * len(samples) / rate, 2)


def audit(path: Path, args: argparse.Namespace) -> dict:
    rate, channels, bits, samples = read_wav(path)
    problems: list[str] = []
    if not samples:
        return {"file": str(path), "ok": False, "problems": ["empty WAV"]}
    peak = max(abs(v) for v in samples)
    rms = math.sqrt(sum(v * v for v in samples) / len(samples))
    peak_db = 20.0 * math.log10(max(peak, EPS))
    rms_db = 20.0 * math.log10(max(rms, EPS))
    dc = sum(samples) / len(samples)
    clipped = sum(1 for v in samples if abs(v) >= 0.999)
    duration = len(samples) / rate
    spectral = spectral_metrics(samples, rate)
    bands = spectral["bands_pct"]
    centroid = spectral["centroid_hz"]
    attack = attack_ms(samples, rate, peak)
    speaker_share = round(bands["mid_400_2000"] + bands["high_ge2000"], 1)

    if peak < 0.002:
        problems.append("sound is effectively silent")
    if clipped > args.max_clipped:
        problems.append(f"{clipped} clipped samples (> {args.max_clipped})")
    if args.max_peak_dbfs is not None and peak_db > args.max_peak_dbfs:
        problems.append(f"peak {peak_db:.2f} dBFS > {args.max_peak_dbfs}")
    if args.min_speaker_share is not None and speaker_share < args.min_speaker_share:
        problems.append(f"energy >=400Hz is {speaker_share}% (< {args.min_speaker_share}%)")
    if abs(dc) > 0.02:
        problems.append(f"DC offset {dc:.4f} > 0.02")
    if duration > args.max_duration:
        problems.append(f"duration {duration:.2f}s > {args.max_duration}s")
    if duration < args.min_duration:
        problems.append(f"duration {duration:.3f}s < {args.min_duration}s")
    if args.max_attack_ms is not None and attack > args.max_attack_ms:
        problems.append(f"attack {attack} ms > {args.max_attack_ms} ms")
    if args.min_centroid is not None and centroid < args.min_centroid:
        problems.append(f"spectral centroid {centroid} Hz < {args.min_centroid} Hz")
    if args.max_centroid is not None and centroid > args.max_centroid:
        problems.append(f"spectral centroid {centroid} Hz > {args.max_centroid} Hz")

    return {
        "file": str(path),
        "sample_rate": rate,
        "channels": channels,
        "bits": bits,
        "duration_s": round(duration, 3),
        "peak_dbfs": round(peak_db, 2),
        "rms_dbfs": round(rms_db, 2),
        "attack_ms": attack,
        "centroid_hz": centroid,
        "clipped_samples": clipped,
        "dc_offset": round(dc, 5),
        "bands_pct": bands,
        "speaker_share_ge400_pct": speaker_share,
        "problems": problems,
        "ok": not problems,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("files", nargs="+")
    parser.add_argument("--max-peak-dbfs", type=float, default=None)
    parser.add_argument("--min-speaker-share", type=float, default=None)
    parser.add_argument("--max-clipped", type=int, default=0)
    parser.add_argument("--max-duration", type=float, default=30.0)
    parser.add_argument("--min-duration", type=float, default=0.015)
    parser.add_argument("--max-attack-ms", type=float, default=None)
    parser.add_argument("--min-centroid", type=float, default=None)
    parser.add_argument("--max-centroid", type=float, default=None)
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args()

    reports = []
    for raw in args.files:
        path = Path(raw)
        if not path.exists():
            reports.append({"file": raw, "ok": False, "problems": ["file not found"]})
            continue
        try:
            reports.append(audit(path, args))
        except Exception as exc:
            reports.append({"file": raw, "ok": False, "problems": [str(exc)]})

    failed = [r for r in reports if not r["ok"]]
    if args.json:
        print(json.dumps(reports, indent=2))
    else:
        for r in reports:
            mark = "PASS" if r["ok"] else "FAIL"
            print(
                f"{mark} {r['file']} dur={r.get('duration_s')}s peak={r.get('peak_dbfs')}dBFS "
                f"rms={r.get('rms_dbfs')}dBFS attack={r.get('attack_ms')}ms centroid={r.get('centroid_hz')}Hz "
                f">=400Hz={r.get('speaker_share_ge400_pct')}% clipped={r.get('clipped_samples')}"
            )
            for problem in r.get("problems", []):
                print(f"     - {problem}")
    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main())
