"""Littlestar's voice: tiny chime syllables synthesized from code
(docs/knowledge/little-star.md, "The voice").

Each syllable is a short celesta-like bell (a few partials with fast decays)
mixed with a sung vowel (a pulse train through two formant filters) and a
consonant onset, so a stream of them sounds like a little star humming words.
The game picks notes by changing the pitch, so every syllable is rendered on
one base note (G5).
  python3 tools/sound/star_voice.py [repo_root]    (stdlib only; writes .wav)
  then convert each .wav to mono Ogg Vorbis (sox x.wav x.ogg); see
  tools/sound/build.sh, which does both.
Moods: happy (the default bank) and sleepy (sleepy_*, a yawn to close); "bang"
is the emphasis syllable played on "!". The client picks the bank from the mood.
Outputs: kubejs/assets/starcrumbs/sounds/star/*.wav (converted to .ogg and the
.wav removed by build.sh).
"""
import math
import random
import struct
import sys
import wave
from pathlib import Path

ROOT = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parents[2]
OUT = ROOT / "kubejs" / "assets" / "starcrumbs" / "sounds" / "star"
RATE = 44100
BASE = 783.99  # G5

# Vowel formants (F1, F2) in Hz, a little raised for a small voice.
VOWELS = {"i": (330, 2500), "a": (850, 1350), "u": (380, 900), "e": (480, 2100), "o": (560, 1000)}
# Syllable: consonant onset, vowel, length in seconds.
SYLLABLES = {
    "ti": ("t", "i", 0.070),
    "na": ("n", "a", 0.075),
    "lu": ("l", "u", 0.075),
    "pi": ("p", "e", 0.065),
}

# Timbre per mood. sleepy: longer, rounder, darker vowels, a softer onset, a bell
# that rings but sparkles less; the game also plays it lower and quieter.
MOODS = {
    "happy": {"decay": 9, "formant": 1.0, "onset": 1.0, "bright": 1.0, "ring": 1.0, "stretch": 1.0},
    "sleepy": {"decay": 5, "formant": 0.82, "onset": 0.35, "bright": 0.45, "ring": 0.6, "stretch": 1.6},
}


class Bandpass:
    """RBJ biquad band-pass (constant 0 dB peak gain)."""

    def __init__(self, freq, q):
        w = 2 * math.pi * freq / RATE
        alpha = math.sin(w) / (2 * q)
        a0 = 1 + alpha
        self.b = (alpha / a0, 0.0, -alpha / a0)
        self.a = (-2 * math.cos(w) / a0, (1 - alpha) / a0)
        self.x1 = self.x2 = self.y1 = self.y2 = 0.0

    def __call__(self, x):
        y = self.b[0] * x + self.b[2] * self.x2 - self.a[0] * self.y1 - self.a[1] * self.y2
        self.x2, self.x1 = self.x1, x
        self.y2, self.y1 = self.y1, y
        return y


def bell(t, f, bright=1.0, ring=1.0):
    """Celesta-like: fundamental plus bright, quickly fading partials."""
    parts = ((1.0, 1.0, 18), (2.0, 0.32, 30), (3.0, 0.12, 45), (4.07, 0.09, 60))
    return sum((amp if mul == 1.0 else amp * bright) * math.exp(-t * dec / ring) * math.sin(2 * math.pi * f * mul * t) for mul, amp, dec in parts)


def syllable(onset, vowel, length, f=BASE, seed=1, mood=None):
    m = MOODS[mood or "happy"]
    rnd = random.Random(seed)
    n = int(length * RATE)
    f1, f2 = (Bandpass(VOWELS[vowel][0] * m["formant"], 4.0), Bandpass(VOWELS[vowel][1] * m["formant"], 6.0))
    noise_bp = Bandpass(5200, 1.5)
    out = []
    phase = 0.0
    for i in range(n):
        t = i / RATE
        # Envelope: 3 ms attack, gentle fall, 12 ms fade at the end.
        env = min(1.0, t / 0.003) * math.exp(-t * m["decay"]) * min(1.0, (length - t) / 0.012)
        # Sung vowel: a band-limited pulse (few harmonics) through the formants.
        phase += f / RATE
        pulse = sum(math.sin(2 * math.pi * k * phase) / k for k in range(1, 7))
        voice = f1(pulse) * 0.9 + f2(pulse) * 0.6
        # Consonant onsets.
        if onset == "t" and t < 0.006:
            voice += noise_bp(rnd.uniform(-1, 1)) * 1.4 * m["onset"] * (1 - t / 0.006)
        elif onset == "p" and t < 0.003:
            voice += (1 - t / 0.003) * 0.8
        elif onset == "n" and t < 0.012:
            voice *= 0.45 + t / 0.012 * 0.55
        elif onset == "l" and t < 0.010:
            voice *= 0.6 + t / 0.010 * 0.4
        out.append(env * (0.62 * bell(t, f, m["bright"], m["ring"]) + 0.5 * voice))
    return out


def ending():
    """Closing syllable: a soft two-note "ti-na" falling a fourth, ringing out."""
    a = syllable("t", "i", 0.06, BASE * 2 ** (5 / 12), seed=7)
    b = syllable("n", "a", 0.16, BASE, seed=8)
    return a + b


def jingle():
    """Sticker earned: a rising arpeggio (G, B, D, G) with a sparkle on top."""
    out = [0.0] * int(0.9 * RATE)
    for k, semi in enumerate((0, 4, 7, 12)):
        start = int(k * 0.085 * RATE)
        f = BASE * 2 ** (semi / 12)
        for i in range(int(0.6 * RATE)):
            t = i / RATE
            if start + i < len(out):
                out[start + i] += 0.5 * min(1.0, t / 0.002) * bell(t, f) * math.exp(-t * 3)
    spark = int(0.34 * RATE)
    for i in range(int(0.5 * RATE)):
        t = i / RATE
        if spark + i < len(out):
            out[spark + i] += 0.18 * math.exp(-t * 6) * math.sin(2 * math.pi * BASE * 4 * t) * (1 + math.sin(2 * math.pi * 14 * t)) / 2
    return out


def yawn():
    """Sleepy closing: one soft "aa" gliding down a fifth, swelling then fading."""
    n = int(0.55 * RATE)
    f1, f2 = Bandpass(700, 4.0), Bandpass(1150, 6.0)
    out = []
    phase = 0.0
    for i in range(n):
        t = i / RATE
        f = BASE * 2 ** ((3 - 10 * t / 0.55) / 12)
        phase += f / RATE
        pulse = sum(math.sin(2 * math.pi * k * phase) / k for k in range(1, 6))
        voice = f1(pulse) * 0.9 + f2(pulse) * 0.5
        env = min(1.0, t / 0.03) * math.exp(-t * 3.2) * min(1.0, (0.55 - t) / 0.12)
        out.append(env * (0.35 * bell(t, f, 0.4, 0.5) + 0.55 * voice))
    return out


def bang():
    """Emphasis for "!": a bright, quick "ya" a fifth up, with a sparkle."""
    s = syllable("p", "a", 0.10, BASE * 2 ** (7 / 12), seed=11)
    spark = int(0.02 * RATE)
    for i in range(int(0.12 * RATE)):
        t = i / RATE
        if spark + i < len(s):
            s[spark + i] += 0.25 * math.exp(-t * 30) * math.sin(2 * math.pi * BASE * 4 * t)
    return s


def write(name, samples):
    peak = max(abs(s) for s in samples) or 1.0
    gain = 0.7 / peak  # leave headroom: many play in a row
    OUT.mkdir(parents=True, exist_ok=True)
    with wave.open(str(OUT / f"{name}.wav"), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes(b"".join(struct.pack("<h", int(max(-1, min(1, s * gain)) * 32767)) for s in samples))


if __name__ == "__main__":
    names = []
    for i, (name, (onset, vowel, length)) in enumerate(SYLLABLES.items()):
        write(name, syllable(onset, vowel, length, seed=i + 1))
        write(f"sleepy_{name}", syllable(onset, vowel, length * MOODS["sleepy"]["stretch"], seed=i + 1, mood="sleepy"))
        names += [name, f"sleepy_{name}"]
    write("end", ending())
    write("sleepy_end", yawn())
    write("bang", bang())
    write("sticker", jingle())
    print("star voice:", ", ".join(names + ["end", "sleepy_end", "bang", "sticker"]))
