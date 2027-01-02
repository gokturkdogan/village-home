"""Makes the sounds of the chihuahua, assets/ses/{havlama,sizlanma,soluma}.mp3. Run once, by hand:

    python3 scripts/ses-kopek.py /tmp/ses-kopek

It needs Python with numpy, and ffmpeg. The recordings are of real chihuahuas, come from Freesound and
are all CC0. They are kept in the folder that is named, the results are part of the project, so the app
never loads anything from there. docs/KAYNAKLAR.md lists them.

Barks and whines lie in a row, each in a box of the same length, so src/ses-kayit.ts finds them without
a table. The panting is a loop with a piece of itself before and behind it, as in scripts/ses-kayit.py.
"""

import os, subprocess, sys, urllib.request
import numpy as np

HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'ses')
KEEP = sys.argv[1]
RATE = 44100
MARGIN = 0.25  # seconds around a loop, as in src/ses-kayit.ts
FILES = {
    'havlama': '353/353106_6379101',
    'sizlanma': '208/208031_2027013',
    'yavru': '350/350593_6433555',
    'soluma': '393/393570_26950',
}


def load(name):
    path = os.path.join(KEEP, name + '.mp3')
    if not os.path.exists(path):
        os.makedirs(KEEP, exist_ok=True)
        url = f'https://cdn.freesound.org/previews/{FILES[name]}-hq.mp3'
        ask = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        with open(path, 'wb') as f:
            f.write(urllib.request.urlopen(ask, timeout=60).read())
    raw = subprocess.run(
        ['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(RATE), '-f', 'f32le', '-'],
        capture_output=True,
        check=True,
    ).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)


def band(x, low, high, soft=0.25):
    """Keeps the frequencies between two limits, with soft edges a quarter of an octave wide."""
    f = np.fft.rfftfreq(len(x), 1 / RATE) + 1e-9
    edge = lambda v: 0.5 + 0.5 * np.tanh(np.log2(v) / soft)
    return np.fft.irfft(np.fft.rfft(x) * edge(f / low) * edge(high / f), len(x))


def faded(x, a=0.004, b=0.05):
    n, m = int(a * RATE), int(b * RATE)
    x = x.copy()
    x[:n] *= np.sin(np.linspace(0, np.pi / 2, n)) ** 2
    x[-m:] *= np.cos(np.linspace(0, np.pi / 2, m)) ** 2
    return x


def boxes(calls, size):
    out = np.zeros(int(len(calls) * size * RATE))
    for k, c in enumerate(calls):
        c = faded(c * (10 ** (-4 / 20) / np.abs(c).max()))[: int((size - 0.06) * RATE)]
        at = int((k * size + 0.03) * RATE)
        out[at : at + len(c)] += c
    return out


def save(name, x, rate):
    path = os.path.join(HERE, name + '.mp3')
    subprocess.run(
        ['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(RATE), '-ac', '1', '-i', '-']
        + ['-map_metadata', '-1', '-fflags', '+bitexact', '-c:a', 'libmp3lame', '-b:a', rate, path],
        input=x.astype(np.float32).tobytes(),
        check=True,
    )
    print(f'{name}.mp3 {os.path.getsize(path) // 1024} KB, {len(x) / RATE:.2f} s, tepe {np.abs(x).max():.2f}')


cut = lambda x, spans: [x[int(a * RATE) : int(b * RATE)] for a, b in spans]
# Ten different barks out of a minute of them, each with the little room behind it.
barks = band(load('havlama'), 330, 14000)
save(
    'havlama',
    boxes(
        cut(
            barks,
            [(7.14, 7.5), (10.39, 10.75), (11.17, 11.53), (11.98, 12.34), (13.17, 13.53), (16.6, 16.96),
             (17.79, 18.15), (23.81, 24.17), (35.05, 35.41), (35.6, 35.96)],
        ),
        0.45,
    ),
    '96k',
)
# Whines: short ones that go up, a long one that falls, and the one of a puppy.
whine = band(load('sizlanma'), 480, 9000)
save(
    'sizlanma',
    boxes(
        cut(whine, [(3.1, 3.55), (4.58, 4.98), (11.74, 12.05), (14.25, 15.35)])
        + cut(band(load('yavru'), 480, 9000), [(0.0, 0.75)]),
        1.2,
    ),
    '80k',
)
# Panting: the breaths of one dog in a quick row, out loud and in softly.
air = band(load('soluma'), 500, 9000)
n = int(0.02 * RATE)
loud = np.sqrt(np.convolve(air**2, np.ones(n) / n, 'same'))
peaks = []
for k in np.argsort(-loud[:: n // 2]) * (n // 2):
    if 0.15 * RATE < k < len(air) - 0.2 * RATE and all(abs(k - p) > 0.3 * RATE for p in peaks):
        peaks.append(k)
    if len(peaks) == 5:
        break
breaths = [faded(air[p - int(0.09 * RATE) : p + int(0.11 * RATE)], 0.04, 0.08) for p in sorted(peaks)]
breaths = [b / np.abs(loud[p]) for b, p in zip(breaths, sorted(peaks))]
chance = np.random.default_rng(3)
LOOP = 4.0
out = np.zeros(int((LOOP + 1) * RATE))
beat = LOOP / 26
for k in range(26):
    b = breaths[chance.integers(len(breaths))]
    fine = np.arange(0, len(b) - 1, chance.uniform(0.95, 1.05) * (1.0 if k % 2 else 1.22))
    b = np.interp(fine, np.arange(len(b)), b) * (1 if k % 2 else 0.5) * chance.uniform(0.8, 1)
    at = int((k * beat + chance.uniform(-0.008, 0.008) + 0.01) * RATE)
    out[at : at + len(b)] += b
n = int(LOOP * RATE)
body = out[:n].copy()
body[: len(out) - n] += out[n:]
body *= 10 ** (-9 / 20) / np.abs(body).max()
m = int(MARGIN * RATE)
save('soluma', np.concatenate([body[-m:], body, body[:m]]), '64k')
