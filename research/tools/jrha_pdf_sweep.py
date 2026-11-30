"""Older editions of the JRHA 'Stallions in Japan' catalogue (PDF sheets, 2019-2024): withers heights for stallions
that are not in the current edition. usage: python jrha_pdf_sweep.py <found.json from jrha_sweep> <males.json> <out.json>"""
import io, json, re, sys, time, urllib.request, urllib.error
import pypdf

found = json.load(open(sys.argv[1], encoding='utf-8'))
males = {h['id']: h for h in json.load(open(sys.argv[2], encoding='utf-8'))}
todo = [males[x['id']] for x in found if x.get('notFound')]
UA = 'low-poly-horse-research/1.0'

def get(url):
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return r.status, r.read()
    except urllib.error.HTTPError as e:
        return e.code, b''
    except Exception:
        return -1, b''

def names(en):
    base = en.replace("'", '')
    out = []
    for x in (base.replace(' ', '_'), base.replace('.', '').replace(' ', '_'), base.replace('. ', '.').replace(' ', '_')):
        if x not in out:
            out.append(x)
    return out

out = []
for h in todo:
    hit = None
    for year in (2024, 2023, 2022, 2021, 2020, 2019):
        for name in names(h['en']):
            url = f'https://cdn.jrha.or.jp/stallion_{year}/pdf/black/{name}.pdf'
            code, body = get(url)
            time.sleep(0.12)
            if code != 200 or not body.startswith(b'%PDF'):
                continue
            try:
                text = pypdf.PdfReader(io.BytesIO(body)).pages[0].extract_text() or ''
            except Exception as e:
                hit = {'id': h['id'], 'url': url, 'problem': 'pdf unreadable: ' + str(e)[:80]}
                break
            flat = re.sub(r'\s+', ' ', text)
            m = re.search(r'(\d{4})年生.{0,20}?体高[：:]\s*(\d{3}(?:\.\d)?)\s*cm', flat)
            if not m:
                hit = {'id': h['id'], 'url': url, 'problem': 'no height in the sheet', 'head': flat[:160]}
                break
            head = flat[:flat.find('体高') + 12]
            hit = {'id': h['id'], 'en': h['en'], 'url': url, 'year': year, 'born': int(m.group(1)), 'withersCm': float(m.group(2)),
                   'match': (h['jp'] in head) and int(m.group(1)) == h['born'], 'quote': head[-110:].strip()}
            break
        if hit:
            break
    if hit:
        out.append(hit)
json.dump(out, open(sys.argv[3], 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
ok = [x for x in out if x.get('withersCm')]
print('tried', len(todo), '| found', len(ok), '| matched', sum(1 for x in ok if x['match']), '| problems', sum(1 for x in out if x.get('problem')))
for x in out:
    print(x['id'], x.get('withersCm'), x.get('year'), x.get('match'), (x.get('quote') or x.get('problem') or '')[:120])
