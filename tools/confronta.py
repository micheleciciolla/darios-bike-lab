"""Affianca foto del prodotto e render 3D in un'unica immagine: foto | vista come la foto | vista 3/4.
Uso: python3 tools/confronta.py foto.png vista.png vista34.png uscita.png "titolo" """
import sys
from PIL import Image, ImageDraw
foto, vista, v34, out, title = sys.argv[1:6]
H = 420
def tile(p, label):
    im = Image.open(p).convert('RGBA'); bg = Image.new('RGBA', im.size, (255, 255, 255, 255)); bg.alpha_composite(im); im = bg.convert('RGB')
    im.thumbnail((600, H - 40)); t = Image.new('RGB', (620, H), 'white'); t.paste(im, ((620 - im.width) // 2, 30 + (H - 40 - im.height) // 2))
    ImageDraw.Draw(t).text((10, 8), label, fill=(0, 0, 0)); return t
tiles = [tile(foto, 'FOTO ' + title), tile(vista, 'RENDER 3D (stessa vista)'), tile(v34, 'RENDER 3D (3/4)')]
o = Image.new('RGB', (620 * 3 + 20, H), (200, 200, 200))
for i, t in enumerate(tiles): o.paste(t, (i * 630, 0))
o.save(out)
