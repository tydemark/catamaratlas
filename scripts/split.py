# One-off: split the v9 dataset into one content file per model and brand.
import json, os, hashlib, sys
src = sys.argv[1]; out = sys.argv[2]
d = json.load(open(src))
def thumb(f, w, ow, p):
    n = f.replace(' ', '_')
    from urllib.parse import quote
    e = quote(n, safe="()!*'-._~,")
    if not p:
        h = hashlib.md5(n.encode()).hexdigest(); p = h[0] + '/' + h[:2]
    base = 'https://upload.wikimedia.org/wikipedia/commons/'
    if ow and ow <= w: return base + p + '/' + e
    return base + 'thumb/' + p + '/' + e + '/' + str(w) + 'px-' + e
LIC = {'CC BY-SA 4.0':'https://creativecommons.org/licenses/by-sa/4.0/','CC BY-SA 3.0':'https://creativecommons.org/licenses/by-sa/3.0/','CC BY-SA 2.5':'https://creativecommons.org/licenses/by-sa/2.5/','CC BY-SA 2.0':'https://creativecommons.org/licenses/by-sa/2.0/','CC BY 4.0':'https://creativecommons.org/licenses/by/4.0/','CC BY 3.0':'https://creativecommons.org/licenses/by/3.0/','CC BY 2.0':'https://creativecommons.org/licenses/by/2.0/','CC0':'https://creativecommons.org/publicdomain/zero/1.0/'}
def photo(x):
    return {
        'image': thumb(x['f'], 960, x.get('w'), x.get('p')),
        'commons_file': x['f'],
        'width': x.get('w'), 'height': x.get('h'),
        'credit': x.get('a') or '',
        'licence': x.get('l') or '',
        'licence_url': LIC.get(x.get('l'), ''),
        'source_url': 'https://commons.wikimedia.org/wiki/File:' + x['f'].replace(' ', '_'),
        'fit': 'auto', 'focus': 'center',
    }
def clean(o):
    if isinstance(o, dict): return {k: clean(v) for k, v in o.items() if v is not None}
    if isinstance(o, list): return [clean(v) for v in o if v is not None]
    return o
for sub in ('models', 'brands'): os.makedirs(os.path.join(out, sub), exist_ok=True)
for m in d['models']:
    m = dict(m)
    m.pop('image', None)
    if m.get('photos'): m['photos'] = [photo(x) for x in m['photos']]
    for k in ('loa_m','beam_m','draft_m','displacement_kg','sail_area_m2'):
        if isinstance(m.get(k), int): m[k] = float(m[k])
    src_ = m.get('sources') or {}
    m['sources'] = [{'field': k, 'url': v} for k, v in src_.items()]
    if m.get('layout'):
        L = dict(m['layout'])
        ls = L.get('sources') or {}
        L['sources'] = [{'field': k, 'url': v} for k, v in ls.items()]
        m['layout'] = L
    slug = m.pop('slug')
    json.dump(clean(m), open(os.path.join(out, 'models', slug + '.json'), 'w'), ensure_ascii=False, indent=2)
for b in d['brands']:
    b = dict(b)
    if b.get('photos'): b['photos'] = [photo(x) for x in b['photos']]
    b.pop('count', None)
    slug = b.pop('slug')
    json.dump(clean(b), open(os.path.join(out, 'brands', slug + '.json'), 'w'), ensure_ascii=False, indent=2)
print(len(d['models']), len(d['brands']))
