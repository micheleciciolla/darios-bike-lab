"""Rimuove lo sfondo dalle foto dei prodotti.
Metti le foto originali in models/<componente>/<modello>/foto/originali/ (jpg, png o webp).
Lo script salva in models/<componente>/<modello>/foto/<nome>.png con sfondo trasparente
(massimo 600 px di lato) e poi rigenera catalogo.json.
Requisiti: pip install "rembg[cpu]" pillow pyyaml
Uso: python3 tools/rimuovi-sfondo.py [--forza]"""
import glob, os, sys, subprocess
from PIL import Image
from rembg import remove, new_session
forza = '--forza' in sys.argv
session = new_session('isnet-general-use')
n = 0
for src in sorted(glob.glob('models/*/*/foto/originali/*')):
    if not src.lower().endswith(('.png', '.jpg', '.jpeg', '.webp')): continue
    out = os.path.join(os.path.dirname(os.path.dirname(src)), os.path.splitext(os.path.basename(src))[0] + '.png')
    if not forza and os.path.exists(out) and os.path.getmtime(out) >= os.path.getmtime(src): continue
    im = Image.open(src)
    if im.mode in ('RGBA', 'LA', 'P') and im.convert('RGBA').getextrema()[3][0] < 10:
        res = im.convert('RGBA'); res.thumbnail((600, 600))   # già scontornata: si tiene la trasparenza
    else:
        im = im.convert('RGB'); im.thumbnail((600, 600))
        res = remove(im, session=session)
    bbox = res.getbbox()
    if bbox: res = res.crop(bbox)
    res.save(out); n += 1; print('ok', out)
print(n, 'foto elaborate')
subprocess.run([sys.executable, 'tools/genera-catalogo.py'])
