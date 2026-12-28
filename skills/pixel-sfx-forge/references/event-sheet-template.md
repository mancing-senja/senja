# Sound event sheet: <project>

## Cue table

| Cue id | Indonesian label | Role | Bus | Priority | Cooldown ms | Variants | Target length ms | Material |
|---|---|---|---|---:|---:|---:|---:|---|
| tick | Geser | UI move | ui | low | 40 | 3 | 80 | soft wood tick |
| confirm | Pilih | confirm | ui | mid | 80 | 2 | 240 | two-note rise |
| cast | Lempar | player action | world | high | 120 | 2 | 300 | air whoosh + line hiss |
| plop | Pelampung | water contact | world | high | 80 | 3 | 200 | falling sine bloop + splash |
| alert | Tarik! | opportunity | world | high | 250 | 1 | 380 | warm three-note rise |
| reward | Dapat ikan | reward | reward | high | 500 | 1 | 650 | arpeggio + sparkle tail |
| miss | Meleset | neutral miss | world | low | 200 | 2 | 300 | soft two-note fall |

## Animation to sound sync

| Visual beat | Game constant / tick | Cue | Offset from beat |
|---|---|---|---|
| rod reaches release pose | CAST_RELEASE_TICK | cast | 0 ms |
| bobber touches water | BOB_CONTACT_TICK | plop | 0 ms |
| alert card appears | BITE_TICK | alert | 0 ms |
| catch card enters | CARD_TICK | reward + card | 0 ms on reward, card + 180 ms |
| miss message shows | MISS_TICK | miss | 0 ms |

## Mixer defaults

- Buses: music 0.8, ambience 0.8, world 0.95, ui 0.8, reward 1.0.
- Master limiter ceiling: -1 dBFS; compressor threshold -14 dB, ratio 6 to 8.
- Volume curve: `gain = (slider / 100) ** 1.6`.
- Mute key: `<project>.audio.v1`; never stored inside gameplay save.

## Checks to run

- [ ] Offline render of every cue matches live generator.
- [ ] Peak <= -1 dBFS, zero clipped samples, DC <= 0.02.
- [ ] Attack <= 40 ms for contact cues, <= 60 ms for slow swells.
- [ ] Speaker share >= 35% for all cues, no cue empty on phone speaker.
- [ ] Variants differ; round-robin never repeats the immediately previous take.
- [ ] Overlap stack does not clip.
- [ ] Human audition note: phone speaker / headphones / not auditioned yet.
