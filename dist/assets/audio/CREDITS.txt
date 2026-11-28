# Alsakaker — original score, effects and Egyptian dialogue

## Music recordings

The eleven music recordings in `dist/assets/audio/` were composed and rendered specifically for this game. They use synthesized instruments and original note/event arrangements, not extracts from existing songs or third-party sample packs. The music recordings, arrangements, sound-effect designs and generator source are dedicated to **CC0 1.0** to the extent any rights arise. No attribution fee or music subscription is required.

CC0 text: https://creativecommons.org/publicdomain/zero/1.0/legalcode

| Region / mode | File | Original title | BPM | Loop duration |
| --- | --- | --- | --- | --- |
| حلوان البلد | `helwan.mp3` | صباح السكاكر | 116 | 66.2 s |
| الشارع الغربي | `western.mp3` | إيقاع الورش | 128 | 60.0 s |
| شارع منصور | `mansour.mp3` | شرفات منصور | 104 | 73.8 s |
| حدائق حلوان | `gardens.mp3` | نسمة الحدائق | 100 | 76.8 s |
| المعادي وثكنات المعادي | `maadi.mp3` | حكاية عند الغروب | 92 | 83.5 s |
| عين حلوان | `ain.mp3` | خطوة عين حلوان | 122 | 63.0 s |
| ١٥ مايو — المجاورات | `may.mp3` | شمس المجاورات | 112 | 68.6 s |
| ١٥ مايو — الصناعة | `industrial.mp3` | ماكينات الفوضى | 132 | 58.2 s |
| الزعماء | `boss.mp3` | معركة السكاكر | 144 | 53.3 s |
| السباق | `race.mp3` | يلا على الطريق | 156 | 49.2 s |
| البونص | `bonus.mp3` | خزنة الذهب | 148 | 51.9 s |

The score has 32 bars per track, A/B/variation phrases, bass, articulated accompaniment, melody, sustained harmony, stereo room/delay and multiple percussion voices. Timbres vary between plucked strings, soft piano, mallets, flute, bells and metallic percussion. Releases and room tails wrap across the musical loop boundary. MP3 files are 32 kHz stereo at 96 kb/s. Regenerate using `python scripts/generate-audio.py` (NumPy, SciPy, FFmpeg required).

`score-manifest.json` records durations, sizes, names, tempo and provenance. The old third-party `adventure.mp3` and `boss.ogg` at the parent assets directory are not referenced by the new sound engine.

## Sound effects

`dist/audio.js` synthesizes layered effects through Web Audio: elastic slingshot snap, staff whoosh, returning boomerang, foam bubbles, magnet hum, charged light burst, physical impact, shield clang, footsteps, landing, dust, candy pickups, transformation, checkpoint, engine, brakes and victory. Each combines transient/noise filtering, pitched resonance, envelope, timing and stereo placement. They are original designs under CC0, with no downloaded sound pack. A compressor limits summed transients; effects, music and voice have independent controls.

## Egyptian voice clips

The `voices/` files contain authored Egyptian Arabic dialogue rendered with a **stock synthetic Egyptian voice** (`ar-EG-SalmaNeural`) and two different pitch/rate profiles. They are not recordings or clones of the real Layla or Layali, their parents, an actor or a celebrity. Scripts include «يلا بينا»، «إيه الوحش العجيب ده؟»، «يا ليالي استنيني»، «برافو يا ليلى»، and the comic phrase supplied by the user. The comic phrase is spoken with a playful cadence; it is not a recording of an existing song or singer.

Production used the documented `edge-tts` Python client: https://github.com/rany2/edge-tts . Microsoft provides the stock speech service. **No CC0 or open-source claim is made for the stock voice engine.** Its service terms remain separate from the original score/SFX license. `voice-manifest.json` records text, profile and processing provenance for every clip. Three alternate-profile clips were pitch-shifted from the same synthetic master after the remote render failed; no human recording or voice clone was introduced.

The production script is `scripts/generate-audio-voices.py`. Network synthesis happens only during production; the game itself plays local MP3 clips and makes no calls to a remote speech endpoint. If a local clip cannot load, the browser's installed Arabic speech voice is the optional fallback. Captions remain available when speech is muted or unavailable. The dialogue queue is throttled, never overlaps clips, and ducks music while speaking. Pausing or leaving the tab cancels dialogue immediately.
