import json,subprocess,concurrent.futures as C
from PIL import Image,ImageDraw
ids=[]
for q in ['LeafSet','Grass','Foliage']:
    r=subprocess.run(['curl','-s','-m','25',f'https://ambientcg.com/api/v2/full_json?q={q}&limit=60&include=imageData'],capture_output=True,text=True).stdout
    try:ids+=[(a['assetId'],a.get('dataType'),(a.get('previewImage') or {}).get('256-PNG')) for a in json.loads(r)['foundAssets']]
    except Exception as e:print(q,e,r[:200])
ids=[i for i in dict.fromkeys(ids) if i[2] and i[0].lower().startswith(('leaf','grass','fol'))]
print([i[0] for i in ids])
def g(i):subprocess.run(['curl','-s','-L','-m','25','-o',f'acg/{i[0]}.png',i[2]])
with C.ThreadPoolExecutor(6) as e:list(e.map(g,ids))
n=len(ids);col=10;o=Image.new('RGB',(col*170,-(-n//col)*186));d=ImageDraw.Draw(o)
for k,i in enumerate(ids):
    try:im=Image.open(f'acg/{i[0]}.png').convert('RGBA');b=Image.new('RGBA',im.size,'#888');b.alpha_composite(im);im=b.convert('RGB').resize((170,170))
    except Exception:continue
    o.paste(im,((k%col)*170,(k//col)*186));d.text(((k%col)*170+3,(k//col)*186+172),i[0],fill='white')
o.save('v-acg.jpg',quality=85)
def m(k):
    j=json.loads(subprocess.run(['curl','-s','-m','25',f'https://api.polyhaven.com/files/{k}'],capture_output=True,text=True).stdout)
    out=[]
    for t in j:
        if isinstance(j[t],dict) and '1k' in j[t] and t.lower() in('diffuse','alpha','col','diff','translucent') or 'diff' in t.lower() or 'alpha' in t.lower():
            v=j[t].get('1k',{});e=v.get('jpg') or v.get('png')
            if e:subprocess.run(['curl','-s','-m','40','-o',f'mod/{k}-{t}.'+e['url'][-3:],e['url']]);out.append(t)
    return k,out,list(j)
with C.ThreadPoolExecutor(6) as e:
    for r in e.map(m,'grass_medium_01 nettle_plant shrub_01 shrub_sorrel_01 weed_plant_02 dandelion_01 celandine_01 tree_small_02 searsia_lucida island_tree_01 fern_02 periwinkle_plant'.split()):print(r)
