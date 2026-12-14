# Découpe images/planche-legumes.webp (6 lignes × 5 légumes, jeune puis adulte, ordre de legumes.json)
# en images/source/<id>-<jeune|adulte>.png. Usage : python3 decoupe-planche.py planche-legumes.webp source ../app/src/data/legumes.json
import sys, json, numpy as np
from collections import deque
from PIL import Image
src, out, legumes = sys.argv[1], sys.argv[2], sys.argv[3]
ids = [l['id'] for l in json.load(open(legumes))]
im = Image.open(src).convert('RGBA'); A = np.asarray(im).copy(); al = A[..., 3] > 20
def groupes(proj, mini=12):
    g=[]; d=None
    for i,v in enumerate(list(proj)+[0]):
        if v>0 and d is None: d=i
        elif v<=0 and d is not None:
            if i-d>=mini: g.append((d,i))
            d=None
    return g
rows = [(4,127),(128,249),(250,368),(368,491),(493,608),(612,738)]
def nettoyer(c):
    m = c[...,3] > 20; h,w = m.shape; lab = np.zeros((h,w),int); tailles=[0]; k=0
    for y in range(h):
        for x in range(w):
            if m[y,x] and not lab[y,x]:
                k+=1; q=deque([(y,x)]); lab[y,x]=k; t=0
                while q:
                    a,b=q.popleft(); t+=1
                    for da,db in ((1,0),(-1,0),(0,1),(0,-1),(1,1),(1,-1),(-1,1),(-1,-1)):
                        u,v=a+da,b+db
                        if 0<=u<h and 0<=v<w and m[u,v] and not lab[u,v]: lab[u,v]=k; q.append((u,v))
                tailles.append(t)
    big=max(tailles); garder=[i for i,t in enumerate(tailles) if i and t>=0.05*big]
    c=c.copy(); c[~np.isin(lab,garder)]=0
    ys,xs=np.nonzero(c[...,3]>0); return c[ys.min():ys.max()+1, xs.min():xs.max()+1]
n=0
for r,(y0,y1) in enumerate(rows):
    cols = groupes(al[y0:y1].sum(0))
    assert len(cols)==10, (r, cols)
    for c,(x0,x1) in enumerate(cols):
        lid = ids[r*5 + c//2]; stade = 'jeune' if c%2==0 else 'adulte'
        Image.fromarray(nettoyer(A[max(0,y0-3):y1+3, max(0,x0-3):x1+3])).save(f'{out}/{lid}-{stade}.png'); n+=1
print(n)
