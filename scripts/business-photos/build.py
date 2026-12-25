"""Portraits of the business page, from src/assets/Photo to public/business.

Only colour and background change. The cut-out comes from macOS Vision (mask.swift).
Run on a Mac: python3 scripts/business-photos/build.py (needs Pillow and numpy)
"""

import subprocess
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
PHOTOS = ROOT / "src/assets/Photo"
OUT = ROOT / "public/business"
WIDTHS = (560, 1100)

# Luminance to colour. The card is #17213A: the stops hold it where the backdrop
# sits, so the picture has no visible edge.
LIGHT = [(0, (11, 17, 32)), (60, (23, 33, 58)), (120, (74, 98, 158)), (185, (245, 178, 72)), (255, (255, 236, 205))]
MONO = [(0, (10, 15, 28)), (24, (23, 33, 58)), (34, (23, 33, 58)), (120, (118, 130, 160)), (255, (250, 250, 252))]


def tone(img, stops):
    grey = np.asarray(img.convert("L"), dtype=float)
    xs = [s[0] for s in stops]
    return np.stack([np.interp(grey, xs, [s[1][c] for s in stops]) for c in range(3)], axis=-1)


def fade(h, w, top, side, bottom):
    """Alpha that melts the frame into the page, as shares of the picture."""
    y, x = np.linspace(0, 1, h)[:, None], np.linspace(0, 1, w)[None, :]
    ramp = lambda v, n: np.clip(v / n, 0, 1) if n else np.ones_like(v)
    smooth = lambda v: v * v * (3 - 2 * v)
    return smooth(ramp(y, top)) * smooth(ramp(1 - y, bottom)) * smooth(ramp(x, side)) * smooth(ramp(1 - x, side))


def cutout(path):
    with tempfile.TemporaryDirectory() as tmp:
        mask = Path(tmp) / "mask.png"
        subprocess.run(["swift", str(Path(__file__).with_name("mask.swift")), str(path), str(mask)], check=True)
        return np.asarray(Image.open(mask).convert("L"), dtype=float) / 255


def save(name, rgb, alpha):
    data = np.dstack([rgb, alpha * 255]).round().clip(0, 255).astype("uint8")
    img = Image.fromarray(data, "RGBA")
    for width in WIDTHS:
        size = (width, round(width * img.height / img.width))
        img.resize(size, Image.LANCZOS).save(OUT / f"{name}-{width}.webp", quality=80, alpha_quality=85, method=6)


def silhouette(name, alpha):
    """Where he is in a picture that keeps its backdrop: only he turns into numbers."""
    img = Image.fromarray((alpha * 255).astype("uint8"), "L")
    img.resize((150, 200), Image.LANCZOS).save(OUT / f"{name}-him.png", optimize=True)


def main():
    OUT.mkdir(parents=True, exist_ok=True)

    smile = PHOTOS / "Ageu 17 (Main Photo).jpg"
    img = Image.open(smile).convert("RGB")
    save("ageu-smile", np.asarray(img, dtype=float), cutout(smile) * fade(img.height, img.width, 0, 0.12, 0.16))

    img = Image.open(PHOTOS / "Ageu 02.jpg").convert("RGB")
    save("ageu-light", tone(img, LIGHT), fade(img.height, img.width, 0.14, 0.17, 0.16))
    silhouette("ageu-light", cutout(PHOTOS / "Ageu 02.jpg"))

    img = Image.open(PHOTOS / "Ageu 13.jpg").convert("RGB")
    save("ageu-mono", tone(img, MONO), fade(img.height, img.width, 0.14, 0.14, 0.16))
    silhouette("ageu-mono", cutout(PHOTOS / "Ageu 13.jpg"))


if __name__ == "__main__":
    main()
