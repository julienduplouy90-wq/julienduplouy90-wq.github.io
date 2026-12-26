from feuilles import *
def norm(f,moy=.42,gris=.0): # moyenne de chaque couleur ramenee au meme gris : la teinte vient du code
    m=f[...,3]>.6;c=f[...,:3];mu=c[m].mean(0);c=c/mu*moy
    f=f.copy();f[...,:3]=np.clip(c,0,1);return f
def rec(f): # recadre au plus juste en largeur ; rapport largeur/longueur
    ys=np.where((f[...,3]>.5).any(1))[0];xs=np.where((f[...,3]>.5).any(0))[0];h=f.shape[0];d=max(h/2-ys[0],ys[-1]-h/2)+4;a=int(max(0,h/2-d));b=int(min(h,h/2+d));g=f[a:b,max(0,xs[0]-2):xs[-1]+3];return g
cel={}
def sain(f,seuil=1.22): # sans taches de maladie
    c=f[...,:3];rg=c[...,0]/(c[...,1]+.01);fl=np.dstack([N.uniform_filter(c[...,i],61) for i in range(3)]);m0=np.median(rg[f[...,3]>.6]);m=np.clip((rg/m0-seuil)/.15,0,1);m=N.gaussian_filter(N.maximum_filter(m,7),2)
    med=np.dstack([N.median_filter(c[::3,::3,i],15).repeat(3,0).repeat(3,1)[:c.shape[0],:c.shape[1]] for i in range(3)]);g=f.copy();g[...,:3]=c*(1-m[...,None])+med*m[...,None];return g
def egal(f):
    m=f[...,3]>.6;g=f.copy();g[...,:3]=np.clip(f[...,:3]/f[...,:3][m].mean(0)*.3,0,1);return g
def relief(t,k=2.4,s=9): # nervures vraies, plus marquees
    b=np.dstack([N.gaussian_filter(t[...,i],s) for i in range(3)]);return np.clip(b+(t-b)*k,.01,1)
D1=sain(D1,1.75);D2=sain(D2,1.6);D3=sain(D3,1.75);ORT=egal(ORT);ORT2=egal(ORT2);S1=egal(S1);S2=egal(S2);S3=egal(S3)
def cel_(n,f):f=norm(rec(f));cel[n]=f
cel_('blette',D1);cel_('epinard',D3);cel_('ovale',S1);cel_('ovale2',S2);cel_('pissenlit',P1);cel_('radis',P2);cel_('ortie',ORT)
# courge : grande feuille ronde a cinq lobes, nervures claires
def rayon(T,cx,cy,rays,coul,ep,W):
    im=Image.new('L',(T.shape[1],T.shape[0]));d=ImageDraw.Draw(im)
    for (x,y,x2,y2,e) in rays:
        n=14
        for i in range(n):
            a,b=i/n,(i+1)/n;d.line([x+(x2-x)*a,y+(y2-y)*a,x+(x2-x)*b,y+(y2-y)*b],fill=int(255*(1-a*.75)),width=max(1,int(e*(1-a*.8))))
    v=np.asarray(im.filter(ImageFilter.GaussianBlur(W)),float)[...,None]/255;T[...,:3]=T[...,:3]*(1-v*ep)+np.array(coul)*v*ep;return v[...,0]
def nappe(f,H,W): # une matiere de feuille sans trou ni bord : le coeur du limbe, etire
    h,l=f.shape[:2];z=f[int(h*.22):int(h*.78),int(l*.18):int(l*.72),:3];im=[np.asarray(Image.fromarray(z[...,i].astype('float32')).resize((W,H),Image.BICUBIC)) for i in range(3)];return np.dstack(im)
def bruit1(n,oct,g):
    r=np.random.default_rng(g);t=np.linspace(0,1,n);y=0
    for o in oct:y=y+np.interp(t*o,np.arange(o+1),r.uniform(-1,1,o+1))/o**.6
    return y
def limbe(tex,forme,W=1000,H=1000,nerv=(.75,.8,.55),ner=(9,.6),brod=(40,90),amp=.03,seed=3,base=None):
    """limbe : forme(theta)-> rayon (fraction) autour de (.42,.5)"""
    T=toile(H,W);cx,cy=.40*W,.5*H;yy,xx=np.mgrid[0:H,0:W];th=np.arctan2(yy-cy,xx-cx);r=np.hypot(xx-cx,yy-cy)/(W*.5)
    n=2000;tt=(th+np.pi)/(2*np.pi);b=bruit1(n,brod,seed);b=b-np.linspace(b[0],b[-1],n);R0=forme(th)*(1+amp*np.interp(tt,np.linspace(0,1,n),b))
    T[...,:3]=tex;T[...,3]=np.clip((R0-r)*W*.25+.5,0,1);return T
def nervures(T,angs,cx,cy,L,coul,ep=.55,e=9,sec=7):
    rays=[]
    for a,l in angs:
        c,s=math.cos(a),math.sin(a);x2,y2=cx+c*L*l,cy+s*L*l;rays.append((cx,cy,x2,y2,e))
        for i in range(1,sec):
            t=i/sec;px,py=cx+(x2-cx)*t,cy+(y2-cy)*t
            for d in(-1,1):
                q=a+d*.75;m=L*l*.42*(1-t*.75);rays.append((px,py,px+math.cos(q)*m,py+math.sin(q)*m,e*.45*(1-t*.5)))
    v=rayon(T,cx,cy,rays,coul,ep,1.2);g=N.gaussian_filter(v,5);T[...,:3]*=(1-.35*np.clip(g-v*.5,0,1))[...,None]
def lobes(th,k=5,p=.17):
    a=np.abs(th)/np.pi;return .92*(1-p*np.abs(np.sin(th*k/2*1.0)))*(1-.62*np.exp(-((1-a)/.10)**2))+.05*np.cos(th)
cel_('courge',ORT)
def cote(T,y0,L,e,coul): # la grosse cote du milieu, qui s'affine
    yy,xx=np.mgrid[0:1000,0:1000];w=e*np.clip(1-xx/L,0,1)**.8+.5;v=np.clip(1.2-np.abs(yy-y0-6*np.sin(xx/170))/w,0,1)*(xx<L);v=N.gaussian_filter(v,1.5)[...,None];o=N.gaussian_filter(v[...,0],7)[...,None];T[...,:3]=T[...,:3]*(1-.4*np.clip(o-v,0,1))*(1-v*.85)+np.array(coul)*v*.85
def rond(amp,oct,seed,coeur,T):
    yy,xx=np.mgrid[0:1000,0:1000]/1000;th=np.arctan2(yy-.5,xx-.42);r=np.hypot(xx-.42,yy-.5);n=4000;b=bruit1(n,oct,seed);b=b/np.abs(b).max();b=b*np.clip(np.minimum(np.arange(n),np.arange(n)[::-1])/60,0,1)
    R0=(.5-.03*np.cos(2*th))*(1-amp+amp*np.interp((th+np.pi)/(2*np.pi),np.linspace(0,1,n),b))*(1-.28*np.exp(-((np.pi-np.abs(th))/.35)**2));t=toile(1000,1000);t[...,:3]=T;t[...,3]=np.clip((R0-r)*250+.5,0,1);mu=T.mean((0,1));d=np.hypot(xx,(yy-.5)*1.05);c=np.clip(1.05-d*1.5,0,1)[...,None]*coeur;t[...,:3]=t[...,:3]*(1-c)+mu*np.array([2.3,1.65,2.3])*c;return t,mu,d,R0,r
T,mu,d,R0,r=rond(.035,(9,24,60),9,.25,relief(nappe(D2,1000,1000),1.8,14));cote(T,500,900,26,mu*np.array([3.2,2.3,3.2]));cel_('chou',remplir(T))
T,mu,d,R0,r=rond(.10,(22,55,120),12,.75,relief(nappe(S2,1000,1000),2.6));cote(T,500,800,24,mu*np.array([2.7,1.8,2.7]))
b=N.gaussian_filter(np.random.default_rng(3).normal(size=(1000,1000)),11);b/=b.std();T[...,:3]*=(1+.17*b*np.clip(d*1.6-.3,0,1))[...,None]*(1+.22*np.clip((r-R0+.09)/.09,0,1))[...,None];cel_('laitue',remplir(T))
# tomate : foliole en bout, trois paires dentees et de petites entre
T=toile(1000,1000);pet=(.20,.26,.08);trait(T,[(0,505),(200,500),(500,492),(760,500)],13,6,pet)
for x,L,a in((150,215,78),(350,275,70),(560,265,60)):
    for s in(-1,1):poser(T,[ORT,ORT2][(x//10+s)%2],x+(8 if s>0 else 0),500,s*(a+R.uniform(-6,6)),L*R.uniform(.92,1.08))
for x in(250,455,650):
    for s in(-1,1):poser(T,ORT,x,500,s*66,95)
poser(T,ORT,690,500,3,300);cel_('tomate',remplir(T))
# pomme de terre, pois : folioles ovales
T=toile(1000,1000);trait(T,[(0,500),(400,496),(700,500)],13,7,pet)
for x,L,a in((130,230,78),(330,330,68),(560,340,55)):
    for s in(-1,1):poser(T,[S1,S3,S2][(x//10+s)%3],x,500,s*(a+R.uniform(-6,6)),L)
poser(T,S1,660,500,-3,340);cel_('pdt',remplir(T))
# haricot : trois grandes folioles
T=toile(1000,1000);trait(T,[(0,500),(300,498),(430,500)],14,8,pet)
for s in(-1,1):poser(T,S1 if s>0 else S3,300,500,s*62,470,larg=1.08)
poser(T,S2,420,500,2,575);cel_('haricot',remplir(T))
# carotte : fanes deux fois divisees
T=toile(1000,1000);trait(T,[(0,500),(400,494),(900,500)],14,4,pet)
for i,x in enumerate(np.linspace(170,860,9)):
    L=430*(1-((x-300)/900)**2)*(1 if x>200 else .7)
    for s in(-1,1):poser(T,[F1,F2][i%2],x,500,s*(60-i*2.2+R.uniform(-5,5)),L*R.uniform(.9,1.1),ombre=.2,larg=1.25)
poser(T,F2,800,500,0,200,larg=1.3);cel_('fanes',remplir(T))
# bouquet d'arbre
T=toile(1000,1000);n=0
LF=[egal(feuille('searsia_lucida',p,q,w)) for p,q,w in(((106,246),(22,138),64),((206,252),(116,150),62),((286,90),(178,152),54),((322,148),(234,242),64))]+[S1,S3]
for g in range(9):
    a=g*40+R.uniform(-12,12);x,y=500,500;L=R.uniform(330,430);c,s_=math.cos(math.radians(a)),math.sin(math.radians(a));P=[(x+c*L*t,y+s_*L*t+10*math.sin(t*3+g)) for t in np.linspace(0,1,9)];trait(T,P,9,3,(.14,.10,.05))
    for k in range(9):
        q=P[min(8,1+k)];poser(T,LF[int(R.integers(0,6))],q[0],q[1],a+(0 if k==8 else (58 if k%2 else -58)+R.uniform(-18,18)),R.uniform(125,175),ombre=.5,teinte=(R.uniform(.75,1.3),)*3,larg=1.1)
cel_('bouquet',remplir(T))
# lame : poireau, mais, oignon
g=np.random.default_rng(8);y=g.normal(size=(400,1));f=N.gaussian_filter1d(y,1.6,axis=0)*1.2+N.gaussian_filter1d(g.normal(size=(400,1)),9,axis=0)*2;xx=np.arange(1000)/1000;T=toile(400,1000);z=N.gaussian_filter(g.normal(size=(400,1000)),(3,60));z/=z.std();base=.3*(1+.20*f/ f.std()*.6+.06*z)*(1+.35*np.exp(-((np.arange(400)[:,None]-200)/9)**2))
T[...,:3]=np.clip(base,.05,1)[...,None]*np.array([1,1,1]);T[...,0]*=1+.5*np.clip(xx-.86,0,1)*4;lg=np.clip(1-xx,0,1)**.42*(.8+.2*np.clip(xx*6,0,1));T[...,3]=np.clip((lg[None]*196-np.abs(np.arange(400)-200)[:,None])*.5+.5,0,1);cel_('lame',remplir(T))
ordre=['blette','epinard','ovale','ovale2','pissenlit','radis','ortie','courge','chou','laitue','tomate','pdt','haricot','fanes','bouquet','lame'];C=512;A=np.zeros((2048,2048,4));rap={}
for i,n in enumerate(ordre):
    f=cel[n];rap[n]=[i,round(f.shape[0]/f.shape[1],3)];m=3;g=np.dstack([np.asarray(Image.fromarray(f[...,j].astype('float32')).resize((C-2*m,C-2*m),Image.LANCZOS)) for j in range(4)]);g[...,3]=np.clip(g[...,3],0,1);g=np.pad(g,((m,m),(m,m),(0,0)),mode='edge');g[:m,:,3]=g[-m:,:,3]=0;g[:,-m:,3]=0
    A[(i//4)*C:(i//4+1)*C,(i%4)*C:(i%4+1)*C]=g
A[...,:3]=np.clip(A[...,:3],0,1)**(1/2.2);im=Image.fromarray((np.clip(A,0,1)*255).astype('uint8'),'RGBA');im.save('feuilles.webp',quality=80,alpha_quality=85,method=6,exact=True)
print(rap);bg=Image.new('RGBA',im.size,'#8a5a8a');t=np.asarray(im).copy();t[...,:3]=np.clip(t[...,:3]*np.array([.75,1,.5]),0,255);bg.alpha_composite(Image.fromarray(t));bg.convert('RGB').resize((1600,1600)).save('v-feuilles.jpg',quality=88)
