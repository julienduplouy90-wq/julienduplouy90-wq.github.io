# Un semis de tomate qui lève, en image de synthèse (Cycles). Unité : le centimètre.
# Outil : pip install bpy==4.2.0 (python 3.11). Lancer : python pousse.py -- SORTIE 700 30 0,1,2,... 60 160
import bpy, math, random, sys, numpy as np
from mathutils import Vector, Matrix, noise
a=sys.argv[sys.argv.index('--')+1:]; SORTIE,TAILLE,ECH,IMAGES,TOT=a[0],int(a[1]),int(a[2]),[int(x) for x in a[3].split(',')],int(a[4])
TEX=sys.argv[0].rsplit('/',1)[0]+'/tex/'  # farm_soil_{Diffuse,Rough,nor_gl,Displacement}.jpg et sunny_rose_garden_hdri.hdr, 2k, polyhaven.com (CC0)
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; sc.render.engine='CYCLES'; cy=sc.cycles; cy.device='CPU'; cy.samples=ECH; cy.use_denoising=True; cy.denoiser='OPENIMAGEDENOISE'; cy.adaptive_threshold=.03; cy.max_bounces=8; cy.transparent_max_bounces=8; cy.transmission_bounces=6; cy.seed=3
sc.render.resolution_y=TAILLE; sc.render.resolution_x=int(TAILLE*1.6); sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=.55; sc.render.use_persistent_data=False; sc.render.image_settings.file_format='PNG'
S=lambda x,a,b:(lambda t:t*t*(3-2*t))(max(0,min(1,(x-a)/(b-a))))
def mat(n):
    m=bpy.data.materials.new(n); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); o=t.nodes.new('ShaderNodeOutputMaterial'); return m,t,o
def img(t,f,nc=False,echelle=1,coord='UV'):
    c=t.nodes.new('ShaderNodeTexCoord'); mp=t.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(echelle,)*3; i=t.nodes.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(TEX+f,check_existing=True); i.image.colorspace_settings.name='Non-Color' if nc else 'sRGB'; t.links.new(c.outputs[coord],mp.inputs[0]); t.links.new(mp.outputs[0],i.inputs[0]); return i
# --- lumière : un vrai jardin ensoleillé, et le soleil bas derrière la pousse
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; t=w.node_tree; e=t.nodes.new('ShaderNodeTexEnvironment'); e.image=bpy.data.images.load(TEX+'sunny_rose_garden_hdri.hdr'); c=t.nodes.new('ShaderNodeTexCoord'); m=t.nodes.new('ShaderNodeMapping'); m.inputs['Rotation'].default_value=(0,0,math.radians(float(a[5]) if len(a)>5 else 200)); t.links.new(c.outputs['Generated'],m.inputs[0]); t.links.new(m.outputs[0],e.inputs[0]); t.links.new(e.outputs[0],t.nodes['Background'].inputs[0]); t.nodes['Background'].inputs[1].default_value=1.15
l=bpy.data.lights.new('soleil','SUN'); l.energy=7.5; l.angle=math.radians(2.2); l.color=(1,.86,.66); so=bpy.data.objects.new('soleil',l); sc.collection.objects.link(so); so.rotation_euler=Vector((.75,-.95,-.72)).to_track_quat('-Z','Y').to_euler()
# --- terre
m_t,t,o=mat('terre'); b=t.nodes.new('ShaderNodeBsdfPrincipled'); d=img(t,'farm_soil_Diffuse.jpg'); hs=t.nodes.new('ShaderNodeHueSaturation'); hs.inputs['Value'].default_value=.62; hs.inputs['Saturation'].default_value=.82; t.links.new(d.outputs[0],hs.inputs['Color']); t.links.new(hs.outputs[0],b.inputs['Base Color']); r=img(t,'farm_soil_Rough.jpg',True); rm=t.nodes.new('ShaderNodeMapRange'); rm.inputs['To Min'].default_value=.55; t.links.new(r.outputs[0],rm.inputs['Value']); t.links.new(rm.outputs[0],b.inputs['Roughness']); n=img(t,'farm_soil_nor_gl.jpg',True); nm=t.nodes.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value=1.4; t.links.new(n.outputs[0],nm.inputs['Color']); t.links.new(nm.outputs[0],b.inputs['Normal']); t.links.new(b.outputs[0],o.inputs[0])
di=bpy.data.images.load(TEX+'farm_soil_Displacement.jpg'); DW,DH=di.size; dp=np.array(di.pixels[:],dtype=np.float32).reshape(DH,DW,4)[:,:,0]; dp=(dp-dp.mean())/dp.std()
COTE=34.
def rel(x,y): # relief de la terre
    u=(x/COTE+.5)%1; v=(y/COTE+.5)%1; return .16*float(dp[int(v*(DH-1)),int(u*(DW-1))])+.42*noise.noise(Vector((x*.22,y*.22,3)))+.16*noise.noise(Vector((x*.9,y*.9,7)))
def grille(nom,L,N,cache=lambda x,y:False,bas=0):
    vs=[];uv=[]
    for j in range(N+1):
        for i in range(N+1):
            x=(i/N-.5)*L; y=(j/N-.5)*L; vs.append((x,y,rel(x,y)+bas)); uv.append((x/COTE+.5,y/COTE+.5))
    fs=[(j*(N+1)+i,j*(N+1)+i+1,(j+1)*(N+1)+i+1,(j+1)*(N+1)+i) for j in range(N) for i in range(N)]
    me=bpy.data.meshes.new(nom); me.from_pydata(vs,[],fs); u=me.uv_layers.new(); idx=np.empty(len(me.loops),dtype=int); me.loops.foreach_get('vertex_index',idx); u.data.foreach_set('uv',np.array(uv)[idx].ravel()); me.polygons.foreach_set('use_smooth',[True]*len(fs)); ob=bpy.data.objects.new(nom,me); sc.collection.objects.link(ob); me.materials.append(m_t); return ob
sol=grille('sol',20,380); BASE=np.empty(len(sol.data.vertices)*3); sol.data.vertices.foreach_get('co',BASE); BASE=BASE.reshape(-1,3).copy(); loin=grille('loin',58,240,bas=-.3)
# mottes : des grains de terre de toutes tailles, plus nombreux près de la pousse
rnd=random.Random(11); m_g,t,o=mat('grains'); b=t.nodes.new('ShaderNodeBsdfPrincipled'); d=img(t,'farm_soil_Diffuse.jpg',echelle=.12,coord='Object'); oi=t.nodes.new('ShaderNodeObjectInfo'); hs=t.nodes.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value=.78; mr=t.nodes.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value=.36; mr.inputs['To Max'].default_value=.85; t.links.new(oi.outputs['Random'],mr.inputs['Value']); t.links.new(mr.outputs[0],hs.inputs['Value']); t.links.new(d.outputs[0],hs.inputs['Color']); t.links.new(hs.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.88
nt=t.nodes.new('ShaderNodeTexNoise'); nt.inputs['Scale'].default_value=9; nt.inputs['Detail'].default_value=8; bu=t.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.7; bu.inputs['Distance'].default_value=.12; tc=t.nodes.new('ShaderNodeTexCoord'); t.links.new(tc.outputs['Object'],nt.inputs['Vector']); t.links.new(nt.outputs['Fac'],bu.inputs['Height']); t.links.new(bu.outputs[0],b.inputs['Normal']); t.links.new(b.outputs[0],o.inputs[0])
formes=[]
for k in range(9):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4,radius=1); ob=bpy.context.object; me=ob.data
    for v in me.vertices:
        p=v.co.copy(); q=p+Vector((k*5,0,0)); s=1+.42*noise.noise(q*1.1)+.24*noise.noise(q*2.7)+.11*noise.noise(q*6)+.05*noise.noise(q*14); v.co=Vector((p.x*s,p.y*s*.88,p.z*s*.72))
    me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); me.materials.append(m_g); formes.append(me); bpy.data.objects.remove(ob)
GR=[]
for i in range(5200):
    r_=abs(rnd.gauss(0,1))*4.6+.12; an=rnd.random()*6.283; x,y=r_*math.cos(an),r_*math.sin(an); s=.028+.15*rnd.random()**5+(.2*rnd.random() if rnd.random()<.02 else 0)
    if r_<.45: s=min(s,.09)
    ob=bpy.data.objects.new('g',rnd.choice(formes)); sc.collection.objects.link(ob); ob.scale=(s,)*3; ob.rotation_euler=[rnd.random()*6.28 for _ in range(3)]; z=rel(x,y); ob.location=(x,y,z+s*.32); GR.append((ob,x,y,z+s*.32,r_,s,ob.rotation_euler.copy()))
# --- la plante
def feuille(nom,c1,c2,trans,nerv):
    m,t,o=mat(nom); uv=t.nodes.new('ShaderNodeUVMap'); sx=t.nodes.new('ShaderNodeSeparateXYZ'); t.links.new(uv.outputs[0],sx.inputs[0])
    M=lambda op,A,B=None:(lambda n:(setattr(n,'operation',op),[t.links.new(q,n.inputs[k]) if hasattr(q,'links') else setattr(n.inputs[k],'default_value',q) for k,q in enumerate([A]+([B] if B is not None else []))],n.outputs[0])[2])(t.nodes.new('ShaderNodeMath'))
    av=M('ABSOLUTE',M('SUBTRACT',sx.outputs[1],.5)); mid=M('SUBTRACT',1,M('MULTIPLY',av,22)); mid=M('MAXIMUM',mid,0)
    onde=M('SINE',M('MULTIPLY',M('SUBTRACT',sx.outputs[0],M('MULTIPLY',av,.55)),nerv)); vei=M('MAXIMUM',M('SUBTRACT',M('MULTIPLY',onde,8),7),0); vei=M('MAXIMUM',M('MULTIPLY',vei,.55),mid)
    nz=t.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=2.2; nz.inputs['Detail'].default_value=6; tc=t.nodes.new('ShaderNodeTexCoord'); t.links.new(tc.outputs['Object'],nz.inputs['Vector'])
    mx=t.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs[6].default_value=(*c1,1); mx.inputs[7].default_value=(*c2,1); t.links.new(nz.outputs['Fac'],mx.inputs[0]); mv=t.nodes.new('ShaderNodeMix'); mv.data_type='RGBA'; mv.inputs[7].default_value=(.30,.44,.10,1); t.links.new(M('MULTIPLY',vei,.6),mv.inputs[0]); t.links.new(mx.outputs[2],mv.inputs[6])
    b=t.nodes.new('ShaderNodeBsdfPrincipled'); b.inputs['Roughness'].default_value=.42; b.inputs['Specular IOR Level'].default_value=.3; b.inputs['Sheen Weight'].default_value=.04; t.links.new(mv.outputs[2],b.inputs['Base Color'])
    fin=t.nodes.new('ShaderNodeTexNoise'); fin.inputs['Scale'].default_value=26; fin.inputs['Detail'].default_value=3; t.links.new(tc.outputs['Object'],fin.inputs['Vector']); bu=t.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.35; bu.inputs['Distance'].default_value=.03; t.links.new(M('SUBTRACT',M('MULTIPLY',fin.outputs['Fac'],.5),vei),bu.inputs['Height']); t.links.new(bu.outputs[0],b.inputs['Normal'])
    tr=t.nodes.new('ShaderNodeBsdfTranslucent'); g=t.nodes.new('ShaderNodeHueSaturation'); g.inputs['Hue'].default_value=.475; g.inputs['Saturation'].default_value=1.1; g.inputs['Value'].default_value=2.2; t.links.new(mv.outputs[2],g.inputs['Color']); t.links.new(g.outputs[0],tr.inputs[0]); mi=t.nodes.new('ShaderNodeMixShader'); mi.inputs[0].default_value=trans; t.links.new(b.outputs[0],mi.inputs[1]); t.links.new(tr.outputs[0],mi.inputs[2]); t.links.new(mi.outputs[0],o.inputs[0]); return m
m_c=feuille('coty',(.045,.135,.018),(.085,.21,.028),.42,52); m_f=feuille('vraie',(.04,.12,.02),(.07,.18,.03),.38,46)
m_s,t,o=mat('tige'); b=t.nodes.new('ShaderNodeBsdfPrincipled'); tc=t.nodes.new('ShaderNodeUVMap'); sx=t.nodes.new('ShaderNodeSeparateXYZ'); cr=t.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color=(.30,.17,.13,1); cr.color_ramp.elements[1].color=(.20,.36,.075,1); cr.color_ramp.elements[1].position=.62; t.links.new(tc.outputs[0],sx.inputs[0]); t.links.new(sx.outputs[0],cr.inputs[0]); t.links.new(cr.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.4; b.inputs['Subsurface Weight'].default_value=.6; b.inputs['Subsurface Radius'].default_value=(.12,.16,.04); b.inputs['Subsurface Scale'].default_value=.6; t.links.new(b.outputs[0],o.inputs[0])
m_p,t,o=mat('poil'); b=t.nodes.new('ShaderNodeBsdfPrincipled'); b.inputs['Base Color'].default_value=(.82,.88,.74,1); b.inputs['Roughness'].default_value=.3; b.inputs['Transmission Weight'].default_value=.5; t.links.new(b.outputs[0],o.inputs[0])
m_e,t,o=mat('eau'); b=t.nodes.new('ShaderNodeBsdfPrincipled'); b.inputs['Base Color'].default_value=(1,1,1,1); b.inputs['Roughness'].default_value=0; b.inputs['IOR'].default_value=1.33; b.inputs['Transmission Weight'].default_value=1; t.links.new(b.outputs[0],o.inputs[0])
VIVANT=[]; CL=[]
def objet(nom,vs,fs,uvs,mm,ep=0,sub=1):
    me=bpy.data.meshes.new(nom); me.from_pydata([tuple(v) for v in vs],[],fs); u=me.uv_layers.new()
    for lo in me.loops: u.data[lo.index].uv=uvs[lo.vertex_index]
    me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); me.materials.append(mm); ob=bpy.data.objects.new(nom,me); sc.collection.objects.link(ob); VIVANT.append(ob)
    if ep: q=ob.modifiers.new('e','SOLIDIFY'); q.thickness=ep; q.offset=0
    if sub: q=ob.modifiers.new('s','SUBSURF'); q.levels=q.render_levels=sub
    return ob
def poils(pts): # segments (origine, pointe)
    cu=bpy.data.curves.new('poils','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.0042; cu.bevel_resolution=0
    for p,q,r_ in pts:
        s=cu.splines.new('POLY'); s.points.add(2); m_=(p+q)/2+r_; 
        for k,(P,R) in enumerate(((p,1),(m_,.7),(q,.15))): s.points[k].co=(*P,1); s.points[k].radius=R
    cu.materials.append(m_p); ob=bpy.data.objects.new('poils',cu); sc.collection.objects.link(ob); VIVANT.append(ob)
def limbe(nom,O,T,D,Lg,La,ouv,mm,profil,ep,fold,graine,pte=0): # T : axe de la tige, D : côté où la feuille s'ouvre
    B=T.cross(D).normalized(); NU,NV=34,12; vs=[];uv=[]; P=O.copy(); ds=Lg/NU; rr=random.Random(graine); ph=[]
    for i in range(NU+1):
        u=i/NU; an=ouv*(.35+.65*S(u,0,.45))+.32*(ouv/1.3)*S(u,.5,1); dr=(T*math.cos(an)+D*math.sin(an)).normalized(); no=(D*math.cos(an)-T*math.sin(an)).normalized()
        w_=La*profil(u)
        for j in range(NV+1):
            v=j/NV*2-1; cr=fold*abs(v)**1.3; ond=.035*La*math.sin(u*17+graine)*abs(v)**2
            Q=P+B*(v*w_*math.cos(cr))-no*(w_*abs(v)*math.sin(cr)+ond-.05*w_*(1-abs(v)**.5)); vs.append(Q); uv.append((u,(v+1)/2))
            if pte and rr.random()<pte and u>.08 and w_>.02: ph.append((Q,Q-no*(.05+.05*rr.random())*(1 if rr.random()<.5 else -1)+B*(v*.05)+dr*.02,Vector((0,0,0))))
        P=P+dr*ds
    fs=[(i*(NV+1)+j,i*(NV+1)+j+1,(i+1)*(NV+1)+j+1,(i+1)*(NV+1)+j) for i in range(NU) for j in range(NV)]
    objet(nom,vs,fs,uv,mm,ep); return vs,ph,NV
coty=lambda u:(.10+.0*u if u<.10 else .10+.90*(math.sin(math.pi*min(1,(u-.10)/.90)**.86))**.82) if u<.995 else .02
def lobe(u):
    if u<.22: return .07
    q=(u-.22)/.78; return max(.02,(math.sin(math.pi*q**.72))**.9*(.72+.28*abs(math.sin(q*9.2+.5))**.7))
def plante(k):
    for o2 in CL: bpy.data.objects.remove(o2)
    CL.clear()
    for ob in VIVANT:
        d=ob.data; bpy.data.objects.remove(ob); (bpy.data.meshes if isinstance(d,bpy.types.Mesh) else bpy.data.curves).remove(d,do_unlink=True)
    VIVANT.clear()
    lev=S(k,.02,.30); L=.35+1.15*S(k,.06,.34)+3.7*S(k,.22,.86); th=math.radians(172)*(1-S(k,.24,.62))+math.radians(7); ouv=math.radians(3)+math.radians(66)*S(k,.44,.84); gc=.50+.50*S(k,.24,.88); vr=S(k,.66,1.0)
    # la tige : une crosse qui se redresse
    N=60; sommet=min(.75,1.0/L); p=Vector((-.30*(1-S(k,.2,.6)),0,-.62)); ds=(L+.62)/N; C=[p.copy()]; TT=[]
    for i in range(N):
        s=i/N; an=th*S(s,1-sommet,1.0)+(.20*math.sin(s*4.4+.4)-.05)*S(k,.45,.85); d=Vector((math.sin(an),.05*math.sin(s*4),math.cos(an))).normalized(); p=p+d*ds; C.append(p.copy()); TT.append(d)
    TT.append(TT[-1]); R=.092+.020*S(k,.3,1); vs=[];uv=[];pl=[];rr=random.Random(5)
    for i,(P,d) in enumerate(zip(C,TT)):
        s=i/N; n1=Vector((d.z,0,-d.x)).normalized(); n2=d.cross(n1); r_=R*(1.12-.30*s+.10*S(s,.93,1))
        for j in range(14): an=j/14*2*math.pi; vs.append(P+(n1*math.cos(an)+n2*math.sin(an))*r_); uv.append((s,j/14))
        if P.z>-.1:
            for _ in range(34): an=rr.random()*6.283; o_=n1*math.cos(an)+n2*math.sin(an); q=P+d*rr.random()*ds; pl.append((q+o_*r_*.95,q+o_*(r_+(.03+.065*rr.random()**1.5))+d*(rr.random()-.35)*.05,Vector((0,0,.004))))
    fs=[(i*14+j,i*14+(j+1)%14,(i+1)*14+(j+1)%14,(i+1)*14+j) for i in range(N) for j in range(14)]; objet('tige',vs,fs,uv,m_s)
    O,T=C[-1],TT[-1]; e1=Vector((T.z,0,-T.x)).normalized(); e2=T.cross(e1); f=math.radians(38); D=(e1*math.cos(f)+e2*math.sin(f)).normalized()
    haut=[]
    for sg,g,k2 in ((1,1.3,1.0),(-1,4.1,.93)):
        vv,ph,NV=limbe('coty',O-T*.03+D*sg*R*.55,T,D*sg,2.75*gc*k2,.60*gc*(.72+.28*S(k,.4,.75)),ouv*(1.0 if sg>0 else .92),m_c,coty,.05,.30-.16*S(k,.5,.9),g); haut.append(vv)
    if vr>.02:
        E=(T.cross(D)).normalized()
        for sg,g,q in ((1,2.2,1.0),(-1,5.7,.8)):
            _,ph,_=limbe('vraie',O+T*.02+E*sg*.05,(T+E*sg*.05).normalized(),E*sg,.12+1.55*vr*q,.05+.36*vr*q,math.radians(6+44*S(k,.76,1)*q),m_f,lobe,.022,.75-.4*vr,g,pte=.55); pl+=ph
    poils(pl)
    # une goutte de rosée sur une feuille
    if k>.0:
        vv=haut[0]; NV=12; g_=S(k,.80,.92)
        if g_>.05:
            q=vv[21*(NV+1)+4]; q2=vv[21*(NV+1)+5]; q3=vv[22*(NV+1)+4]; no=(q2-q).cross(q3-q).normalized(); no=no if no.z>0 else -no
            bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=16,radius=1); go=bpy.context.object; go.data.materials.append(m_e); go.data.polygons.foreach_set('use_smooth',[True]*len(go.data.polygons)); go.matrix_world=Matrix.Translation(q+no*.045)@no.to_track_quat('Z','Y').to_matrix().to_4x4()@Matrix.Diagonal((.095*g_,.095*g_,.066*g_,1)); VIVANT.append(go)
    # la terre se soulève puis s'écarte
    co=BASE.copy(); r2=np.hypot(co[:,0]-.12,co[:,1]); bosse=.36*lev*(1-.45*S(k,.34,.6)); co[:,2]+=bosse*np.exp(-(r2/.62)**2)-.30*S(k,.12,.32)*np.exp(-(r2/.17)**2); sol.data.vertices.foreach_set('co',co.ravel()); sol.data.update()
    for ob,x,y,z,r_,s,ro in GR:
        if r_>2.2: continue
        d=math.hypot(x-.12,y); po=.34*S(k,.10,.34)*math.exp(-(d/.42)**2); ux,uy=((x-.12)/max(d,.05),y/max(d,.05)); ob.location=(x+ux*po,y+uy*po,z+bosse*math.exp(-((d+po)/.62)**2)); ob.rotation_euler=(ro.x+po*3*uy,ro.y+po*3*ux,ro.z)
    for nx,ny,ech,ro in ((-6.2,9,.95,.7),(5.6,12,.85,2.4),(-1.8,17,.9,4.0),(11,20,.95,1.2),(-13,18,.9,5.1)): # d'autres semis, flous, derrière
        M_=Matrix.Translation((nx,ny,rel(nx,ny)))@Matrix.Rotation(ro,4,'Z')@Matrix.Scale(ech*(.55+.45*S(k,.15,.9)),4)
        for ob in [o for o in VIVANT if o.name.split('.')[0] in('tige','coty','vraie')]:
            o2=bpy.data.objects.new('clone',ob.data); sc.collection.objects.link(o2); o2.matrix_world=M_
            for md in ob.modifiers:
                if md.type=='SOLIDIFY': q=o2.modifiers.new('e','SOLIDIFY'); q.thickness=.05; q.offset=0
            CL.append(o2)
    return C[-1]
# --- appareil photo
cd=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',cd); sc.collection.objects.link(cam); sc.camera=cam; cd.lens=85; cd.sensor_fit='VERTICAL'; cd.sensor_height=36; cd.dof.use_dof=True; cd.dof.aperture_fstop=.11; cd.clip_end=2000
for im in IMAGES:
    k=im/(TOT-1); k=k**.92; hx=plante(k).z; q=S(k,0,1); vise=Vector((.12,0,1.35+.34*max(0,hx))); dist=18+5*q; an=math.radians(-90+9-12*q); el=math.radians(15.5)
    cam.location=vise+Vector((math.cos(an)*math.cos(el),math.sin(an)*math.cos(el),math.sin(el)))*dist; cam.rotation_euler=(vise-cam.location).to_track_quat('-Z','Y').to_euler(); cd.dof.focus_distance=dist-.1
    sc.render.filepath=f'{SORTIE}/{im:03d}.png'; bpy.ops.render.render(write_still=True)
