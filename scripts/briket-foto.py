"""Makes assets/doku/briket.webp: the walls of the brick house in İnce as they really are. Run once, by hand:

    python3 scripts/briket-foto.py <folder with the photos 2.jpg, 3.jpg, 4.jpg and 5.jpg>

It needs Python with Pillow and numpy. The owner took the photos on foot, they are not part of the
project. Where each camera stood was solved from the corners of the house. So every wall can be read
from them straight on, and what stood before it is filled with the blocks beside it. Places are
centimetres in the frame of the house, see scripts/briket-ev.mjs: s along the front from the corner at
the side road, d from the front into the house, w up from its floor. The same file says which part of
the picture lies where.
"""

import os, random, sys
import numpy as np
from PIL import Image, ImageFilter

HERE = os.path.join(os.path.dirname(__file__), '..', 'assets', 'doku')
WIDE, HIGH, SCALE = 1536, 1280, 1.6
# The lens, then for each photo the place of the camera and its yaw, pitch and roll.
LENS = 3203.5
CAMERAS = {
    2: (1183.63, -1953.15, 39.64, -0.41766, 0.05445, 0.02177),
    3: (180.83, -846.46, 106.94, 1.06241, -0.06072, 0.02727),
    4: (222.01, -843.42, 116.49, -0.49554, -0.07866, 0.0558),
    5: (-43.84, -494.88, 129.29, -0.13643, -0.03408, 0.04773),
}
SIZE = (3024, 4032)
photos = {}


def turned(yaw, pitch, roll):
    f = np.array([np.sin(yaw) * np.cos(pitch), np.cos(yaw) * np.cos(pitch), np.sin(pitch)])
    r = np.array([np.cos(yaw), -np.sin(yaw), 0.0])
    u = np.cross(r, f)
    return np.array([r * np.cos(roll) + u * np.sin(roll), r * np.sin(roll) - u * np.cos(roll), f])


def read(n, a, b, c, d, w, h, fine=2):
    """A flat piece of wall seen straight on: its corners from the lower left one on, its size in dots."""
    if n not in photos:
        photos[n] = np.asarray(Image.open(os.path.join(sys.argv[1], f'{n}.jpg')).convert('RGB'), np.float32)
    im = photos[n]
    a, b, c, d = (np.asarray(p, float) for p in (a, b, c, d))
    u = ((np.arange(w * fine) + 0.5) / (w * fine))[None, :, None]
    v = 1 - ((np.arange(h * fine) + 0.5) / (h * fine))[:, None, None]
    q = (a * (1 - u) + b * u) * (1 - v) + (d * (1 - u) + c * u) * v - CAMERAS[n][:3]
    x, y, z = (np.einsum('ijk,k->ij', q, row) for row in turned(*CAMERAS[n][3:]))
    x, y = SIZE[0] / 2 + LENS * x / z, SIZE[1] / 2 + LENS * y / z
    x, y = np.clip(x, 0, SIZE[0] - 2), np.clip(y, 0, SIZE[1] - 2)
    i, j = x.astype(int), y.astype(int)
    p, q = (x - i)[..., None], (y - j)[..., None]
    out = (im[j, i] * (1 - p) + im[j, i + 1] * p) * (1 - q) + (im[j + 1, i] * (1 - p) + im[j + 1, i + 1] * p) * q
    return out.reshape(h, fine, w, fine, 3).mean((1, 3))


def front(n, s0, s1, w0, w1, scale=SCALE):
    w, h = round((s1 - s0) * scale), round((w1 - w0) * scale)
    return read(n, (s0, 0, w0), (s1, 0, w0), (s1, 0, w1), (s0, 0, w1), w, h)


def like(piece, model, other):
    """Gives a piece the light another photo saw on the same place."""
    a, b = piece.reshape(-1, 3), other.reshape(-1, 3)
    have, want = b.mean(0), model.reshape(-1, 3).mean(0)
    grow = model.reshape(-1, 3).std(0) / np.maximum(b.std(0), 1)
    return ((a - have) * np.clip(grow, 0.8, 1.3) + want).reshape(piece.shape)


# ---------------------------------------------------------------- the front, 967 × 347 cm
LEFT, RIGHT, LOW, TOP = 0, 967, -62, 285


class Front:
    def __init__(self):
        self.c = front(2, LEFT, RIGHT, LOW, TOP)

    def spot(self, s0, s1, w0, w1):
        x0, x1 = round((s0 - LEFT) * SCALE), round((s1 - LEFT) * SCALE)
        return slice(round((TOP - w1) * SCALE), round((TOP - w0) * SCALE)), slice(x0, x1)

    def put(self, piece, s0, w1, soft=5):
        """Lays a piece on the wall, its edges fade into what is there."""
        h, w = piece.shape[:2]
        y, x = round((TOP - w1) * SCALE), round((s0 - LEFT) * SCALE)
        h, w = min(h, self.c.shape[0] - y), min(w, self.c.shape[1] - x)
        far = lambda n: np.full(n, 1e3)
        edge = lambda n, first, last: np.minimum(
            1, np.minimum(np.arange(n) + 1 if first else far(n), n - np.arange(n) if last else far(n)) / soft
        )
        k = edge(h, y > 0, y + h < self.c.shape[0])[:, None] * edge(w, x > 0, x + w < self.c.shape[1])[None]
        was = self.c[y : y + h, x : x + w]
        self.c[y : y + h, x : x + w] = was + (piece[:h, :w] - was) * k[..., None]

    def copy(self, to, source, flip=False):
        """Covers a place with another one of the same size, given by its left end and its upper edge."""
        s0, s1, w0, w1 = to
        a, top = source
        piece = self.c[self.spot(a, a + s1 - s0, top - (w1 - w0), top)].copy()
        self.put(piece[:, ::-1] if flip else piece, s0, w1)


def facade():
    f = Front()
    # Both ends were seen better from close by, `off` lays their ledge on the line of the other photo.
    for n, off, (s0, s1, w0, w1), (a0, a1, b0, b1) in [
        (4, 3, (0, 150, 186, 285), (10, 145, 215, 260)),
        (4, 0, (0, 41, -14, 186), (4, 38, 60, 180)),
        (3, 2, (795, 967, -62, 285), (860, 950, 60, 260)),
    ]:
        piece = like(front(n, s0, s1, w0 - off, w1 - off), f.c[f.spot(a0, a1, b0, b1)], front(n, a0, a1, b0, b1))
        f.put(piece, s0, w1, 5 if s1 < 100 else 20)
    # The shadow of the pole.
    f.copy((664, 696, 186, 285), (702, 285))
    f.copy((661, 693, 74, 200), (692, 200))
    f.copy((630, 693, -62, 75), (692, 75))
    # The pole, its cable and the pipe with its shadow.
    f.copy((328, 367, 186, 285), (289, 285))
    f.copy((374, 472, 214, 285), (226, 285))
    f.copy((466, 566, 205, 285), (700, 285))
    f.copy((485, 523, 140, 206), (521, 156))
    f.copy((485, 523, -22, 141), (523, 141))
    # Weeds, the heap of stones, the tap.
    f.copy((742, 815, -10, 62), (815, 62))
    f.copy((633, 798, -62, -22), (796, -22), flip=True)
    f.copy((470, 635, -62, -22), (800, -22))
    f.copy((8, 41, -14, 60), (8, 135), flip=True)
    return f


# ---------------------------------------------------------------- a field of dark blocks, 300 × 200 cm
def field(dots=704, high=469):
    # Whole blocks beside the right window: the height of their course, from joint to joint.
    courses = [(177.7, 200), (155, 177.7), (127.3, 155), (102.3, 127.3), (75, 102.3), (48.4, 75), (24.6, 48.4), (0, 24.6)]
    blocks = [
        (0, 799.3, 856.7), (0, 856.7, 904), (1, 888, 951.6), (2, 867.3, 924.3), (3, 900, 952), (4, 875.5, 921.2),
        (5, 899.3, 950), (6, 815.7, 861.8), (6, 861.8, 913.4), (7, 801.3, 842.7), (7, 842.7, 884.8), (7, 884.8, 930.2),
    ]  # fmt: skip
    chance, c = random.Random(7), np.zeros((high, dots, 3), np.float32)
    last = None
    for row in range(8):
        y0, y1 = round(high * row / 8), round(high * (row + 1) / 8)
        joints = [round(dots * (k + (0.5 if row % 2 else 0)) / 6) for k in range(7)]
        for x0, x1 in zip(joints, joints[1:]):
            pick = chance.choice([b for b in blocks if b != last])
            last = pick
            w0, w1 = courses[pick[0]]
            piece = read(3, (pick[1], 0, w0), (pick[2], 0, w0), (pick[2], 0, w1), (pick[1], 0, w1), x1 - x0, y1 - y0)
            if chance.random() < 0.5:
                piece = piece[:, ::-1]
            c[y0:y1, np.arange(x0, x1) % dots] = piece * (0.94 + 0.13 * chance.random())
    return c


# ---------------------------------------------------------------- the wall of field stones, 800 × 138 cm
def stones():
    c = read(5, (-570, 539, -13), (-424, 1340, -13), (-424, 1340, 120), (-570, 539, 125), 1280, 224)
    # It stood in the shade. Its stones come out as dark as in the sun and the mortar nearly white.
    c = np.asarray(Image.fromarray(c.clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6)), np.float32)
    grey = c.mean(2, keepdims=True)
    c = (grey + (c - grey) * 0.8) / 255
    return np.clip((c - 0.03) * 1.9, 0.02, 1) ** 0.72 * np.array([255, 250, 238])


f = facade()
whole = np.zeros((HIGH, WIDE, 3), np.float32) + np.array([120, 112, 96])
whole[: f.c.shape[0], : min(WIDE, f.c.shape[1])] = f.c[:, :WIDE]
y, x = f.spot(43, 463, LOW, 185)
whole[y, x] = np.array([150, 142, 126])
# The hole of the porch has room for its own walls: the plaster on the left, the whitewash at the back.
top = round((TOP - 185) * SCALE)
back = read(4, (51, 112, -12), (141, 112, -12), (141, 112, 183), (51, 112, 183), 200, 312)
# The logs before it.
back[205:] = back[205 - (312 - 205) : 205][::-1]
side = read(4, (43, 2, -12), (49, 108, -12), (49, 108, 183), (43, 2, 183), 180, 312)
side[205:, 70:] = side[205 - 107 : 205, 70:][::-1]
whole[top : top + 312, 80:280] = np.clip(back * 1.45, 0, 255)
whole[top : top + 312, 300:480] = np.clip(side * 1.25, 0, 255)
whole[568 : 568 + 224, :1280] = stones()
whole[804 : 804 + 469, :704] = field()
# The heap of broken stone before the yard, as the photo shows it.
whole[804 : 804 + 204, 712 : 712 + 448] = photos[2][2346 : 2346 + 204, 2532 : 2532 + 448]
im = Image.fromarray(np.clip(whole + 0.5, 0, 255).astype(np.uint8))
path = os.path.join(HERE, 'briket.webp')
im.save(path, quality=int(sys.argv[2]) if len(sys.argv) > 2 else 52, method=6)
print(im.size, os.path.getsize(path))
