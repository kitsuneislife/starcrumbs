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
Outputs: kubejs/assets/modpack/sounds/star/*.wav (converted to .ogg and the
.wav removed by build.sh).
"""
import math
import random
import struct
import sys
import wave
from pathlib import Path

ROOT = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parents[2]
OUT = ROOT / "kubejs" / "assets" / "modpack" / "sounds" / "star"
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


def bell(t, f):
    """Celesta-like: fundamental plus bright, quickly fading partials."""
    parts = ((1.0, 1.0, 18), (2.0, 0.32, 30), (3.0, 0.12, 45), (4.07, 0.09, 60))
    return sum(amp * math.exp(-t * dec) * math.sin(2 * math.pi * f * mul * t) for mul, amp, dec in parts)


def syllable(onset, vowel, length, f=BASE, seed=1):
    rnd = random.Random(seed)
    n = int(length * RATE)
    f1, f2 = (Bandpass(VOWELS[vowel][0], 4.0), Bandpass(VOWELS[vowel][1], 6.0))
    noise_bp = Bandpass(5200, 1.5)
    out = []
    phase = 0.0
    for i in range(n):
        t = i / RATE
        # Envelope: 3 ms attack, gentle fall, 12 ms fade at the end.
        env = min(1.0, t / 0.003) * math.exp(-t * 9) * min(1.0, (length - t) / 0.012)
        # Sung vowel: a band-limited pulse (few harmonics) through the formants.
        phase += f / RATE
        pulse = sum(math.sin(2 * math.pi * k * phase) / k for k in range(1, 7))
        voice = f1(pulse) * 0.9 + f2(pulse) * 0.6
        # Consonant onsets.
        if onset == "t" and t < 0.006:
            voice += noise_bp(rnd.uniform(-1, 1)) * 1.4 * (1 - t / 0.006)
        elif onset == "p" and t < 0.003:
            voice += (1 - t / 0.003) * 0.8
        elif onset == "n" and t < 0.012:
            voice *= 0.45 + t / 0.012 * 0.55
        elif onset == "l" and t < 0.010:
            voice *= 0.6 + t / 0.010 * 0.4
        out.append(env * (0.62 * bell(t, f) + 0.5 * voice))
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
    for i, (name, (onset, vowel, length)) in enumerate(SYLLABLES.items()):
        write(name, syllable(onset, vowel, length, seed=i + 1))
    write("end", ending())
    write("sticker", jingle())
    print("star voice:", ", ".join(list(SYLLABLES) + ["end", "sticker"]))
