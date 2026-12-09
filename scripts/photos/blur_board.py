"""Blur the cath-lab whiteboard in photo 3 (it lists patients' names) and nothing else.

The two people are kept sharp with a person mask (personmask.swift). Where they stand in front of the board, the board is
first filled with its own colour, so the blur does not smear their outline into a halo. The blurred area fades in over a
soft edge, like a shallow depth of field rather than a pasted box.

usage: python3 blur_board.py <photo.jpg> <mask.png> <out.jpg> x0 y0 x1 y1 [radius]
"""
import sys
from PIL import Image, ImageFilter, ImageChops, ImageDraw
import numpy as np

src, mask_p, out = sys.argv[1:4]
x0, y0, x1, y1 = map(int, sys.argv[4:8]); radius = float(sys.argv[8]) if len(sys.argv) > 8 else 12
img = Image.open(src).convert('RGB')
person = Image.open(mask_p).convert('L').resize(img.size)
a = np.asarray(img).astype(np.float32); m = np.asarray(person).astype(np.float32) / 255

# the board's own colour, from its area where nobody stands
region = (slice(y0, y1), slice(x0, x1))
board_px = a[region][m[region] < 0.2]
fill = np.median(board_px, axis=0)
filled = a.copy()
hide = (m > 0.15)
filled[hide] = fill
blurred = np.asarray(Image.fromarray(filled.astype(np.uint8)).filter(ImageFilter.GaussianBlur(radius))).astype(np.float32)

# where to use the blur: the board rectangle with a soft edge, minus the people
rect = Image.new('L', img.size, 0); ImageDraw.Draw(rect).rectangle([x0, y0, x1, y1], fill=255)
rect = np.asarray(rect.filter(ImageFilter.GaussianBlur(6))).astype(np.float32) / 255
keep_person = np.clip(m * 1.4, 0, 1)
w = (rect * (1 - keep_person))[..., None]
res = a * (1 - w) + blurred * w
Image.fromarray(np.clip(res, 0, 255).astype(np.uint8)).save(out, quality=92)
print('saved', out)
