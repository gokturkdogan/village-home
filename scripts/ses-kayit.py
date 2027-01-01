"""Makes the recorded sounds of nature, assets/ses/*.mp3. Run once, by hand:

    python3 scripts/ses-kayit.py /tmp/ses-kaynak

It needs Python with numpy, and ffmpeg. The recordings come from Wikimedia Commons and are kept in the
folder that is named. The results are part of the project, so the app never loads anything from there.
docs/KAYNAKLAR.md lists every recording, its author and its licence.

Calls of birds lie in a row, each in a box of the same length, so src/ses-kayit.ts finds them without a
table. What repeats for ever carries a piece of its own end before it and of its beginning behind it:
any window as long as the loop plays without a seam, however much silence a decoder adds.
"""

import os, subprocess, sys, time, urllib.parse, urllib.request
import numpy as np

HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'ses')
KEEP = sys.argv[1]
RATE = 44100
MARGIN = 0.25  # seconds around a loop, as in src/ses-kayit.ts
AGENT = {'User-Agent': 'dag-evi-ses/1.0 (one-time manual download)'}
FILES = {
    'karatavuk': 'Turdus merula (06 02 16).ogg',
    'kizilgerdan': 'Erithacus rubecula chirping.ogg',
    'guguk': 'Cuculus canorus v01.ogg',
    'baykus': 'Tawny owl calling at night in Tuntorp, Brastad, Sweden.ogg',
    'orman': '20090610 0 ambience.ogg',
    'golet': 'Nature sounds ambience in a Dordogne pond.ogg',
    'ates': 'Campfire sound ambience.ogg',
    'cesme': 'Fountain in toulouse.ogg',
    'ari': 'Bee sounds near Cologne, Germany - reinsamba.wav',
}


def source(name):
    path = os.path.join(KEEP, name + os.path.splitext(FILES[name])[1])
    if not os.path.exists(path):
        os.makedirs(KEEP, exist_ok=True)
        url = 'https://commons.wikimedia.org/wiki/Special:FilePath/' + urllib.parse.quote(FILES[name])
        data = urllib.request.urlopen(urllib.request.Request(url, headers=AGENT), timeout=60).read()
        with open(path, 'wb') as f:
            f.write(data)
        time.sleep(1)
    return path


def load(name, start, long, channels=1, filters=''):
    """A piece of a recording as rows of channels, cleaned by ffmpeg."""
    cmd = ['ffmpeg', '-v', 'error', '-ss', str(start), '-t', str(long), '-i', source(name)]
    if filters:
        cmd += ['-af', filters]
    raw = subprocess.run(
        cmd + ['-ac', str(channels), '-ar', str(RATE), '-f', 'f32le', '-'], capture_output=True, check=True
    ).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, channels).T.astype(np.float64)


def band(x, low, high, soft=0.25):
    """Keeps the frequencies between two limits, with soft edges a quarter of an octave wide."""
    f = np.fft.rfftfreq(x.shape[-1], 1 / RATE) + 1e-9
    edge = lambda v: 0.5 + 0.5 * np.tanh(np.log2(v) / soft)
    return np.fft.irfft(np.fft.rfft(x) * edge(f / low) * edge(high / f), x.shape[-1])


def level(x, peak=None, rms=None):
    if rms:
        x = x * (10 ** (rms / 20) / np.sqrt(np.mean(x**2)))
        # Single cracks are rounded off rather than cut.
        return np.where(np.abs(x) < 0.5, x, np.sign(x) * (0.5 + 0.45 * np.tanh((np.abs(x) - 0.5) / 0.45)))
    return x * (10 ** (peak / 20) / np.abs(x).max())


def faded(x, a=0.02, b=0.06):
    n, m = int(a * RATE), int(b * RATE)
    x = x.copy()
    x[..., :n] *= np.sin(np.linspace(0, np.pi / 2, n)) ** 2
    x[..., -m:] *= np.cos(np.linspace(0, np.pi / 2, m)) ** 2
    return x


def boxes(calls, size):
    """Calls in a row, each in its own box."""
    out = np.zeros((1, int(len(calls) * size * RATE)))
    for k, c in enumerate(calls):
        c = faded(level(c, peak=-4))[:, : int((size - 0.12) * RATE)]
        at = int((k * size + 0.06) * RATE)
        out[:, at : at + c.shape[1]] += c
    return out


def loop(x, long, blend):
    """The end runs over into the beginning, then the margins are put around it."""
    n, b, m = int(long * RATE), int(blend * RATE), int(MARGIN * RATE)
    t = np.linspace(0, np.pi / 2, b)
    body = x[:, :n].copy()
    body[:, :b] = x[:, :b] * np.sin(t) + x[:, n : n + b] * np.cos(t)
    return np.concatenate([body[:, -m:], body, body[:, :m]], axis=1)


def save(name, x, rate):
    path = os.path.join(HERE, name + '.mp3')
    os.makedirs(HERE, exist_ok=True)
    subprocess.run(
        ['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(RATE), '-ac', str(x.shape[0]), '-i', '-']
        + ['-map_metadata', '-1', '-fflags', '+bitexact', '-c:a', 'libmp3lame', '-b:a', rate, path],
        input=x.T.astype(np.float32).tobytes(),
        check=True,
    )
    print(f'{name}.mp3 {os.path.getsize(path) // 1024} KB, {x.shape[1] / RATE:.2f} s, tepe {np.abs(x).max():.2f}')


QUIET = 'afftdn=nr=18:nf=-38'

# The blackbird and the robin: single phrases out of long songs.
bird = band(load('karatavuk', 0, 32.9), 1100, 9500)
cut = lambda x, spans: [x[:, int(a * RATE) : int(b * RATE)] for a, b in spans]
save(
    'karatavuk',
    boxes(
        cut(
            bird,
            [(0.7, 3.45), (3.7, 5.5), (5.55, 8.1), (8.2, 11.1), (15.1, 17.2), (17.2, 18.75), (19.5, 22.0),
             (22.05, 24.3), (24.3, 26.6), (26.9, 29.7)],
        ),
        3,
    ),
    '80k',
)
robin = band(load('kizilgerdan', 0, 60, filters=QUIET), 1900, 10000)
save(
    'kizilgerdan',
    boxes(cut(robin, [(6.2, 8.3), (11.6, 14.1), (16.9, 19.1), (25.0, 27.9), (35.4, 38.0), (48.8, 51.4)]), 3),
    '80k',
)
# Far calls: nothing but the voice itself.
cuckoo = band(load('guguk', 0, 39, filters=QUIET), 480, 1500, 0.12)
save('guguk', boxes(cut(cuckoo, [(1.25, 2.45), (2.67, 3.87), (4.1, 5.3)]), 1.5), '64k')
owl = band(load('baykus', 0, 130, filters=QUIET), 520, 1400, 0.12)
save('baykus', boxes(cut(owl, [(51.2, 54.0), (69.7, 72.4), (75.8, 78.6)]), 3), '64k')

# Backgrounds that never end.
save('kuslar', loop(level(band(load('orman', 3, 46, 2), 1700, 9500), rms=-24), 42, 3), '96k')
save('circir', loop(level(band(load('golet', 2, 17, 2), 3500, 9800, 0.1), rms=-24), 14, 2), '96k')
save('ates', loop(level(band(load('ates', 7, 27), 90, 12000), rms=-27), 24, 2), '96k')
save('cesme', loop(level(band(load('cesme', 4, 17), 160, 12000), rms=-22), 14, 2), '80k')
# A hive: many bees out of the two that came by.
hum = band(load('ari', 0, 30), 130, 2400, 0.12)
parts = [p / np.sqrt(np.mean(p**2)) for p in cut(hum, [(8.5, 10.2), (10.2, 12.2), (20.0, 21.9), (22.0, 24.2)])]
chance = np.random.default_rng(7)
bees = np.zeros((1, 14 * RATE))
for _ in range(150):
    p = faded(parts[chance.integers(len(parts))], 0.5, 0.5)
    fine = np.arange(0, p.shape[1] - 1, chance.uniform(0.86, 1.16))
    p = np.interp(fine, np.arange(p.shape[1]), p[0])
    at = chance.integers(0, bees.shape[1] - len(p))
    bees[0, at : at + len(p)] += p * chance.uniform(0.3, 1)
save('ari', loop(level(bees[:, RATE : 13 * RATE], rms=-22), 10, 2), '64k')
