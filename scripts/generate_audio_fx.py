import json
import math
import random
import struct
import wave
from pathlib import Path
from pydub import AudioSegment

SAMPLE_RATE = 44100


def write_wav_float(path: Path, samples: list[float]):
    path.parent.mkdir(parents=True, exist_ok=True)
    buf = bytearray()
    for s in samples:
        clamped = max(-0.98, min(0.98, s))
        buf += struct.pack("<h", int(clamped * 32767))
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        wf.writeframes(bytes(buf))


def soft_lowpass(samples: list[float], alpha: float) -> list[float]:
    out = []
    prev = 0.0
    for s in samples:
        prev = prev + alpha * (s - prev)
        out.append(prev)
    return out


def synth_whoosh(path: Path, duration: float = 0.7):
    """Silky, warm low-frequency air glide for camera pan/zoom."""
    n = int(SAMPLE_RATE * duration)
    samples = []
    lp = 0.0
    rng = random.Random(42)
    for i in range(n):
        t = i / SAMPLE_RATE
        p = t / duration
        env = math.sin(math.pi * (p ** 0.9)) ** 1.8
        freq = 92 - 48 * p
        sub = math.sin(2 * math.pi * freq * t) * 0.35
        noise = rng.uniform(-1.0, 1.0)
        cutoff = 0.014 + 0.045 * math.sin(math.pi * p)
        lp = lp + cutoff * (noise - lp)
        samples.append((sub + lp * 1.1) * env * 0.45)
    write_wav_float(path, samples)


def synth_wood_tap(path: Path, base_freq: float = 260.0, duration: float = 0.14):
    """Warm sandalwood / Go-stone board tap (replaces synthetic AI pops/dings)."""
    n = int(SAMPLE_RATE * duration)
    samples = []
    rng = random.Random(int(base_freq))
    for i in range(n):
        t = i / SAMPLE_RATE
        # Quick wooden pitch drop + warm body resonance
        f = base_freq * (1.0 + 0.35 * math.exp(-t * 95))
        body = math.sin(2 * math.pi * f * t) * math.exp(-t * 36)
        over = math.sin(2 * math.pi * (base_freq * 2.15) * t) * math.exp(-t * 75) * 0.25
        click = rng.uniform(-0.25, 0.25) * math.exp(-t * 180)
        samples.append((body * 0.78 + over + click) * 0.7)
    write_wav_float(path, soft_lowpass(samples, 0.35))


def synth_brush(path: Path, duration: float = 0.55):
    """Dry-ink calligraphy brush sweeping across xuan paper."""
    n = int(SAMPLE_RATE * duration)
    samples = []
    rng = random.Random(101)
    bp_prev = 0.0
    lp = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        p = t / duration
        env = (p ** 0.35) * ((1 - p) ** 1.15) * 2.1
        noise = rng.uniform(-1.0, 1.0)
        lp = lp + 0.22 * (noise - lp)
        hp = lp - bp_prev
        bp_prev = bp_prev + 0.07 * (lp - bp_prev)
        samples.append(hp * 1.6 * env * 0.48)
    write_wav_float(path, samples)


def synth_impact(path: Path, duration: float = 0.95):
    """Weighty taiko + stone seal slam for 日破 / 寅申相冲."""
    n = int(SAMPLE_RATE * duration)
    samples = []
    rng = random.Random(7)
    for i in range(n):
        t = i / SAMPLE_RATE
        freq = 36 + 115 * math.exp(-t * 20)
        drum = math.sin(2 * math.pi * freq * t) * math.exp(-t * 4.8)
        thud = rng.uniform(-0.35, 0.35) * math.exp(-t * 45)
        samples.append((drum * 0.85 + thud * 0.45) * 0.85)
    write_wav_float(path, soft_lowpass(samples, 0.28))


def synth_snap(path: Path, duration: float = 0.32):
    """Brittle cord snap for 六冲 / 挂件扯断."""
    n = int(SAMPLE_RATE * duration)
    samples = []
    rng = random.Random(99)
    for i in range(n):
        t = i / SAMPLE_RATE
        noise = rng.uniform(-1.0, 1.0) * math.exp(-t * 60)
        wood = math.sin(2 * math.pi * 420 * t) * math.exp(-t * 28) * 0.35
        low = math.sin(2 * math.pi * 95 * t) * math.exp(-t * 22) * 0.35
        samples.append((noise * 0.75 + wood + low) * 0.68)
    write_wav_float(path, samples)


def synth_tick(path: Path, duration: float = 0.07):
    """Crisp vintage watch escapement tick."""
    n = int(SAMPLE_RATE * duration)
    samples = []
    for i in range(n):
        t = i / SAMPLE_RATE
        val = (
            math.sin(2 * math.pi * 1100 * t) * 0.45
            + math.sin(2 * math.pi * 2400 * t) * 0.2
        ) * math.exp(-t * 95)
        samples.append(val * 0.55)
    write_wav_float(path, samples)


def pluck_silk(freq: float, dur: float, amp: float, seed: int = 1) -> list[float]:
    """Warm guqin / silk-string pluck with subtle organic vibrato."""
    n = int(SAMPLE_RATE * dur)
    delay_len = max(12, int(SAMPLE_RATE / freq))
    rng = random.Random(seed)
    ring = [rng.uniform(-0.7, 0.7) for _ in range(delay_len)]
    for k in range(delay_len):
        ring[k] = 0.35 * ring[k] + 0.65 * math.sin(2 * math.pi * k / delay_len)
    out = []
    idx = 0
    for i in range(n):
        t = i / SAMPLE_RATE
        nxt = (idx + 1) % delay_len
        # Stronger damping on high harmonics for warm silk (not metallic) tone
        val = 0.994 * (0.62 * ring[idx] + 0.38 * ring[nxt])
        ring[idx] = val
        idx = nxt
        vib = 1.0 + 0.0025 * math.sin(2 * math.pi * 4.5 * t) * min(1.0, t / 0.4)
        fund = math.sin(2 * math.pi * freq * vib * t) * math.exp(-t * 1.6) * 0.48
        env = min(1.0, t / 0.015) * math.exp(-t * 1.15)
        out.append((val * 0.42 + fund) * env * amp)
    return soft_lowpass(out, 0.25)


def synth_flow_arpeggio(path: Path, duration: float = 1.35):
    """Warm rising pentatonic silk-string glissando for energy transfer (补金 / 土生金)."""
    n = int(SAMPLE_RATE * duration)
    buf = [0.0] * n
    notes = [293.66, 329.63, 392.00, 440.00, 587.33]  # D4 E4 G4 A4 D5
    offsets = [0.0, 0.09, 0.19, 0.30, 0.42]
    for idx, (freq, off) in enumerate(zip(notes, offsets)):
        s_idx = int(off * SAMPLE_RATE)
        plucked = pluck_silk(freq, duration - off, 0.26, seed=20 + idx)
        for j, v in enumerate(plucked):
            if s_idx + j < n:
                buf[s_idx + j] += v
    write_wav_float(path, buf)


def synth_climax_bowl(path: Path, duration: float = 3.2):
    """Deep, warm, soulful bronze singing bowl for Scene 7 出空填实 (NOT shrill AI ding)."""
    n = int(SAMPLE_RATE * duration)
    samples = []
    # Warm D4 (293.66) + A4 (440) + gentle sub D3 (146.83) — rounded, zero piercing 2kHz+ shriek
    partials = [
        (146.83, 0.38, 1.1),
        (293.66, 0.45, 1.35),
        (440.00, 0.22, 1.85),
        (587.33, 0.12, 2.5),
    ]
    for i in range(n):
        t = i / SAMPLE_RATE
        attack = 1 - math.exp(-t * 45)
        shimmer = 1.0 + 0.04 * math.sin(2 * math.pi * 2.8 * t)
        val = 0.0
        for freq, amp, decay in partials:
            val += math.sin(2 * math.pi * freq * t) * amp * math.exp(-t * decay)
        samples.append(val * attack * shimmer * 0.72)
    write_wav_float(path, samples)


def synth_bgm(
    path: Path,
    total_duration: float,
    tension_start: float,
    climax_start: float,
    climax_end: float,
):
    """
    Expressive, non-metronomic Neo-Chinese documentary underscore:
    - Slow breathing low-string drone (zero robotic 0.5s beat!)
    - Rubato pentatonic guqin phrases with natural human pauses
    - Emotional swell in Scene 7, warm resolution in Scene 8
    """
    n = int(SAMPLE_RATE * total_duration)
    buf = [0.0] * n

    # Slow harmonic progression every ~14s
    chords = [
        (73.42, 110.00, 146.83, 220.00),  # Dm
        (65.41, 98.00, 130.81, 196.00),   # C
        (58.27, 87.31, 116.54, 174.61),   # Bb
        (73.42, 110.00, 164.81, 220.00),  # Dm(add9)
    ]

    for i in range(n):
        t = i / SAMPLE_RATE
        c_idx = int(t / 14.0) % len(chords)
        c = chords[c_idx]
        c_t = t % 14.0
        c_env = 0.45 + 0.55 * math.sin(math.pi * (c_t / 14.0))

        # Slow breath LFO (~0.18 Hz)
        breath = 0.72 + 0.28 * math.sin(2 * math.pi * 0.16 * t)

        swell = 1.0
        if climax_start <= t <= climax_end:
            p = (t - climax_start) / max(1.0, climax_end - climax_start)
            swell = 1.0 + 0.85 * math.sin(math.pi * p)
        elif tension_start <= t < climax_start:
            swell = 0.88

        drone = (
            math.sin(2 * math.pi * c[0] * t) * 0.34
            + math.sin(2 * math.pi * c[1] * t) * 0.20
            + math.sin(2 * math.pi * c[2] * t) * 0.12
            + math.sin(2 * math.pi * c[3] * t) * 0.06
        )
        master_env = min(1.0, t / 2.2) * min(1.0, (total_duration - t) / 3.0)
        buf[i] += drone * c_env * breath * 0.26 * swell * master_env

    # Expressive rubato phrases (D minor pentatonic: D4, F4, G4, A4, C5, D5)
    scale = [293.66, 349.23, 392.00, 440.00, 523.25, 587.33]
    phrases = [
        [(0, 0.0, 0.14), (3, 0.58, 0.12), (2, 1.15, 0.15)],
        [(4, 0.0, 0.13), (3, 0.48, 0.11), (1, 1.02, 0.14), (0, 1.85, 0.16)],
        [(2, 0.0, 0.13), (3, 0.64, 0.12), (5, 1.32, 0.14)],
        [(3, 0.0, 0.13), (2, 0.52, 0.11), (1, 1.12, 0.13), (3, 1.95, 0.15)],
    ]
    rng = random.Random(2026)
    t_phrase = 1.2
    p_idx = 0
    while t_phrase < total_duration - 3.5:
        in_climax = climax_start <= t_phrase <= climax_end
        in_tension = tension_start <= t_phrase < climax_start
        phrase = phrases[p_idx % len(phrases)]
        for note_i, rel_t, base_amp in phrase:
            t_note = t_phrase + rel_t * (0.82 if in_climax else 1.0)
            if t_note >= total_duration - 2.2:
                continue
            freq = scale[note_i] * (0.5 if (in_tension and note_i > 2) else 1.0)
            amp = base_amp * (1.45 if in_climax else 0.9 if in_tension else 1.0)
            plucked = pluck_silk(freq, 2.8, amp, seed=p_idx * 17 + note_i)
            s0 = int(t_note * SAMPLE_RATE)
            for j, v in enumerate(plucked):
                if s0 + j < n:
                    buf[s0 + j] += v
        # Varied human rest gap between phrases
        gap = rng.uniform(2.4, 3.6) if in_climax else rng.uniform(3.8, 5.4)
        t_phrase += gap
        p_idx += 1

    wav_tmp = path.with_suffix(".wav")
    write_wav_float(wav_tmp, buf)
    AudioSegment.from_wav(wav_tmp).export(path, format="mp3", bitrate="192k")
    wav_tmp.unlink(missing_ok=True)


def main():
    root = Path(__file__).resolve().parent.parent
    sfx_dir = root / "public" / "audio" / "sfx"
    sfx_dir.mkdir(parents=True, exist_ok=True)

    synth_whoosh(sfx_dir / "whoosh.wav")
    synth_wood_tap(sfx_dir / "wood1.wav", base_freq=245.0)
    synth_wood_tap(sfx_dir / "wood2.wav", base_freq=278.0)
    synth_wood_tap(sfx_dir / "wood3.wav", base_freq=312.0)
    synth_brush(sfx_dir / "brush.wav")
    synth_impact(sfx_dir / "impact.wav")
    synth_snap(sfx_dir / "snap.wav")
    synth_tick(sfx_dir / "tick.wav")
    synth_flow_arpeggio(sfx_dir / "flow.wav")
    synth_climax_bowl(sfx_dir / "bowl.wav")

    for wav in sfx_dir.glob("*.wav"):
        AudioSegment.from_wav(wav).export(
            wav.with_suffix(".mp3"), format="mp3", bitrate="128k"
        )
        wav.unlink()

    tl_path = root / "src" / "generated_timeline.json"
    tl = json.loads(tl_path.read_text(encoding="utf-8"))
    total_dur = tl["totalDurationSec"] + 0.5
    sc6 = next((s for s in tl["scenes"] if s["id"] == "scene6"), None)
    sc7 = next((s for s in tl["scenes"] if s["id"] == "scene7"), None)
    t_start = sc6["startSec"] if sc6 else total_dur * 0.55
    c_start = sc7["startSec"] if sc7 else total_dur * 0.70
    c_end = c_start + sc7["durationSec"] if sc7 else total_dur * 0.88

    synth_bgm(root / "public" / "audio" / "bgm.mp3", total_dur, t_start, c_start, c_end)
    print(f"Generated organic BGM ({total_dur:.2f}s) and 10 tactile SFX clips.")


if __name__ == "__main__":
    main()
