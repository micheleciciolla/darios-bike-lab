"""Genera models/catalogo.json leggendo models/<componente>/<modello>/info.yml.
Uso: python3 tools/genera-catalogo.py   (dalla cartella del progetto)"""
import json, os, yaml
from PIL import Image
M = 'models'
PARTS = [('frame','Telaio','telai'), ('bar','Manubrio','manubri'), ('pedals','Pedali','pedali'),
         ('wheels','Ruote','ruote'), ('saddle','Sellino','sellini')]
IMG = ('.png', '.jpg', '.jpeg', '.webp')

def mini(src):
    # miniatura JPEG da 320 px sul grigio chiaro delle schede (JPEG: lo leggono tutti i Safari, anche senza WebP)
    dst = os.path.join(os.path.dirname(src), 'mini', os.path.splitext(os.path.basename(src))[0] + '.jpg')
    if not os.path.exists(dst) or os.path.getmtime(dst) < os.path.getmtime(src):
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        im = Image.open(src).convert('RGBA'); im.thumbnail((320, 320))
        bg = Image.new('RGB', im.size, (0xF4, 0xF4, 0xF4)); bg.paste(im, mask=im.split()[3])
        bg.save(dst, 'JPEG', quality=84, optimize=True, progressive=True)
    return os.path.relpath(dst, M)
cat = {'versione': 2, 'unita': 'metri', 'assi': 'Y alto, X avanti, Z lato destro', 'parts': []}
for key, label, folder in PARTS:
    opts = []
    for mid in sorted(os.listdir(os.path.join(M, folder))):
        d = os.path.join(M, folder, mid)
        info_p = os.path.join(d, 'info.yml')
        if not os.path.isfile(info_p): continue
        info = yaml.safe_load(open(info_p, encoding='utf-8'))
        marca = str(info.get('marca', '')).strip(); modello = str(info.get('modello', mid)).strip()
        brand = '' if marca.lower() == 'base' else marca
        o = {'id': mid, 'brand': brand, 'model': modello,
             'name': f'{brand} {modello}' if brand else f'{modello} (base)',
             'price': info.get('prezzo', 0), 'colori': info.get('colori') or [],
             'file': f'{folder}/{mid}/3d/' + ('{type}.glb' if key == 'frame' else 'modello.glb')}
        fd = os.path.join(d, 'foto')
        if os.path.isdir(fd):
            o['foto'] = [f'{folder}/{mid}/foto/{f}' for f in sorted(os.listdir(fd)) if f.lower().endswith(IMG)]
            if o['foto']: o['mini'] = mini(os.path.join(M, o['foto'][0]))
            od = os.path.join(fd, 'originali')   # originale in alta risoluzione, per lo schermo intero
            if os.path.isdir(od):
                orig = [f'{folder}/{mid}/foto/originali/{f}' for f in sorted(os.listdir(od)) if f.lower().endswith(IMG)]
                if orig: o['zoom'] = orig[0]
        if info.get('gomma') == 'gravel': o['tread'] = True
        opts.append(o)
    opts.sort(key=lambda o: (o['brand'] != '', o['name'].lower()))
    cat['parts'].append({'key': key, 'label': label, 'folder': folder, 'options': opts})
cat['tires'] = {k: f'gomme/{k}/3d/modello.glb' for k in ('strada', 'gravel', 'citta')}
cat['tireByType'] = {'corsa': 'strada', 'gravel': 'gravel', 'citta': 'citta'}
cat['shop'] = 'ambiente/negozio/3d/modello.glb'
cat['dog'] = 'ambiente/bassotto/3d/modello.glb'
# dimensioni dei .glb, per la percentuale di caricamento del sito
cat['sizes'] = {os.path.relpath(os.path.join(r, f), M): os.path.getsize(os.path.join(r, f))
                for r, _, fs in os.walk(M) for f in fs if f.endswith('.glb')}
json.dump(cat, open(os.path.join(M, 'catalogo.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print('catalogo.json:', sum(len(p['options']) for p in cat['parts']), 'modelli')
