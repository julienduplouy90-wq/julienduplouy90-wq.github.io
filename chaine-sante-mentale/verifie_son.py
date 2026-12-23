"""Vérifie que la voix est présente et calée dans chaque chapitre rendu : corrélation par tranches de 4 s."""
import subprocess, numpy as np
R=8000
def lit(p): return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-threads","1","-i",p,"-ac","1","-ar",str(R),"-f","f32le","-"],capture_output=True).stdout,np.float32)
T=[("0-Accroche","accroche",0),("1-Acte1","acte1",2.5),("2-Callyope","callyope",0),("3-Acte2","acte2",2.5),("4-Acte3","acte3",2.5),("5-Acte4","acte4",2.5),("6-Fin","fin",0)]
import sys
for c,s,off in [t for t in T if len(sys.argv)<2 or t[0] in sys.argv[1:]]:
    a,v=lit(f"out/long/Long-{c}.mp4"),lit(f"public/vo-longdep-{s}.mp3"); L=4*R; m=800; bad=[]; lags=[]; cs=[]
    for i in range(0,len(v)-L,L):
        w=v[i:i+L]
        if np.sqrt((w**2).mean())<0.01: continue
        j=int(off*R)+i; z=a[max(0,j-m):j+L+m]
        x=np.fft.irfft(np.fft.rfft(z,2*len(z))*np.conj(np.fft.rfft(w,2*len(z))))[:2*m]
        k=int(x.argmax()); y=z[k:k+L]; r=float((y*w).sum()/(np.linalg.norm(y)*np.linalg.norm(w)+1e-9))
        cs.append(r); lags.append((k-min(m,j))/R*1000)
        if r<0.7: bad.append((round(i/R,1),round(r,2)))
    print(c,"corr min",round(min(cs),2),"moy",round(np.mean(cs),2),"décalage ms",round(min(lags)),"à",round(max(lags)),"faibles",bad, "pic",round(float(np.abs(a).max()),2),flush=True)
