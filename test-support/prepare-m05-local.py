"""Recreate authorized local-only inputs from the separately supplied M05 archive."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import zipfile

parser = argparse.ArgumentParser()
parser.add_argument('zip_path', type=Path)
args = parser.parse_args()
root = Path(__file__).resolve().parents[1]
pilot = root / 'lab/editorial/nocturna'
reference = root / 'docs/fase-02/referencia-m05-local'
expected_zip = '9821062eddf3e20a483e0b532b6d02667022916dbd1020db3799d5ed3d7c40e4'
sha = lambda data: hashlib.sha256(data).hexdigest()
if sha(args.zip_path.read_bytes()) != expected_zip:
    raise SystemExit('Unexpected archive: only the frozen authorized M05 is supported.')
with zipfile.ZipFile(args.zip_path) as archive:
    prefix = archive.namelist()[0].split('/')[0] + '/'
    manifest = archive.read(prefix + 'documentacion/integridad-sha256.txt').decode('utf-8-sig')
    verified = 0
    for line in manifest.splitlines():
        digest, name = line.split(None, 1)
        if sha(archive.read(prefix + name.strip())) != digest:
            raise SystemExit('Integrity failure: ' + name)
        verified += 1
    if archive.testzip() is not None:
        raise SystemExit('ZIP CRC failure.')
    for entry in archive.infolist():
        if entry.is_dir():
            continue
        relative = entry.filename.removeprefix(prefix)
        target = reference / relative
        if not target.resolve().is_relative_to(reference.resolve()):
            raise SystemExit('Unsafe ZIP path.')
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(archive.read(entry))
    inventory = json.loads(archive.read(prefix + 'recursos/inventario-embebidos.json'))
    assets = {}
    media = pilot / 'media-local'
    media.mkdir(exist_ok=True)
    for entry in inventory:
        data = archive.read(prefix + entry['archivo'])
        digest = sha(data)
        if digest != entry['sha256']:
            raise SystemExit('Resource integrity failure.')
        filename = digest + Path(entry['archivo']).suffix
        (media / filename).write_bytes(data)
        assets[Path(entry['archivo']).name] = {
            'url': '/lab/editorial/nocturna/media-local/' + filename,
            'sha256': digest, 'bytes': len(data), 'width': entry['ancho'],
            'height': entry['alto'], 'alpha': entry['modo'] == 'RGBA',
            'commercialRights': 'pending',
            'localAuthorization': 'user-M05-internal-lab-only'
        }
    name = 'ornamento-botanico.svg'
    data = archive.read(prefix + 'recursos/materiales/' + name)
    filename = sha(data) + '.svg'
    (media / filename).write_bytes(data)
    assets[name] = {'url': '/lab/editorial/nocturna/media-local/' + filename,
                    'sha256': sha(data), 'bytes': len(data),
                    'commercialRights': 'pending',
                    'localAuthorization': 'user-M05-internal-lab-only'}
    for alias, source in [('forro-champagne.webp', 'cafe-leche.webp'),
                          ('card.webp', 'forro-cafe-leche.webp'),
                          ('liner.webp', 'cafe-leche.webp')]:
        assets[alias] = assets[source]
    html = archive.read(prefix + 'referencia/Nocturna_Champagne_Referencia_Artistica_M05.html').decode('utf-8-sig')
    # Keep the source envelope SVG locally, rather than publishing its artwork.
    def capture_div(class_name):
        start = re.search(r'<div\b[^>]*class="[^"]*\b' + re.escape(class_name) + r'\b[^"]*"[^>]*>', html)
        if start is None:
            raise SystemExit('Missing frozen envelope part: ' + class_name)
        depth = 0
        for token in re.finditer(r'</?div\b[^>]*>', html[start.start():]):
            depth += -1 if token.group().startswith('</') else 1
            if depth == 0:
                return html[start.start():start.start() + token.end()]
        raise SystemExit('Incomplete frozen envelope part.')
    urls = {asset['sha256']: asset['url'] for asset in assets.values()}
    def local_image(match):
        import base64
        digest = sha(base64.b64decode(match.group(1)))
        if digest not in urls:
            raise SystemExit('Unknown embedded envelope resource.')
        return urls[digest]
    opening_art = {name: re.sub(r'data:image/[^;]+;base64,([A-Za-z0-9+/=]+)', local_image, capture_div(name))
                   for name in ['wax-back', 'wax-front', 'wax-flap']}
    (pilot / 'opening-art.local.json').write_text(json.dumps(opening_art, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    engraving = re.search(r'<svg class="m04-engraving".*?</svg>', html, re.S).group(0)
    (pilot / 'engraving.local.js').write_text('export const engraving=' + json.dumps(engraving) + ';\n', encoding='utf-8')
    (pilot / 'assets.local.json').write_text(json.dumps(assets, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(f'Verified {verified} files; restored local-only M05 resources. Commercial rights remain pending.')
