"""Look up withers heights (体高) in the JRHA 'Stallions in Japan' directory for roster stallions that have none.
usage: python jrha_sweep.py <horses.json> <out.json>
horses.json: [{id, en, jp, born}]. A page counts only if it shows the same Japanese name and foaling year."""
import json, re, sys, time, urllib.request, urllib.parse, urllib.error

horses = json.load(open(sys.argv[1], encoding='utf-8'))
UA = 'low-poly-horse-research/1.0'

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k):
        return None
opener = urllib.request.build_opener(NoRedirect)

def fetch(name):
    url = 'https://www.jrha.or.jp/stallion/horse/?name=' + urllib.parse.quote(name)
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    try:
        with opener.open(req, timeout=25) as r:
            return url, r.status, r.read().decode('utf-8', 'replace')
    except urllib.error.HTTPError as e:
        return url, e.code, ''
    except Exception as e:
        return url, -1, str(e)

def variants(en):
    base = en.replace("'", '')
    v = [base.replace(' ', '_')]
    v.append(base.replace('.', '').replace(' ', '_'))
    v.append(base.replace('.', '. ').replace('  ', ' ').strip().replace(' ', '_'))
    v.append(base.replace('.', '_').replace(' ', '_').replace('__', '_').strip('_'))
    out = []
    for x in v:
        if x not in out:
            out.append(x)
    return out

out = []
for h in horses:
    hit = None
    tried = []
    for name in variants(h['en']):
        url, code, body = fetch(name)
        tried.append((name, code))
        time.sleep(0.35)
        if code != 200 or '体高' not in body:
            continue
        text = re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', body).replace('&nbsp;', ' '))
        m = re.search(r'(\S+)\s+\S*毛\S*\s+(\d{4})年生\s+(\S+産)?\s*体高[：:]\s*(\d{3}(?:\.\d)?)\s*cm(?:\s*繋養場所[：:]\s*(\S+))?', text)
        if not m:
            hit = {'id': h['id'], 'url': url, 'problem': 'pattern not found', 'near': text[text.find('体高') - 80: text.find('体高') + 40]}
            break
        jp, born, _, cm, where = m.groups()
        ok = (jp == h['jp']) and int(born) == h['born']
        hit = {'id': h['id'], 'en': h['en'], 'url': url, 'jp': jp, 'born': int(born), 'withersCm': float(cm), 'where': where, 'match': ok,
               'quote': m.group(0)}
        break
    out.append(hit or {'id': h['id'], 'en': h['en'], 'notFound': True, 'tried': tried})
json.dump(out, open(sys.argv[2], 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
found = [x for x in out if x.get('withersCm')]
print('looked up', len(horses), '| found', len(found), '| matched name+year', sum(1 for x in found if x['match']), '| problems', sum(1 for x in out if x.get('problem')))
