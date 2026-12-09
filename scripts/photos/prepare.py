"""His photos for the site: cropped where a theatre photo shows blood or the wound, resized, saved as WebP at two widths,
with all metadata (EXIF, including any GPS location) removed. Sources stay in raw/photos (never committed).

usage: python3 scripts/photos/prepare.py   (from the repo root)
"""
from PIL import Image

PHOTOS = {  # name: (source, crop box or None)
    'portrait': ('raw/photos/photo-7.jpg', None),
    'theatre-light': ('raw/photos/photo-2.jpg', (0, 300, 1727, 1880)),
    'theatre-aspiration': ('raw/photos/photo-4.jpg', (0, 0, 1500, 1230)),
    'theatre-orange': ('raw/photos/photo-5.jpg', (380, 0, 2000, 1080)),
    'with-consultant': ('raw/photos/photo-1.jpg', (180, 300, 1320, 2000)),
    'cath-lab': ('raw/photos/work/photo-3-blurred.jpg', (0, 120, 1200, 1600)),
    'trek-forest': ('raw/photos/photo-8.jpg', None),
    'trek-summit': ('raw/photos/photo-9.jpg', None),
}
for name, (src, box) in PHOTOS.items():
    im = Image.open(src).convert('RGB')
    if box: im = im.crop(box)
    for w in (1400, 800):
        r = im if im.width <= w else im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
        r.save(f'public/photos/{name}-{w}.webp', 'WEBP', quality=80, method=6)   # a fresh image: no EXIF carried over
    print(name, im.size)
