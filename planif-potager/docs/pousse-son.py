# Le son de « Votre jardin pousse », calé sur pousse.js. Lancer depuis planif-potager/ : python docs/pousse-son.py DOSSIER
# DOSSIER contient fond-merle.mp3 et fond-feuilles.mp3 : les deux fonds seuls (git show fea2055^:planif-potager/img/pousse-merle.mp3, et pousse-feuilles.mp3). Le reste vient de docs/pousse-sons/ (docs/SOURCES.md).
import numpy as np, subprocess, sys
SR=44100
def lire(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2)
B={n:lire(f'docs/pousse-sons/{n}.mp3') for n in('terre','craque','feuilles','note','pop')}
def met(M,t,n,g,h=1.0,pan=0,fin=None): # t : moment, g : force, h : hauteur, pan : gauche (-) ou droite (+)
    b=B[n]; k=np.arange(0,len(b)-1,h); i=k.astype(int); f=(k-i)[:,None]; b=b[i]*(1-f)+b[i+1]*f
    if fin: b=b[:int(fin*SR)].copy(); r=min(len(b),int(.12*SR)); b[-r:]*=np.linspace(1,0,r)[:,None]
    a=int(t*SR); e=min(len(M)-a,len(b)); M[a:a+e]+=b[:e]*g*np.array([1-max(0,pan),1+min(0,pan)])
for nom in('merle','feuilles'):
    M=np.zeros((3*SR,2)); f=lire(f'{sys.argv[1]}/fond-{nom}.mp3'); M[:min(len(f),len(M))]+=f[:len(M)]*.62
    met(M,.02,'terre',.6,.92); met(M,.44,'craque',.55,.95); met(M,.6,'craque',.35,1.15,.2); met(M,.62,'feuilles',.22,1.1,0,.5) # la terre se soulève, craque
    met(M,.93,'pop',.5,.95) # les deux premières feuilles s'ouvrent
    for t,h,p in((1.2,1.0,.3),(1.42,1.08,-.3),(1.6,1.16,.3),(1.76,1.26,-.3),(1.94,1.36,.2)): met(M,t,'pop',.24,h,p); met(M,t,'feuilles',.16,1+.05*h,p,.4) # une feuille après l'autre
    met(M,2.42,'note',.4) # les tomates rougissent
    n=int(.18*SR); M[-n:]*=np.linspace(1,0,n)[:,None]; M*=min(2,.82/np.abs(M).max())
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-b:a','96k',f'img/pousse-{nom}.mp3'],input=M.astype(np.float32).tobytes(),check=True)
