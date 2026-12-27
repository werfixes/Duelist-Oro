"""Відтворення маршруту з архіву. Запускати Python 3 без -O."""
import csv
import hashlib
import json
import re
from pathlib import Path

base = Path(__file__).resolve().parent
archive = base.parents[1] / 'archive/duel'
module = base.parents[1] / 'site/modules/passive-tree'
raw = (archive / 'tree.json').read_bytes()
assert hashlib.sha256(raw).hexdigest() == '568b170cc9eccdefd9a83aef051d8e047eafca1badd6016e0e77e22a839e4e9b'
tree = json.loads(raw)
nodes = tree['nodes']
duel = tree['classes'][3]
assert duel['name'] == 'Duelist' and 3 in nodes['50986']['classStartIndex']
acts = json.loads((base / 'acts.json').read_bytes())
assert len(acts) == 7 and acts[-1]['end'] == 123
for i, act in enumerate(acts):
    assert act['bonus'] == min(24, 4 * (i+1))
    assert act['level'] - 1 + act['bonus'] == act['end']
    assert not i or acts[i-1]['end'] < act['end']

with (archive / 'Маршрут.csv').open(encoding='utf-8-sig') as f:
    rows = list(csv.reader(f, delimiter=';'))[1:125]
assert len(rows) == 124
original = json.loads(next(archive.glob('*.build')).read_bytes())
assert [r[4] for r in rows] == [r['id'] for r in original['passives'][:124]]
ids = {v['id']: k for k, v in nodes.items() if 'id' in v}
ru = json.loads((base / 'names.json').read_bytes())
tips = dict(line.split(' ', 1) for line in (base / 'effects.txt').read_text(encoding='utf8').splitlines())
texts = {}
route = []
seen = {'50986': 0}
plan = []
for i, (num, parent, name, _, key) in enumerate(rows, 1):
    k = ids[key]
    v = nodes[k]
    actual = tree['skillOverrides'].get(str(duel['overridePairs'].get(k)), v)
    assert int(num) == i and k not in seen and 'ascendancyId' not in v
    assert int(parent) in [seen[j] for j in v['in'] + v['out'] if j in seen], i
    assert name == actual['name'].strip(), (i, name, actual['name'])
    seen[k] = i
    stats = tuple(actual['stats'])
    if num in tips:
        texts[stats] = tips[num]
    tip = texts[stats]
    title = f'{ru[name]} ({name})' if name in ru else name + ' · RU не звірено'
    title = title.replace('[Jewel]', 'Jewel')
    route.append(dict(key=key, node=k, parent=int(parent), title=title, tip=tip,
                      stats=[re.sub(r'\[(?:[^\]|]*\|)?([^\]]+)\]', r'\1', s) for s in stats],
                      x=v['x'], y=v['y'], big=bool(actual.get('isNotable') or v.get('isNotable')),
                      override=actual['skill'] if actual != v else None))
    if i <= 123:
        stage = next(a['name'] for a in acts if i <= a['end'])
        source = 'старт' if not int(parent) else f'від №{parent}'
        plan.append(dict(id=key, level_interval=[1, 100],
                         additional_text=f'№{i} · {stage} · {source}. {tip}'))

build = dict(name='Duelist-Oro 1-100', author='Duelist-Oro',
             description='Дуэлянт (Duelist) · 123 очки. Межі актів 22 / 39 / 58 / 69 / 79 / 88. Витрачай доступні очки за номерами. Підклас вільний.',
             passives=plan, skills=[], inventory_slots=[])
# Тло містить лише координати й ребра найближчих до маршруту сусідів.
near = set(seen)
for k in seen:
    near.update(j for j in nodes[k]['in'] + nodes[k]['out'] if 'ascendancyId' not in nodes[j])
points = {k: [nodes[k]['x'], nodes[k]['y']] for k in sorted(near)}
edges = [[k,j] for k in points for j in nodes[k]['out'] if j in near]
data = dict(acts=acts, route=route, points=points, edges=edges)
encoded = json.dumps(build, ensure_ascii=False, indent=1) + '\n'
for folder in [base, module]:
    (folder / 'Duelist-Oro.build').write_bytes(encoded.encode())
(module / 'data.js').write_bytes(('const treeData = ' + json.dumps(data, ensure_ascii=False) + ';\n').encode())
print(len(route), len(plan), len(points), sum(bool(r['override']) for r in route))
