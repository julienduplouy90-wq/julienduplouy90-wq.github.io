import json,subprocess,concurrent.futures as C,os,zipfile
def j(u):return json.loads(subprocess.run(['curl','-s','-m','30',u],capture_output=True,text=True).stdout)
def get(u,p):
    if not os.path.exists(p):subprocess.run(['curl','-s','-L','-m','100','-o',p,u])
def tex(k):
    d=j(f'https://api.polyhaven.com/files/{k}')
    for t,n in(('Diffuse','d'),('nor_gl','n'),('Displacement','h')):
        if t in d:
            e=d[t]['2k' if t=='Diffuse' else '1k']['jpg'];get(e['url'],f'tx/{k}-{n}.jpg')
    return k
def sky(k):
    d=j(f'https://api.polyhaven.com/files/{k}');e=d.get('tonemapped');get(e['url'],f'sky/{k}.jpg');return k,e['size']
def acg(k):
    get(f'https://ambientcg.com/get?file={k}_1K-JPG.zip',f'aset/{k}.zip')
    try:
        z=zipfile.ZipFile(f'aset/{k}.zip')
        for n in z.namelist():
            if n.endswith('.jpg') and '/' not in n and '..' not in n:open('aset/'+n,'wb').write(z.read(n))
        return k,[n for n in z.namelist() if n.endswith('.jpg')]
    except Exception as e:return k,str(e)
with C.ThreadPoolExecutor(8) as e:
    a=[e.submit(tex,k) for k in 'farm_soil brown_planks_09 raw_plank_wall old_planks_02 clay_roof_tiles_02 clay_roof_tiles_03 roof_tiles roof_slates_03 beige_wall_001 precast_stone_paving stone_pavers concrete_floor_01 gravel_floor dirt_floor park_dirt wood_chips bark_brown_02 leafy_grass brown_mud_leaves_01 medieval_wood brown_planks_03'.split()]
    b=[e.submit(sky,k) for k in 'meadow_2 noon_grass sunflowers lythwood_field je_gray_park spaichingen_hill sunny_country_road'.split()]
    c=[e.submit(acg,k) for k in 'Grass005 Grass006 Grass007 Grass008 LeafSet026 Foliage001 Foliage006 Foliage008'.split()]
    for r in a+b+c:
        try:print(r.result())
        except Exception as x:print('ERR',x)
