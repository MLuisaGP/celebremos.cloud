import json,zipfile,html
from pathlib import Path
root=Path('docs/fase-02/evidencia/passage-m05-local')
review=json.loads((root/'browser.json').read_text(encoding='utf-8'))
assets=set();sections=[]
def picture(name,label):
    assert (root/name).is_file(),name
    assets.add(name)
    return '<figure><img loading="lazy" src="'+html.escape(name)+'" alt="'+html.escape(label)+'"><figcaption>'+html.escape(label)+'</figcaption></figure>'
for row in review['comparisons']:
    title=f"{row['width']} x {row['height']} / {row['variant']} / scroll {row['progress']}"
    sections.append('<section><h2>'+title+'</h2><div class="pair">'+picture(row['reference'],'Referencia M05 congelada')+picture(row['pilot'],'Piloto modular integrado')+'</div></section>')
for width in [390,1440]:
    sections.append(f'<section><h2>{width} / Directa y llegada desde sobre</h2><div class="pair">'+picture(f'{width}-direct-landed.png','Entrada directa tras Portrait Reveal')+picture(f'{width}-envelope-landed.png','Desde sobre: sin segundo reveal')+'</div></section>')
    sections.append(f'<section><h2>{width} / Apertura pulida</h2><div class="frames">'+''.join(picture(f'{width}-opening-{t}.png',str(t)+' ms') for t in [750,1300,2100,2550])+'</div></section>')
    sections.append(f'<section><h2>{width} / RSVP simulado</h2>'+picture(f'{width}-rsvp.png','RSVP con opciones de asistencia nativas')+'</section>')
for recording in json.loads((root/'recordings.json').read_text(encoding='utf-8')):
    name=recording['name']+'.webm';assert(root/name).is_file();assets.add(name)
    sections.append('<section><h2>'+html.escape(recording['name'])+'</h2><video controls preload="metadata" src="'+name+'"></video><p>Reproduccion real muestreada por CDP. El coste de captura modifica la cadencia; no es benchmark de FPS.</p></section>')
text='<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Nocturna M05 - control privado</title><style>body{margin:0;padding:24px;background:#171310;color:#f6e9d8;font:16px/1.5 Arial}main{max-width:1600px;margin:auto}h1,h2{font-family:Georgia;font-weight:400}section{border-top:1px solid #6b5947;padding:24px 0}.pair,.frames{display:grid;grid-template-columns:1fr 1fr;gap:16px}figure{margin:0;min-width:0}img{display:block;max-width:100%;max-height:900px;object-fit:contain;object-position:top left}figcaption{margin:8px 0;color:#dec09a}video{max-width:100%;max-height:850px}@media(max-width:700px){body{padding:12px}.pair,.frames{grid-template-columns:1fr}}</style><main><h1>Nocturna Champagne M05: apertura, portada y fecha</h1><p>Revision artistica privada. No aprobacion final ni permiso de publicacion. Datos ficticios iguales en ambas vistas: Valentina, 12 junio 2027, 19:00, Una noche especial. Los controles del laboratorio, indice y enlaces adicionales de la referencia no forman parte del contrato del piloto.</p><p>Fuente congelada instrumentada solo para detener apertura y scroll. El original no se modifica. El piloto usa derivados autorizados y DOM modular. Cada par conserva variante, progreso y dimensiones.</p>'+''.join(sections)+'</main></html>'
(root/'comparacion.html').write_text(text,encoding='utf-8')
with zipfile.ZipFile(root/'Nocturna_M05_Passage_Revision_Privada.zip','w',zipfile.ZIP_DEFLATED) as archive:
    for name in ['comparacion.html',*sorted(assets)]:archive.write(root/name,name)
with zipfile.ZipFile(root/'Nocturna_M05_Passage_Revision_Privada.zip') as archive:
    assert archive.testzip() is None
    assert set(archive.namelist())==assets|{'comparacion.html'}
print(json.dumps({'assets':len(assets),'zipBytes':(root/'Nocturna_M05_Passage_Revision_Privada.zip').stat().st_size}))
