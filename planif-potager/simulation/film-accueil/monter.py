# Raccord de la boucle : les 12 dernières images fondent dans les 12 tournées avant la première.
import sys,json,os
from PIL import Image
from concurrent.futures import ThreadPoolExecutor as T
k=sys.argv[1];d='f_'+k;o='m_'+k;os.makedirs(o,exist_ok=True);N=450;A=12;taille=(720,900) if k=='tel' else (1600,900)
def f(i):
    im=Image.open(f'{d}/{i+A:04d}.jpg').convert('RGB')
    j=i-(N-A)
    if j>=0: im=Image.blend(im,Image.open(f'{d}/{j:04d}.jpg').convert('RGB'),(j+1)/(A+1))
    im.resize(taille,Image.LANCZOS).save(f'{o}/{i:04d}.jpg',quality=95,subsampling=0)
list(T(3).map(f,range(N)));print(o)
