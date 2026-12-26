import numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
def d(p,n,s,q=72,f=None,crop=None):
    im=Image.open(p).convert('RGB')
    if crop:w,h=im.size;im=im.crop([int(a*b) for a,b in zip(crop,(w,h,w,h))])
    im=im.resize((s,s),Image.LANCZOS)
    if f:
        a=(np.asarray(im,float)/255)**2.2;a=f(a);im=Image.fromarray((np.clip(a,0,1)**(1/2.2)*255).astype('uint8'))
    im.save(f'out/{n}.webp',quality=q,method=6)
def g(k,t,sat=1): # gain, teinte, saturation
    def h(a):
        l=a.mean(2,keepdims=True);return (l+(a-l)*sat)*k*np.array(t)
    return h
import os;os.makedirs('out',exist_ok=True)
d('aset/Grass005_1K-JPG_Color.jpg','herbe',1024,60,g(.72,(1,.93,1.1),.8))
d('tx/farm_soil-d.jpg','terre',1024,68,g(1.05,(.98,.97,1),.85));d('tx/farm_soil-n.jpg','terre-n',512,78)
d('tx/brown_planks_09-d.jpg','bois',1024,70,g(.72,(1.08,.93,.78),1.05));d('tx/brown_planks_09-n.jpg','bois-n',512,75)
d('tx/clay_roof_tiles_03-d.jpg','tuile',1024,70,g(.9,(.95,1,1.02),.82));d('tx/clay_roof_tiles_03-n.jpg','tuile-n',512,78)
d('tx/roof_slates_03-d.jpg','ardoise',768,68,None,(0,.08,1,1))
d('tx/precast_stone_paving-d.jpg','dalles',1024,66,g(1.75,(1,1,1.05),.75));d('tx/precast_stone_paving-n.jpg','dalles-n',512,75)
d('tx/stone_pavers-d.jpg','pave',768,66,g(2.0,(1,.99,.95),.9))
d('tx/concrete_floor_01-d.jpg','beton',768,62,g(1.7,(1,1,1.02),.8))
d('tx/gravel_floor-d.jpg','gravier',768,62,g(1.15,(1,1,1.05),.8))
d('tx/dirt_floor-d.jpg','battue',768,66,g(.62,(.98,.98,1),.85))
d('tx/wood_chips-d.jpg','copeaux',512,64)
d('tx/bark_brown_02-d.jpg','ecorce',512,68,g(1,(1,1,1),.6))
# ciels : le dome (petit) et la bande d'horizon (nette). haut-bas en fraction de la hauteur
for n,k in (('beau','spaichingen_hill'),('nuages','sunflowers'),('gris','lythwood_field')):
    im=Image.open(f'sky/{k}.jpg').convert('RGB');W,H=im.size
    im.resize((2048,1024),Image.LANCZOS).crop((0,0,2048,540)).save(f'out/ciel-{n}.webp',quality=80,method=6)
    b=im.crop((0,int(H*.345),W,int(H*.345)+768));b.save(f'out/horizon-{n}.webp',quality=74,method=6)
    a=(np.asarray(im.resize((720,360),Image.LANCZOS),float)/255)**2.2;print(n,'horizon',a[182:190].mean((0,1)).round(3),'soleil u',(a.sum(2)[:170].max(0)).argmax()/720)
