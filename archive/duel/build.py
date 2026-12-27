from pathlib import Path
import json, hashlib, csv, re

root = Path(__file__).resolve().parent
game = Path.home() / 'OneDrive/Документы/My Games/Path of Exile 2/BuildPlanner'
# https://raw.githubusercontent.com/grindinggear/poe2-skilltree-export/main/data.json
raw = (root/'tree.json').read_bytes()
tree = json.loads(raw)
nodes = tree['nodes']
by_id = {v['id']: k for k,v in nodes.items() if 'id' in v}
duel = tree['classes'][3]
assert duel['name']=='Duelist'
def read(stage):
    return json.loads((game/f'Пепельный клинок - {stage}.build').read_bytes())['passives']
plan = read('Эндгейм Оро')
early = read('Акт 3')
for stage,count in [('Акт 2',39),('Акт 3',58),('Акт 4',69),('Акт 4 Оро',71),('Акт 5 Оро',79),('Акт 6 Оро',88)]:
    assert [a['id'] for a in read(stage)[:count]] == [a['id'] for a in plan[:count]]
assert len(plan)==len(set(a['id'] for a in plan))==134
intro = ['Урон атак +10%. Начни здесь.','Урон атак +8%.','Урон атак +8%.','Урон атак +10%.',
'Урон атак, +5 к силе и ловкости. Дополнительный урон после убийства.',
'Урон в ближнем бою +10%.','Урон в ближнем бою +10%.',
'Урон в ближнем бою и площадь ударов двуручным оружием.','Урон в ближнем бою +10%.',
*['Выбери +5 к силе или ловкости по требованиям меча и камней.']*3,
*['Урон двуручным оружием +10%.']*5,
'Урон двуручным оружием и накопление оглушения.','Площадь атак и +10 силы.',
'Меткость и +10 ловкости.','Регенерация здоровья.','Регенерация и ускоренное восстановление здоровья флаконом.']
seen={by_id['duelist597']:0,by_id['AscendancyDuelist1Start']:0}
assert 3 in nodes[by_id['duelist597']]['classStartIndex']
rows=[]
for i,a in enumerate(plan,1):
    k=by_id[a['id']]
    v=nodes[k]
    before=max(seen[x] for x in v['in']+v['out'] if x in seen)
    seen[k]=i
    actual=tree['skillOverrides'].get(str(duel['overridePairs'].get(k)),v)
    if i<=124:
        assert 'ascendancyId' not in v
        note=intro[i-1] if i<=22 else early[i-1]['additional_text'] if i<=58 else re.sub(r'^№\d+\s*','',a['additional_text'])
        if actual['name']=='Attribute': note='Выбери характеристику под требования меча и камней.'
        if i in (46,72): note='Гнездо самоцвета. Вставь самоцвет под двуручный меч.'
        if i==70: note='Переход на Оро с 54 ур. Нужны 75% сопротивления огню, броня и похищение от огня.'
        note=re.sub(r'^От №\d+\.\s*','',note)
        if i in (96,97): note='Скорость атак +3%.'
        if i==59: note='К Закалённой защите. Броня и применение брони к стихиям.'
        if i==63: note='Сопротивление молнии на пути к Неестественной стойкости.'
        if i==67: note='Максимум свирепости на пути к Боевому трансу.'
        source=f'от №{before}' if before else 'от старта'
        a['additional_text']=f'№{i} · {source}. {note}'
        a['level_interval']=[1,100]
        rows.append([i,before,actual['name'].strip(),note,a['id']])
    else:
        assert v['ascendancyId']=='Duelist1'
        a['level_interval']=[1,100]
        rows.append(['В'+str(i-124),'В'+str(before-124) if before else 0,actual['name'],a['additional_text'],a['id']])
name='Дуэлянт 1-100 - Пепельный клинок'
build=dict(name=name,author='Codex',ascendancy='Duelist1',
    description='Двуручный меч • Мастер оружия. Веди курсор по синей линии и бери №1–124 по порядку. Акты I–VI до №22 / 39 / 58 / 69 / 79 / 88. С №70 нужен Оро и защита от огня. Восхождение отдельно. Последнее очко требует всех книг и III восхождения.',
    passives=plan,skills=[],inventory_slots=[])
out=root/(name+'.build')
out.write_text(json.dumps(build,ensure_ascii=False,indent=1),encoding='utf8')
assert json.loads(out.read_bytes())==build
with (root/'Маршрут.csv').open('w',encoding='utf-8-sig',newline='') as f:
    w=csv.writer(f,delimiter=';')
    w.writerow(['Порядок','От узла','Узел PoE 2','Подсказка','ID'])
    w.writerows(rows)
print(len(rows),out.stat().st_size,hashlib.sha256(raw).hexdigest())
