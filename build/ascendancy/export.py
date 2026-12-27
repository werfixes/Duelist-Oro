"""Вибірка з дерева GGG для офлайн-модуля. Запуск з кореня проєкту."""
import hashlib
import json
import re
import sys
from pathlib import Path

raw = Path(sys.argv[1] if len(sys.argv)>1 else 'archive/duel/tree.json').read_bytes()
assert hashlib.sha1(b'blob %d\0' % len(raw)+raw).hexdigest() == '9a58e4a3e7b6166a2d0a07706c6a8f3d3f4dfe78'
tree = json.loads(raw)
classes = next(c for c in tree['classes'] if c['name']=='Duelist')['ascendancies']
assert [c['name'] for c in classes] == ['Master at Arms','Knight',None]
ru = dict(line.split(' ',1) for line in """62386 Мастер оружия
39383 Рыцарь
30474 Область действия знамён
19198 Блок
15395 Урон компаньонов
60949 Накопление славы
62406 Накопление славы
3731 Длительность знамён
55891 Броня и уклонение
60122 Броня и уклонение
52006 Уважаемый наставник
7040 Блистательное появление
36189 Знаменосец
39210 Долг чести
14460 Верность клятве
52121 Во главе похода
60095 Благочестивый бастион
635 Уроки войны
34566 Традиции боя
42459 Скорость атаки
45394 Броня и уклонение
1276 Броня и уклонение
34463 Очки пассивных умений
27144 Урон от атак
29066 Из пепла
15234 Расплавленное приношение
26959 Камнепад
54987 Единство с зимой
38214 Милость горы
5252 Удар молнии
9029 Повелитель бури
62321 Благословение Тсоаты
1718 Артефакты ваал
37 Артефакты маракетов
49874 Артефакты каруи""".splitlines())

def clean(lines):
    return re.sub(r'\[(?:[^|\]]+\|)?([^\]]+)\]',r'\1',' · '.join(lines)).replace('<underline>', '').replace('{','').replace('}','').replace('\n',' ')

def effect(v):
    skill = v.get('grantedSkill',{})
    return clean(v['stats']+[skill['secDescrText']] if skill.get('secDescrText') else v['stats'])

data = {}
for k,x in tree['nodes'].items():
    if x.get('ascendancyId') not in ('Duelist1','Duelist2') or x['name'].startswith('Warband:'):
        continue
    label = f"{ru[k]} ({x['name']})" if k in ru else x['name']+' (RU не звірено)'
    data[k] = dict(name=label, link=x['in']+x['out'], text=effect(x))
    if 'variantEffects' in x:
        data[k]['variants'] = {str(v['effect']): effect(v) for v in x['variantEffects']}
    if x.get('isFree') or x.get('multipleChoiceParent'):
        data[k]['option'] = str(x.get('multipleChoiceParent',50042))
    if 'unlockConstraint' in x:
        data[k]['requires'] = str(x['unlockConstraint']['nodes'][0])
for key,x in data.items():
    x['link'] = [k for k in x['link'] if k in data]
    if 'option' in x:
        data[x['option']].setdefault('variants',{})[key] = x['name']+' · '+x['text']
out = Path('site/modules/ascendancy/data.js')
out.write_text('const nodes = '+json.dumps(data,ensure_ascii=False,indent=2)+';\n',encoding='utf8')
print(len(data))
