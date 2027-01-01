"""Makes the photographic pictures of the village, assets/doku/*. Run once, by hand:

    python3 scripts/koy-foto.py /tmp/doku-kaynak            (all pictures)
    python3 scripts/koy-foto.py /tmp/doku-kaynak yaprak     (only the plants)

It needs Python with Pillow and numpy. The photos come from Poly Haven and ambientCG, both CC0, and
are kept in the folder that is named. The results are part of the project, so neither the model nor
the app ever loads anything from there. docs/KAYNAKLAR.md lists every photo.

The scene has no lamps, so the relief of a surface is worked into its picture here: each photo is lit
once from above left with its own normal map. scripts/koy-doku.mjs reads the results.
"""

import io, json, math, os, random, sys, urllib.request, zipfile
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

HERE = os.path.join(os.path.dirname(__file__), '..', 'assets', 'doku')
KEEP = sys.argv[1]
ONLY = sys.argv[2:]
AGENT = {'User-Agent': 'Mozilla/5.0'}


def load(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers=AGENT), timeout=60).read()


def kept(name, make):
    path = os.path.join(KEEP, name)
    if not os.path.exists(path):
        os.makedirs(os.path.dirname(path), exist_ok=True)
        data = make()
        with open(path, 'wb') as f:
            f.write(data)
    return Image.open(path)


def haven(name, kind, ending='jpg'):
    """One map of a Poly Haven photo or plant, 1024 dots wide."""
    return kept(
        f'ph/{name}-{kind}.{ending}',
        lambda: load(
            json.loads(load('https://api.polyhaven.com/files/' + name))[kind]['1k'][ending]['url']
        ),
    )


def ambient(name, kind):
    """One map of an ambientCG photo or leaf set."""

    def make():
        z = zipfile.ZipFile(io.BytesIO(load(f'https://ambientcg.com/get?file={name}_1K-PNG.zip')))
        return z.read(next(n for n in z.namelist() if kind in n))

    return kept(f'ac/{name}-{kind}.png', make)


# ---------------------------------------------------------------- surfaces that repeat for ever
def lit(photo, normal=None, hollow=None, relief=0.9, light=(-0.55, 0.62), gamma=1.0):
    """The photo as numbers from 0 to 1, lit from above left."""
    c = np.asarray(photo.convert('RGB'), np.float32) / 255
    if normal is not None:
        n = np.asarray(normal.convert('RGB').resize(photo.size), np.float32) / 127.5 - 1
        c = c * np.clip(1 + relief * (n[..., 0] * light[0] + n[..., 1] * light[1]), 0.25, 1.9)[..., None]
    if hollow is not None:
        a = np.asarray(hollow.convert('L').resize(photo.size), np.float32) / 255
        c = c * (a[..., None] ** gamma)
    return np.clip(c, 0, 1)


def level(c, mean, contrast=1.0, colour=1.0):
    """Moves the mean of a picture to `mean`, so the model alone decides about its colour."""
    grey = c.mean(2, keepdims=True)
    c = grey + (c - grey) * colour
    now = c.reshape(-1, 3).mean(0)
    return np.clip((c - now) * contrast + np.asarray(mean, np.float32) / 255, 0, 1)


def flatten(c, wide=0.25):
    """Takes out the large light and dark places that show as a pattern from afar."""
    h, w = c.shape[:2]
    big = Image.fromarray((np.tile(c, (3, 3, 1)) * 255).astype(np.uint8)).resize((w * 3 // 8, h * 3 // 8))
    soft = np.asarray(big.filter(ImageFilter.GaussianBlur(w * wide / 8)).resize((w * 3, h * 3)), np.float32)
    soft = soft[h : 2 * h, w : 2 * w] / 255
    return np.clip(c * (soft.reshape(-1, 3).mean(0) / np.maximum(soft, 0.04)), 0, 1)


def save(name, c, size, quality=80):
    im = Image.fromarray((c * 255 + 0.5).astype(np.uint8)).resize(size, Image.LANCZOS)
    im.save(os.path.join(HERE, name + '.webp'), quality=quality, method=6)
    print(name, size, os.path.getsize(os.path.join(HERE, name + '.webp')))


def photo(name, relief, gamma=1.0, **rest):
    return lit(haven(name, 'Diffuse'), haven(name, 'nor_gl'), haven(name, 'AO'), relief, gamma=gamma, **rest)


def surfaces():
    bark = photo('bark_brown_02', 1.1)
    save('kabuk', level(bark, (150, 140, 124), 1.15, 0.8), (512, 1024), 78)
    tiles = photo('roof_09', 0.8, 1.2)
    save('kiremit', level(flatten(tiles, 0.4), (178, 171, 165), 1.15, 0.75), (1024, 1024), 88)
    brick = photo('large_red_bricks', 0.9)
    save('tugla', level(flatten(brick, 0.4), (182, 150, 132), 1.1, 0.8), (512, 512), 78)
    metal = photo('box_profile_metal_sheet', 1.0, 1.3)
    save('sac', level(metal.mean(2, keepdims=True).repeat(3, 2), (200, 200, 200), 1.9), (512, 512), 78)
    wall = photo('painted_plaster_wall', 1.3)
    save('siva', level(flatten(wall, 0.3), (238, 238, 236), 1.3, 0.5), (1024, 1024), 74)
    dirt = photo('worn_mossy_plasterwall', 0.8)
    save('kir', level(dirt, (176, 176, 166), 1.25, 1.2), (512, 512), 76)
    stone = photo('rock_wall_17', 0.9)
    save('tas', level(flatten(stone, 0.4), (158, 152, 142), 1.2, 0.55), (1024, 1024), 78)
    dry = photo('rock_wall_10', 1.2)
    save('kuru-tas', level(flatten(dry, 0.3), (140, 138, 126), 1.35, 0.45), (1024, 1024), 76)
    wood = photo('weathered_brown_planks', 0.9)
    save('tahta', level(flatten(wood, 0.4), (176, 164, 150), 1.35, 0.8), (1024, 1024), 76)

    # Leaves on the ground with patches of moss.
    litter, moss = photo('forest_leaves_04', 0.7), photo('forest_leaves_02', 0.7)
    k = np.clip((noise(1024, 5, 3) + 0.5 * noise(1024, 13, 4)) * 1.6 + 0.35, 0, 1)[..., None]
    save('orman', level(flatten(litter * (1 - k) + moss * k, 0.25), (112, 100, 62), 0.95, 0.8), (1024, 1024), 72)
    grass = lit(ambient('Grass001', 'Color'), None)
    weeds = photo('forrest_ground_01', 0.8)
    k = np.clip((noise(1024, 6, 9) + 0.6 * noise(1024, 17, 10)) * 2.2 - 0.25, 0, 1)[..., None] * 0.55
    # As bright and green as the lawn in our own garden, the two meet at its gates.
    meadow = level(flatten(grass, 0.2), (98, 118, 52), 1.15, 1.0) * (1 - k)
    meadow = meadow + level(flatten(weeds, 0.2), (110, 122, 64), 1.1, 1.0) * k
    save('cayir', np.clip(meadow, 0, 1), (1024, 1024), 72)
    # Concrete: poured in one piece, worn by rain, cracked by the winters.
    clean, crack = photo('dirty_concrete', 0.6), photo('cracked_concrete_02', 1.2)
    k = np.clip((noise(1024, 4, 6) + 0.4 * noise(1024, 11, 7)) * 1.3 + 0.55, 0, 1)[..., None]
    road = level(clean, (196, 193, 186), 1.05, 0.7) * (1 - k) + level(flatten(crack, 0.3), (190, 187, 178), 1.5, 0.6) * k
    save('beton', np.clip(road, 0, 1), (1024, 1024), 74)
    track = photo('rocky_trail', 0.9)
    save('cakil', level(flatten(track, 0.3), (182, 168, 148), 1.25, 0.9), (1024, 1024), 72)


def noise(size, cells, seed):
    """Soft endless noise from -1 to 1."""
    g = np.random.default_rng(seed).uniform(-1, 1, (cells, cells))
    t = np.arange(size) / size * cells
    i = t.astype(int)
    f = t - i
    f = f * f * (3 - 2 * f)
    a, b = i % cells, (i + 1) % cells
    low = g[np.ix_(a, a)] * (1 - f) + g[np.ix_(a, b)] * f
    high = g[np.ix_(b, a)] * (1 - f) + g[np.ix_(b, b)] * f
    return low * (1 - f[:, None]) + high * f[:, None]


# ---------------------------------------------------------------- plants, a sheet of 4 × 4 fields
CELL, FINE = 512, 2
S = CELL * FINE
NAMES = [
    ['gürgen', 'kayın', 'kestane', 'fındık'],
    ['ladin', 'ladin yan', 'çay', 'çay yan'],
    ['ot', 'çiçek', 'eğrelti', 'yaban'],
    ['ortanca', 'sarmaşık', 'meyve', 'başak'],
]


def cut(colour, hole):
    """All single leaves of a scanned page, each trimmed, with its tip up as it was laid."""
    im = colour.convert('RGB')
    if hole.mode.startswith('I'):
        hole = Image.fromarray((np.asarray(hole).astype(np.float32) / 257).astype(np.uint8))
    a = hole.convert('L').resize(im.size)
    im.putalpha(a)
    small = np.asarray(a.resize((256, 256))) > 90
    seen, boxes = np.zeros_like(small), []
    for y, x in zip(*np.nonzero(small)):
        if seen[y, x]:
            continue
        todo, xs, ys = [(y, x)], [], []
        seen[y, x] = True
        while todo:
            j, i = todo.pop()
            xs.append(i)
            ys.append(j)
            for q, p in ((j + 1, i), (j - 1, i), (j, i + 1), (j, i - 1)):
                if 0 <= q < 256 and 0 <= p < 256 and small[q, p] and not seen[q, p]:
                    seen[q, p] = True
                    todo.append((q, p))
        if len(xs) > 60:
            k = im.width / 256
            boxes.append([int(v * k) for v in (min(xs) - 1, min(ys) - 1, max(xs) + 2, max(ys) + 2)])
    return [im.crop(b) for b in sorted(boxes, key=lambda b: (b[1] // 200, b[0]))]


def graded(leaf, gain=(1, 1, 1), lift=1.0):
    c = np.asarray(leaf, np.float32).copy()
    c[..., :3] = np.clip(255 * (c[..., :3] / 255) ** (1 / lift) * np.asarray(gain), 0, 255)
    return Image.fromarray(c.astype(np.uint8))


class Sheet:
    def __init__(self, seed):
        self.im = Image.new('RGBA', (S, S), (0, 0, 0, 0))
        self.r = random.Random(seed)

    def leaf(self, leaf, at, angle, long, wide=1.0, light=1.0, warm=0.0, shadow=0.42):
        """Puts a leaf with its foot at `at`. Angle 0 points up, sizes in dots of the field."""
        h = max(6, int(long * FINE))
        w = max(3, int(leaf.width * h / leaf.height * wide))
        one = leaf.resize((w, h), Image.LANCZOS)
        c = np.asarray(one, np.float32).copy()
        # The two halves of a leaf catch the light in a different way.
        half = np.where(np.arange(w) < w / 2, 1.09, 0.89)[None, :, None]
        c[..., :3] *= half * light * np.asarray([1 + 0.16 * warm, 1 + 0.04 * warm, 1 - 0.3 * warm])
        one = Image.fromarray(np.clip(c, 0, 255).astype(np.uint8))
        box = Image.new('RGBA', (2 * h + 8, 2 * h + 8), (0, 0, 0, 0))
        box.paste(one, (h + 4 - w // 2, 4))
        box = box.rotate(-angle, Image.BICUBIC)
        x, y = int(at[0] * FINE - h - 4), int(at[1] * FINE - h - 4)
        # Only the place around the leaf is worked on, the sheet is far larger.
        room = 12 * FINE
        where = (x - room, y - room, x + box.width + room, y + box.height + room)
        here = self.im.crop(where)
        if shadow:
            # The leaf darkens what lies below it.
            dark = Image.new('L', here.size, 0)
            dark.paste(box.getchannel('A'), (room + 5 * FINE // 2, room + 8 * FINE // 2))
            dark = dark.filter(ImageFilter.GaussianBlur(3 * FINE)).point(lambda v: int(255 - v * shadow))
            r, g, b, a = here.split()
            here = Image.merge('RGBA', [ImageChops.multiply(v, dark) for v in (r, g, b)] + [a])
        here.alpha_composite(box, (room, room))
        self.im.paste(here, where[:2])

    def stem(self, points, wide, tint):
        d = ImageDraw.Draw(self.im)
        n = len(points) - 1
        for k in range(n):
            (x0, y0), (x1, y1) = points[k], points[k + 1]
            w = max(1, wide * (1 - 0.75 * k / n) * FINE)
            d.line([(x0 * FINE, y0 * FINE), (x1 * FINE, y1 * FINE)], fill=tint + (255,), width=round(w))

    def blade(self, x, foot, high, lean, wide, tint, dark=0.42):
        """A blade of grass, bent by its own weight."""
        d = ImageDraw.Draw(self.im)
        n = 14
        at = lambda t: (x + lean * t ** 2.1, foot - high * (t - 0.22 * abs(lean) / max(high, 1) * t**3))
        for k in range(n):
            (ax, ay), (bx, by) = at(k / n), at((k + 1) / n)
            p, q = wide * (1 - (k / n) ** 2) + 0.4, wide * (1 - ((k + 1) / n) ** 2) + 0.4
            light = dark + (1 - dark) * ((k + 0.5) / n) ** 0.8
            for side, more in ((-1, 0.86), (1, 1.1)):
                d.polygon(
                    [(v * FINE, u * FINE) for v, u in ((ax, ay), (ax + side * p, ay), (bx + side * q, by), (bx, by))],
                    fill=tuple(min(255, int(c * light * more)) for c in tint) + (255,),
                )
        return at(1)


def spray(kinds, seed, long, shoots=9, step=0.17, wide=(0.62, 1.0), reach=0.5, bark=(96, 80, 58), warm=0.5):
    """A leafy branch that grows from the middle of the lower edge."""
    s = Sheet(seed)
    r = s.r
    for layer, (light, share) in enumerate(((0.44, 0.8), (0.72, 0.95), (1.0, 1.0))):
        bend = r.uniform(-46, 46)
        line = lambda t: (CELL / 2 + bend * math.sin(t * 2.4), CELL - 4 - (CELL - 64) * t * share)
        ways = [[line(k / 10) for k in range(11)]]
        for k in range(shoots):
            t = 0.1 + 0.8 * (k + 0.5 * r.random()) / shoots
            side = 1 if (k + layer) % 2 else -1
            a = side * math.radians(r.uniform(38, 66) - 16 * t)
            size = CELL * reach * (0.55 + 0.75 * math.sin(math.pi * min(1, 0.22 + 0.74 * t))) * r.uniform(0.66, 0.98)
            x, y = line(t)
            curl = side * r.uniform(-0.35, 0.1)
            # No bare twig sticks out of the leaves.
            while size > 40:
                px, py = x + size * math.sin(a + curl), y - size * math.cos(a + curl) * 0.92
                if 40 < px < CELL - 40 and py > 44:
                    break
                size *= 0.9
            ways.append(
                [(x + size * u * math.sin(a + curl * u), y - size * u * math.cos(a + curl * u) * 0.92) for u in [n / 6 for n in range(7)]]
            )
        for way in ways:
            s.stem(way, 4.2 if way is ways[0] else 2.4, tuple(int(c * light) for c in bark))
        put = []
        for way in ways:
            n = max(3, int(1 / step * (1.7 if way is ways[0] else 1)))
            for k in range(1, n + 1):
                t = k / n * (len(way) - 1)
                i = min(len(way) - 2, int(t))
                f = t - i
                x = way[i][0] + (way[i + 1][0] - way[i][0]) * f
                y = way[i][1] + (way[i + 1][1] - way[i][1]) * f
                a = math.degrees(math.atan2(way[i + 1][0] - way[i][0], way[i][1] - way[i + 1][1]))
                turns = [r.uniform(-14, 14)] if k == n else [side * r.uniform(34, 74) for side in (1, -1)]
                put += [(x, y, a + q) for q in turns]
        r.shuffle(put)
        for x, y, a in put:
            size = long * r.uniform(0.72, 1.12)
            tip = (x + size * math.sin(math.radians(a)), y - size * math.cos(math.radians(a)))
            if not (12 < tip[0] < CELL - 12 and 12 < tip[1] < CELL - 4):
                continue
            s.leaf(r.choice(kinds), (x, y), a, size, r.uniform(*wide), light * r.uniform(0.82, 1.12), warm * r.uniform(-0.6, 1))
    return s.im


def needles(twigs, seed, droop=False):
    """A spruce branch. With `droop` its twigs hang down from it like a curtain."""
    s = Sheet(seed)
    r = s.r
    for light, share in ((0.42, 1.0), (0.7, 0.96), (1.0, 0.92)):
        line = lambda t: (CELL / 2 + 10 * math.sin(3 * t), CELL - 3 - (CELL - 74) * t)
        s.stem([line(k / 10) for k in range(11)], 7, tuple(int(c * light) for c in (92, 74, 54)))
        n = 15
        for k in range(n):
            for side in (1, -1):
                t = 0.03 + 0.95 * (k + 0.6 * r.random()) / n
                size = CELL * (0.5 if droop else 0.44) * share * (1.02 - t) ** 0.62 * r.uniform(0.76, 1.05) + 30
                a = side * (r.uniform(62, 84) if droop else r.uniform(44, 66))
                x, y = line(t)
                # Nothing may leave the field.
                room = (CELL / 2 - 14) / max(0.2, abs(math.sin(math.radians(a))))
                s.leaf(r.choice(twigs), (x, y), a, min(size, room), r.uniform(0.62, 0.9), light * r.uniform(0.85, 1.15), r.uniform(-0.3, 0.5), 0.3)
        s.leaf(twigs[0], line(0.86), 0, 78, 0.8, light, 0.3, 0.3)
    return s.im


def tea_top(old, young, seed):
    """The plucking table of a tea bush from above: dark leaves below, bright shoots on top."""
    s = Sheet(seed)
    r = s.r
    mid = CELL / 2
    spots = []
    for k in range(150):
        far, q = CELL * 0.4 * math.sqrt((k + 0.5) / 150), k * 2.39996
        far *= 1 + 0.09 * math.sin(3 * q) + 0.05 * math.sin(7 * q)
        spots.append((mid + far * math.cos(q), mid + far * math.sin(q)))
    for x, y in spots:
        s.leaf(r.choice(old), (x, y), r.uniform(0, 360), r.uniform(56, 82), r.uniform(0.7, 1), r.uniform(0.3, 0.5), -0.2)
    r.shuffle(spots)
    for x, y in spots:
        s.leaf(r.choice(old), (x, y), r.uniform(0, 360), r.uniform(50, 72), r.uniform(0.6, 1), r.uniform(0.55, 0.92), r.uniform(-0.2, 0.4))
    for x, y in spots[:64]:
        turn = r.uniform(0, 360)
        for n in range(r.choice((2, 3, 3))):
            s.leaf(r.choice(young), (x, y), turn + n * 128 + r.uniform(-20, 20), r.uniform(30, 48), r.uniform(0.42, 0.7), r.uniform(0.92, 1.12), r.uniform(0.2, 0.9), 0.5)
    return s.im


def tea_side(old, young, seed):
    """The flank of a tea bush: shoots side by side that end in two leaves and a bud."""
    s = Sheet(seed)
    r = s.r
    for light, count, low in ((0.34, 17, 0.8), (0.6, 15, 0.86), (0.94, 13, 0.9)):
        order = list(range(count))
        r.shuffle(order)
        for k in order:
            x = 40 + (CELL - 80) * (k + 0.5 + r.uniform(-0.4, 0.4)) / count
            high = CELL * low * r.uniform(0.78, 1.0) * (1 - 0.3 * abs(2 * x / CELL - 1) ** 3)
            lean = r.uniform(-30, 30)
            line = lambda t: (min(CELL - 30, max(30, x + lean * t * t)), CELL - 3 - high * t)
            s.stem([line(n / 6) for n in range(7)], 3.4, tuple(int(c * light) for c in (104, 104, 58)))
            n = 9
            for q in range(n):
                t = 0.05 + 0.86 * q / n
                px, py = line(t)
                for side in (1, -1):
                    a = side * r.uniform(34, 84)
                    size = r.uniform(50, 74) * (1 - 0.25 * t)
                    if not 8 < px + size * math.sin(math.radians(a)) < CELL - 8:
                        continue
                    s.leaf(r.choice(old), (px, py), a, size, r.uniform(0.55, 1), light * (0.42 + 0.62 * t) * r.uniform(0.85, 1.1), r.uniform(-0.2, 0.4))
            for a in (r.uniform(18, 44), -r.uniform(18, 44), r.uniform(-7, 7)):
                s.leaf(r.choice(young), line(0.93), a, r.uniform(32, 46), r.uniform(0.4, 0.66), min(1.1, light * 1.12), r.uniform(0.2, 0.9))
    return s.im


GREENS = [(108, 144, 54), (88, 130, 46), (128, 154, 66), (76, 116, 42), (148, 152, 82)]


def grass(seed, count, tall, lean=1.0, thin=3.2, middle=0.36):
    s = Sheet(seed)
    r = s.r
    tips = []
    for k in range(count):
        x = CELL / 2 + CELL * middle * (r.random() + r.random() - 1)
        high = CELL * tall * r.uniform(0.42, 1) * (0.55 + 0.45 * k / count)
        way = ((x - CELL / 2) * r.uniform(0.35, 1.1) + r.uniform(-60, 60)) * lean
        way = max(12 - x, min(CELL - 12 - x, way))
        light = 0.55 + 0.45 * k / count
        tint = tuple(c * light * r.uniform(0.88, 1.12) for c in r.choice(GREENS))
        tips.append(s.blade(x, CELL - 1, high, way, r.uniform(0.7, 1.2) * thin, tint))
    return s, tips


def meadow_flowers(heads, blooms):
    s, tips = grass(21, 74, 0.74, 0.9, 2.4)
    r = s.r
    tips = [t for t in tips if t[1] < CELL * 0.62]
    r.shuffle(tips)
    for k, (x, y) in enumerate(tips[:26]):
        x, y = min(CELL - 34, max(34, x)), max(34, y)
        if k % 4 == 0:
            head, size = r.choice(heads), r.uniform(34, 44)
            s.leaf(head, (x, y + size / 2), 0, size, r.uniform(0.7, 1), 1.05, 0, 0.3)
        elif k % 4 == 1:
            head, size = r.choice(blooms), r.uniform(30, 40)
            s.leaf(head, (x, y + size / 2), 0, size, r.uniform(0.7, 1), 1.0, 0, 0.3)
        else:
            daisy(s, x, y, r.uniform(12, 17), (250, 249, 244) if k % 4 == 2 else (206, 168, 226))
    return s.im


def daisy(s, x, y, size, tint):
    d = ImageDraw.Draw(s.im)
    flat, turn = s.r.uniform(0.5, 0.95), s.r.uniform(0, 1)
    for k in range(15):
        a = turn + k * 2 * math.pi / 15
        ring = []
        for u, v in ((0.2, 0), (0.6, 0.13), (0.95, 0.1), (1, 0), (0.95, -0.1), (0.6, -0.13)):
            p, q = u * math.cos(a) - v * math.sin(a), u * math.sin(a) + v * math.cos(a)
            ring.append(((x + size * p) * FINE, (y + size * q * flat) * FINE))
        light = s.r.uniform(0.84, 1)
        d.polygon(ring, fill=tuple(int(c * light) for c in tint) + (255,))
    m = size * 0.3
    d.ellipse([(x - m) * FINE, (y - m * flat) * FINE, (x + m) * FINE, (y + m * flat) * FINE], fill=(226, 172, 44, 255))


def fern(fronds):
    """A single frond, foot down."""
    s = Sheet(3)
    s.leaf(fronds, (CELL / 2, CELL - 6), 0, CELL - 22, 2.5, 1.0, 0.2, 0)
    return s.im


def weeds(broad, nettles):
    s = Sheet(31)
    r = s.r
    for light, count in ((0.42, 17), (0.7, 15), (1.0, 13)):
        for k in range(count):
            a = math.radians(-74 + 148 * (k + r.random()) / count)
            long = CELL * r.uniform(0.26, 0.62) * (1 - 0.3 * abs(math.sin(a)))
            foot, top = (CELL / 2 + 60 * math.sin(a), CELL - 6), (CELL / 2 + (60 + long) * math.sin(a), CELL - 10 - long * math.cos(a) ** 0.6)
            s.stem([foot, ((foot[0] + top[0]) / 2, (foot[1] + top[1]) / 2 - 12), top], 3, tuple(int(c * light) for c in (112, 128, 66)))
            size = r.uniform(92, 128)
            s.leaf(r.choice(broad), (top[0], min(CELL - 8, top[1] + size * 0.42)), math.degrees(a) * 0.6, size, r.uniform(0.7, 1), light * r.uniform(0.85, 1.1), r.uniform(-0.2, 0.4))
    for x, high, lean in ((150, 0.86, -26), (262, 0.94, 14), (372, 0.8, 30)):
        line = lambda t: (x + lean * t, CELL - 4 - CELL * high * t)
        s.stem([line(k / 5) for k in range(6)], 5, (92, 104, 56))
        for k in range(8):
            t = 0.2 + 0.78 * k / 8
            for side in (1, -1):
                s.leaf(r.choice(nettles), line(t), side * r.uniform(50, 96), 78 * (1.15 - 0.75 * t), 0.8, r.uniform(0.8, 1.05), 0.2)
        s.leaf(r.choice(nettles), line(0.97), 0, 40, 0.8, 1.1, 0.4)
    return s.im


def hydrangea():
    """One round head of white flowers. The model gives it pink or blue."""
    s = Sheet(41)
    r = s.r
    d = ImageDraw.Draw(s.im)
    spots = []
    for k in range(230):
        far, q = CELL * 0.43 * math.sqrt((k + 0.5) / 230), k * 2.39996
        spots.append((far, q))
    for far, q in sorted(spots, key=lambda v: -v[0] + r.uniform(-30, 30)):
        x, y = CELL / 2 + far * math.cos(q), CELL / 2 + far * math.sin(q) * 0.94
        out = far / (CELL * 0.43)
        light = (1 - 0.42 * out**2) * (1 - 0.2 * math.sin(q) * out) * r.uniform(0.84, 1.04)
        size, turn = 21 * (1 - 0.25 * out), r.uniform(0, 1.6)
        for n in range(4):
            a = turn + n * math.pi / 2
            px, py = x + size * 0.52 * math.cos(a), y + size * 0.52 * math.sin(a)
            for grow, k in ((0.62, 0.86), (0.56, 1.0)):
                m = size * grow
                tint = tuple(min(255, int(c * light * k)) for c in (246, 240, 246))
                d.ellipse([(px - m) * FINE, (py - m) * FINE, (px + m) * FINE, (py + m) * FINE], fill=tint + (255,))
        d.ellipse([(x - 2.4) * FINE, (y - 2.4) * FINE, (x + 2.4) * FINE, (y + 2.4) * FINE], fill=(214, 214, 186, 255))
    return s.im


def ivy(leaves):
    s = Sheet(51)
    r = s.r
    for light, count in ((0.4, 120), (0.7, 100), (1.0, 76)):
        for k in range(count):
            far, q = CELL * 0.42 * math.sqrt((k + 0.5) / count), k * 2.39996 + light * 9
            far *= 1 + 0.12 * math.sin(4 * q) + 0.06 * math.sin(9 * q)
            x, y = CELL / 2 + far * math.cos(q) * 0.96, CELL / 2 + far * math.sin(q) * 0.96 + 24
            s.leaf(r.choice(leaves), (x, min(y, CELL - 16)), r.uniform(-70, 70), r.uniform(40, 62), r.uniform(0.8, 1.1), light * r.uniform(0.8, 1.1), r.uniform(-0.3, 0.3))
    return s.im


def ears():
    """High grass of the verges with its ears."""
    s, tips = grass(61, 58, 0.9, 0.7, 2.2, 0.32)
    d = ImageDraw.Draw(s.im)
    for x, y in tips[::2]:
        x, y = min(CELL - 20, max(20, x)), max(26, y)
        for k in range(16):
            px, py = x + s.r.uniform(-4.5, 4.5) * (1 - abs(k - 6) / 14), y + k * 2.6 - 14
            tint = tuple(int(c * s.r.uniform(0.8, 1.1)) for c in (188, 170, 116))
            d.ellipse([(px - 2) * FINE, (py - 3.2) * FINE, (px + 2) * FINE, (py + 3.2) * FINE], fill=tint + (255,))
    return s.im


def plants():
    page = lambda n, **k: [graded(v, **k) for v in cut(ambient(n, 'Color'), ambient(n, 'Opacity'))]
    grown = lambda n, c='Diffuse', a='Alpha': cut(haven(n, c, 'png'), haven(n, a, 'png'))
    alder = page('LeafSet024', gain=(0.98, 0.94, 0.92))
    beech = page('LeafSet014', gain=(0.8, 0.8, 0.72))
    chestnut = page('LeafSet001', gain=(1.05, 1.12, 0.82), lift=1.35) + page('LeafSet005', gain=(1.0, 0.98, 0.62), lift=1.05)[1:]
    hazel = page('LeafSet009', gain=(0.68, 0.76, 0.86))
    ivies = page('LeafSet017', gain=(0.86, 0.95, 0.7), lift=1.1)
    fruit = page('LeafSet024', gain=(0.84, 0.8, 0.86)) + page('LeafSet014', gain=(0.62, 0.68, 0.6))
    old = page('LeafSet001', gain=(0.92, 1.12, 0.7), lift=1.3)
    young = [graded(v, gain=(0.92, 0.98, 0.6)) for v in page('LeafSet022')[1:3] + page('LeafSet022')[4:]]
    # The page holds the bark of the fir too. Its twigs are the pieces taller than wide or square.
    fir = [graded(v, gain=(0.86, 1.06, 0.84), lift=1.42) for v in grown('fir_tree_01', 'twig_diff', 'twig_alpha') if 60 < v.height < 520 and v.width > 60 and v.width < 1.3 * v.height]
    fronds = sorted((v for v in grown('fern_02') if v.height > 500), key=lambda v: -v.height)
    broad = page('LeafSet025', gain=(0.82, 0.86, 0.72))
    nettle = [v for v in grown('nettle_plant') if 110 < v.height < 330 and 90 < v.width < 260]
    flowers = [v for v in grown('dandelion_01') if 180 < v.height < 280 and 150 < v.width < 280 and np.asarray(v)[..., 0].mean() > 90]
    blooms = [v for v in grown('celandine_01') if 80 < v.height < 180 and 80 < v.width < 180 and np.asarray(v)[..., 0].mean() > 90]
    for name, group in dict(fir=fir, fronds=fronds, broad=broad, nettle=nettle, flowers=flowers, blooms=blooms).items():
        print(name, [v.size for v in group])
    jobs = {
        'gürgen': lambda: spray(alder, 1, 47, 9, 0.17),
        'kayın': lambda: spray(beech, 2, 50, 10, 0.17),
        'kestane': lambda: spray(chestnut, 3, 74, 8, 0.24, (0.6, 0.95)),
        'fındık': lambda: spray(hazel, 4, 76, 8, 0.26, (0.7, 1.0), bark=(112, 92, 66)),
        'ladin': lambda: needles(fir, 5),
        'ladin yan': lambda: needles(fir, 6, True),
        'çay': lambda: tea_top(old, young, 7),
        'çay yan': lambda: tea_side(old, young, 8),
        'ot': lambda: grass(9, 150, 0.9)[0].im,
        'çiçek': lambda: meadow_flowers(flowers, blooms),
        'eğrelti': lambda: fern(fronds[0]),
        'yaban': lambda: weeds(broad, nettle),
        'ortanca': hydrangea,
        'sarmaşık': lambda: ivy(ivies),
        'meyve': lambda: spray(fruit, 15, 58, 9, 0.2, (0.55, 0.85)),
        'başak': ears,
    }
    w = CELL * 4
    whole = Image.new('RGBA', (w, w), (0, 0, 0, 0))
    for j, row in enumerate(NAMES):
        for i, name in enumerate(row):
            one = premultiplied(jobs[name]())
            # A free rim, so no field shows at the edge of its neighbour.
            rim = Image.new('L', (CELL, CELL), 0)
            ImageDraw.Draw(rim).rectangle([5, 5, CELL - 6, CELL - 1], fill=255)
            one.putalpha(ImageChops.multiply(one.getchannel('A'), rim))
            whole.paste(one, (i * CELL, j * CELL))
    whole = fill_holes(whole)
    whole.save(os.path.join(HERE, 'yaprak.webp'), quality=80, alpha_quality=80, method=6, exact=True)
    # The model script draws whole trees with the same sheet and reads this smaller copy.
    whole.resize((w // 2, w // 2), Image.BOX).save(os.path.join(HERE, 'yaprak.png'), optimize=True)
    for n in ('yaprak.webp', 'yaprak.png'):
        print(n, os.path.getsize(os.path.join(HERE, n)))


def premultiplied(im):
    """Smaller by FINE without dark seams."""
    c = np.asarray(im, np.float32)
    a = c[..., 3:] / 255
    box = lambda v: v.reshape(CELL, FINE, CELL, FINE, -1).mean((1, 3))
    rgb, alpha = box(c[..., :3] * a), box(a)
    out = np.concatenate([rgb / np.maximum(alpha, 1e-4), alpha * 255], 2)
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))


def fill_holes(im):
    """Colours run on into the holes, so no dark seam shows around a leaf from afar."""
    c = np.asarray(im, np.float32)
    rgb, a = c[..., :3], (c[..., 3:] > 100).astype(np.float32)
    out, known = rgb * a, a.copy()
    size = im.width
    for k in range(1, 9):
        n = size >> k
        box = lambda v: v.reshape(n, size // n, n, size // n, -1).mean((1, 3))
        low, part = box(rgb * a), box(a)
        colour = np.where(part > 0.002, low / np.maximum(part, 1e-4), 0)
        big = np.asarray(
            [np.asarray(Image.fromarray(colour[..., q].astype(np.float32)).resize((size, size), Image.NEAREST)) for q in range(3)]
        ).transpose(1, 2, 0)
        have = np.asarray(Image.fromarray((part[..., 0] > 0.002).astype(np.float32)).resize((size, size), Image.NEAREST))[..., None]
        new = (known < 0.5) & (have > 0.5)
        out = np.where(new, big, out)
        known = np.where(new, 1, known)
    out = np.where(known > 0.5, out, (96, 118, 56))
    return Image.fromarray(np.concatenate([np.clip(out, 0, 255), c[..., 3:]], 2).astype(np.uint8))


# ---------------------------------------------------------------- what one sees behind the windows
def windows():
    """Rooms by day in a sheet of 4 × 3 fields: lace, drapes, blinds, pots on the sill. The last
    row shows the inside of a car from the side and from the front, a barn and the pane of a door."""
    n = 256
    x, y = np.meshgrid((np.arange(n) + 0.5) / n, (np.arange(n) + 0.5) / n)
    r = np.random.default_rng(12)

    def folds(count, seed, deep=0.3):
        """Cloth hanging in folds, from dark to bright."""
        g = np.random.default_rng(seed)
        bend = 0.012 * np.sin(y * 5 + g.uniform(0, 6)) + 0.02 * noise(n, 5, seed)
        t = (x + bend) * count + 0.35 * np.sin(x * count * 1.7 + g.uniform(0, 6))
        f = 0.5 + 0.5 * np.sin(2 * np.pi * t)
        return (1 - deep) + deep * f**0.7 - 0.06 * y

    def room(seed):
        """A dim room: a pale wall, a darker floor, some furniture and a picture."""
        g = np.random.default_rng(seed)
        c = np.empty((n, n, 3), np.float32)
        c[:] = np.asarray(g.choice([[92, 88, 80], [84, 92, 94], [98, 86, 72]])) * 0.62
        c *= (1.1 - 0.5 * np.hypot(x - 0.5, y - 0.35))[..., None]
        c[y > 0.74] *= 0.55
        a = g.uniform(0.05, 0.5)
        c[(x > a) & (x < a + 0.42) & (y > 0.52)] = (44, 34, 26)
        b = g.uniform(0.2, 0.6)
        c[(x > b) & (x < b + 0.17) & (y > 0.2) & (y < 0.36)] = (118, 112, 96)
        return c

    def over(c, tint, cloth, where, thick):
        k = (np.clip(where, 0, 1) * thick)[..., None]
        return c * (1 - k) + np.asarray(tint, np.float32) * cloth[..., None] * k

    lace, soft = (236, 236, 230), lambda v, w=0.01: np.clip(v / w + 0.5, 0, 1)
    dots = 0.9 + 0.1 * (np.sin(x * 130) * np.sin(y * 130) > 0.2)
    hem = 1 + 0.1 * (np.abs(y - 0.94) < 0.012) - 0.16 * soft(y - 0.955)
    full = over(room(1), lace, folds(11, 2, 0.26) * dots * hem, np.ones_like(x), 0.86)
    parted = over(room(2), lace, folds(13, 3) * dots, soft(np.abs(x - 0.52) - 0.1 - 0.16 * y**2), 0.88)
    parted = over(parted, (176, 150, 118), folds(17, 4, 0.4), soft(0.13 - y + 0.02 * np.sin(x * 31)), 1)
    drapes = over(room(3), lace, folds(12, 5) * dots, np.ones_like(x), 0.72)
    drapes = over(drapes, (168, 128, 96), folds(16, 6, 0.5), soft(np.abs(x - 0.5) - 0.29 - 0.05 * np.sin(y * 3)), 1)
    pots = over(room(4), lace, folds(12, 7) * dots, soft(0.46 - y + 0.015 * np.sin(x * 40)), 0.9)
    for u in (0.2, 0.47, 0.74):
        u += r.uniform(-0.04, 0.04)
        for _ in range(46):
            q, d = r.uniform(0, 6.3), r.uniform(0, 0.11) ** 0.8
            leaf = np.hypot((x - u - d * math.cos(q)) * 1.2, y - 0.74 - d * math.sin(q)) < r.uniform(0.012, 0.03)
            pots[leaf] = np.asarray([(52, 92, 36), (76, 118, 48), (196, 66, 88)][min(2, int(r.uniform(0, 2.5)))])
        pots[(np.abs(x - u) < 0.075 - 0.03 * (y - 0.84) * 6) & (y > 0.84)] = (158, 92, 62)
    blind = over(room(5), (214, 206, 188), 0.92 + 0.08 * np.sin(y * 260) - 0.05 * y, soft(0.62 - y), 1)
    side = over(room(6), (204, 196, 178), folds(15, 8, 0.45), soft(0.3 - x + 0.06 * np.sin(y * 3)), 1)
    half = over(room(7), (226, 214, 204), folds(15, 9) * dots, soft(y - 0.48) + soft(0.12 - y), 0.95)
    thin = over(room(8), lace, folds(9, 10, 0.2), np.ones_like(x), 0.52)
    all_ = [full, parted, drapes, pots, blind, side, half, thin]

    def blob(c, u, v, w, h, tint, turn=0.0, power=3.0):
        p, q = x - u, y - v
        p, q = p * math.cos(turn) + q * math.sin(turn), q * math.cos(turn) - p * math.sin(turn)
        k = np.clip((1 - np.abs(p / w) ** power - np.abs(q / h) ** power) * 8, 0, 1)[..., None]
        c[:] = c * (1 - k) + np.asarray(tint, np.float32) * (1.15 - 0.5 * (y - v + h) / (2 * h))[..., None] * k

    # A car from the side, its front to the right: seats, headrests, wheel. The far windows let light in.
    car = np.empty((n, n, 3), np.float32)
    car[:] = (30, 32, 36)
    for a, b in ((0.06, 0.45), (0.51, 0.86)):
        car[(x > a) & (x < b) & (y > 0.1) & (y < 0.7)] = (134, 146, 160)
    for u in (0.24, 0.6):
        blob(car, u, 0.72, 0.085, 0.4, (74, 70, 66), -0.16)
        blob(car, u - 0.055, 0.24, 0.05, 0.1, (66, 62, 58), -0.16)
    blob(car, 0.8, 0.62, 0.014, 0.2, (24, 24, 26), 0.42)
    blob(car, 0.95, 0.86, 0.13, 0.2, (40, 40, 44))
    # And from the front: two seats, the mirror, the wheel on the left of the driver's side.
    cab = np.empty((n, n, 3), np.float32)
    cab[:] = (44, 48, 54)
    cab[(np.abs(x - 0.5) < 0.36) & (y > 0.12) & (y < 0.52)] = (128, 140, 154)
    for u in (0.28, 0.72):
        blob(cab, u, 0.66, 0.14, 0.34, (72, 68, 64))
        blob(cab, u, 0.27, 0.07, 0.09, (64, 60, 56))
    blob(cab, 0.5, 0.1, 0.075, 0.035, (18, 18, 20))
    ring = np.hypot((x - 0.72) * 1.0, (y - 0.8) * 1.15)
    cab[np.abs(ring - 0.13) < 0.014] = (16, 16, 18)
    blob(cab, 0.5, 1.0, 0.62, 0.15, (30, 30, 33))
    barn = room(9) * 0.5
    for u, h in ((0.2, 0.5), (0.34, 0.62), (0.7, 0.4)):
        blob(barn, u, 1 - h / 2, 0.012, h / 2, (96, 74, 48), 0.08)
    blob(barn, 0.68, 0.8, 0.2, 0.16, (112, 98, 60))
    # Rippled glass of a door, bright where the hall behind it is.
    ice = 0.62 + 0.22 * noise(n, 26, 14) + 0.2 * noise(n, 9, 15)
    door = np.asarray((186, 196, 192), np.float32) * ice[..., None]
    all_ += [car, cab, barn, door]
    # It is darkest under the lintel, and the frame throws a shade on the cloth.
    dim = np.clip(0.62 + y * 1.1, 0, 1) * np.clip(0.7 + np.minimum(x, 1 - x) * 5, 0, 1)
    all_[:8] = [c * dim[..., None] for c in all_[:8]]
    rows = [np.concatenate(all_[k : k + 4], 1) for k in (0, 4, 8)]
    save('pencere', np.clip(np.concatenate(rows, 0) / 255, 0, 1), (1024, 768), 80)


os.makedirs(HERE, exist_ok=True)
if not ONLY or 'yuzey' in ONLY:
    surfaces()
if not ONLY or 'pencere' in ONLY:
    windows()
if not ONLY or 'yaprak' in ONLY:
    plants()
