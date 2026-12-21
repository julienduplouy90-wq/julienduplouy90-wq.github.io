# Détecte les images cassées (titre recopié en grille). Usage : python3 outils/glitch.py out/short-x.mp4 …
# Sortie : fichier, nb d images, nb suspectes, instants (s). Faux positifs possibles (titre qui commence à s écrire, transitions) : vérifier à l oeil.
import subprocess,numpy as np,sys
for n in sys.argv[1:]:
    p=subprocess.run(["ffmpeg","-nostdin","-v","error","-i",n,"-vf","scale=216:384,format=gray","-f","rawvideo","-"],capture_output=True)
    a=np.frombuffer(p.stdout,np.uint8).reshape(-1,384,216).astype(float)
    bad=[]
    for i,f in enumerate(a):
        top=f[44:80,20:200]
        if top.std()<15: continue
        best=min(np.abs(top-f[44+s:80+s,20:200]).mean() for s in range(60,90))
        if best<4: bad.append(i)
    print(n,len(a),len(bad),[round(b/30,2) for b in bad[:12]])
