import numpy as np,json,math
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as N
R=np.random.default_rng(5);K=2048/644
src={}
def charge(k):
    if k not in src:
        if k.startswith('Fol'):
            d=np.asarray(Image.open(f'aset/{k}_1K-JPG_Color.jpg').convert('RGB'),float);a=np.asarray(Image.open(f'aset/{k}_1K-JPG_Opacity.jpg').convert('L'),float)
        else:
            d=np.asarray(Image.open(f'at/{k}-d.png').convert('RGB'),float);a=Image.open(f'at/{k}-a.png');a=np.asarray(a,float)/(257 if a.mode.startswith('I') else 1)
        src[k]=np.dstack([(d/255)**2.2,a/255]) # lineaire
    return src[k]
def feuille(k,b,t,w,L=900,ech=K,garde=True,H=None):
    """decoupe : base -> pointe, a plat vers la droite ; rend (h,L,4) lineaire"""
    s=charge(k);b=np.array(b)*ech;t=np.array(t)*ech;w*=ech;l=np.hypot(*(t-b));u=(t-b)/l;v=np.array([-u[1],u[0]]);H=H or max(2,int(L*w/l))
    x=(np.arange(L)+.5)/L*l;y=((np.arange(H)+.5)/H-.5)*w;X=b[0]+x[None]*u[0]+y[:,None]*v[0];Y=b[1]+x[None]*u[1]+y[:,None]*v[1]
    o=np.dstack([N.map_coordinates(s[...,i],[Y,X],order=1,mode='constant') for i in range(4)])
    m=o[...,3]>.5
    if garde:
        m=N.binary_opening(m,iterations=max(1,L//220));lab,n=N.label(m);q=lab[int(H*.3):int(H*.7),int(L*.3):int(L*.8)];q=q[q>0];
        if len(q):m=lab==np.bincount(q).argmax()
        m=N.binary_dilation(m,iterations=max(1,L//260))
        o[...,3]*=m
    return remplir(o)
def remplir(o): # etale la couleur sous le transparent (pas de lisere)
    m=o[...,3]>.6
    if m.any():
        i=N.distance_transform_edt(~m,return_distances=False,return_indices=True);o[...,:3]=o[i[0],i[1],:3]
    return o
def toile(h,l):return np.zeros((h,l,4))
def poser(T,f,x,y,ang,L,ombre=.35,teinte=(1,1,1),larg=1):
    """pose la feuille f, base en x,y (pixels), angle en degres (0 = droite), longueur L pixels"""
    h,l=f.shape[:2];Hh=L*h/l*larg;c,s=math.cos(math.radians(ang)),math.sin(math.radians(ang));H,W=T.shape[:2];yy,xx=np.mgrid[0:H,0:W];dx=xx-x;dy=yy-y;a=dx*c+dy*s;b=-dx*s+dy*c
    P=[(b/Hh+.5)*h-.5,a/L*l-.5];g=np.dstack([N.map_coordinates(f[...,i],P,order=1,mode='constant' if i==3 else 'nearest') for i in range(4)])
    al=np.clip((g[...,3]-.35)/.3,0,1)
    if ombre:
        o=N.gaussian_filter(np.roll(np.roll(al,int(W*.012),0),int(W*.008),1),W*.009)*ombre;T[...,:3]*=(1-o*(1-al))[...,None]
    g[...,:3]*=np.array(teinte);T[...,:3]=T[...,:3]*(1-al[...,None])+g[...,:3]*al[...,None];T[...,3]=np.maximum(T[...,3],al)
def trait(T,pts,e0,e1,coul): # petiole
    H,W=T.shape[:2];im=Image.new('L',(W,H));d=ImageDraw.Draw(im);n=len(pts)
    for i in range(n-1):
        e=e0+(e1-e0)*i/n;d.line([pts[i],pts[i+1]],fill=255,width=max(1,int(e)));d.ellipse([pts[i][0]-e/2,pts[i][1]-e/2,pts[i][0]+e/2,pts[i][1]+e/2],fill=255)
    a=np.asarray(im.filter(ImageFilter.GaussianBlur(1)),float)/255;yy=N.gaussian_filter(a,2);l=np.clip(1+(np.roll(yy,2,0)-np.roll(yy,-2,0))*-1.2,.6,1.5)
    T[...,:3]=T[...,:3]*(1-a[...,None])+np.array(coul)[None,None]*l[...,None]*a[...,None];T[...,3]=np.maximum(T[...,3],a)
ORT=feuille('nettle_plant',(318,540),(310,400),150);ORT2=feuille('nettle_plant',(112,98),(18,82),128)
S1=feuille('shrub_01',(378,230),(370,10),165);S2=feuille('shrub_01',(233,489),(214,263),178);S3=feuille('shrub_01',(524,454),(552,254),148)
D1=feuille('weed_plant_02',(440,92),(152,95),195);D3=feuille('weed_plant_02',(580,560),(218,612),160);D2=feuille('weed_plant_02',(424,398),(92,457),196)
P1=feuille('dandelion_01',(88,592),(62,142),108);P2=feuille('dandelion_01',(566,570),(200,585),140)
C1=feuille('celandine_01',(543,170),(551,82),140)
B1=feuille('tree_small_02',(454,428),(456,28),205,garde=False);T1=feuille('tree_small_02',(126,151),(20,165),78);T2=feuille('tree_small_02',(127,226),(18,250),80)
F1=feuille('fern_02',(262-0,487),(240,14),105,garde=False);F2=feuille('fern_02',(103,607),(115,70),105,garde=False)
Image.fromarray((np.clip(np.vstack([np.where(f[...,3:]>.5,f[...,:3],.5)[:, :, :] if f.shape[0]<900 else f[:900,:,:3] for f in [ORT,ORT2,S1,S2,S3,D1,D3,D2,P1,P2,C1,B1,T1,T2,F1,F2]][:16]),0,1)**(1/2.2)*255).astype('uint8')).resize((300,-(-sum(f.shape[0] for f in [ORT,ORT2,S1,S2,S3,D1,D3,D2,P1,P2,C1,B1,T1,T2,F1,F2])//3))).save('v-dec.png')
