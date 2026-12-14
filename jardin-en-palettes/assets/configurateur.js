/* Le Jardin en Palettes : moteur et interface du configurateur */
'use strict';
window.jepStat=window.jepStat||function(){};
{

const $=s=>document.querySelector(s);
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const COL=['#f4b860','#9fd18b','#8cc7e8','#f29e8e','#d3b3f0','#f2d16b','#c9d97a','#f5a3c7','#a3e0d8','#e8c39e'];
const clone=o=>JSON.parse(JSON.stringify(o));
/* Palette Europe EPAL démontée : 5 planches de dessus + 3 de dessous (4 de 145 mm, 4 de 100 mm), 3 traverses, 9 dés */
const palette=()=>[
  {n:'Planche 1200 large',l:1200,w:145,t:22,q:4,m:false,k:'planche'},
  {n:'Planche 1200 étroite',l:1200,w:100,t:22,q:4,m:false,k:'planche'},
  {n:'Traverse 800',l:800,w:145,t:22,q:3,m:false,k:'planche'},
  {n:'Dé (bloc)',l:145,w:100,t:78,q:9,m:false,k:'de'}];
const three=()=>palette().map(g=>({...g,q:g.q*3}));
const DEF={L:1180,W:600,H:435,kerf:3,loss:10,gap:10,ww:'auto',pose:'terre',trim:10,pp:0,stock:three()};
function norm(s){
  const o={...clone(DEF),...s};
  if(o.ww===0||o.ww==='0'||o.ww==null)o.ww='auto';
  if(!['terre','terrasse'].includes(o.pose))o.pose='terre';
  const pick=(v,ok,d)=>ok.includes(+v)?+v:d;
  o.trim=pick(o.trim,[0,10,20],10);o.loss=pick(o.loss,[0,10,20,30],10);o.kerf=pick(o.kerf,[2,3,4],3);o.gap=pick(o.gap,[5,10,15],10);
  if(o.ww!=='auto'&&!(+o.ww>0))o.ww='auto';
  [['L',400,2400],['W',250,800],['H',150,900]].forEach(([k,a,b])=>{o[k]=Math.min(b,Math.max(a,Math.round(+o[k]||DEF[k])))});
  o.stock=(Array.isArray(o.stock)?o.stock:[]).map(g=>({n:String(g.n||'Planches'),l:+g.l||0,w:+g.w||0,t:+g.t||0,q:Math.max(0,Math.round(+g.q||0)),m:!!g.m,k:(g.k==='de'||(!g.k&&+g.t>=50))?'de':'planche'}));
  o.pp=Math.min(100,Math.max(0,Math.round((+o.pp||0)*100)/100));
  delete o.unit;
  return o;
}
const KEY='jep-v2';
let st=clone(DEF);
try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.stock)st=norm(s)}catch(e){}
const isDe=g=>g.k==='de';
const num=mm=>(Math.round(mm)/10).toLocaleString('fr-FR',{maximumFractionDigits:1});
const fmt=mm=>num(mm)+' cm';
const eur=v=>v.toLocaleString('fr-FR',{style:'currency',currency:'EUR'});
const plural=(n,a,b)=>n>1?b:a;

/* ---------- moteur de calcul (indépendant de l'interface) ---------- */
/* Planches disponibles : bouts recoupés, planches inutilisables retirées sur le total (méthode du plus fort reste) */
function getBoards(){
  const gs=st.stock.map((g,gi)=>({g,gi})).filter(x=>!isDe(x.g)&&x.g.q>0&&x.g.l>2*st.trim+50&&x.g.w>=20&&x.g.t>0);
  const raw=gs.map(x=>x.g.q*st.loss/100),fl=raw.map(Math.floor);
  const removed=Math.round(gs.reduce((s,x)=>s+x.g.q,0)*st.loss/100);
  let left=removed-fl.reduce((a,b)=>a+b,0);
  raw.map((r,i)=>[r-fl[i],i]).sort((a,b)=>b[0]-a[0]).forEach(([,i])=>{if(left>0&&fl[i]<gs[i].g.q){fl[i]++;left--}});
  const boards=[];
  gs.forEach((x,i)=>{for(let k=0;k<x.g.q-fl[i];k++)boards.push({gi:x.gi,l:x.g.l-2*st.trim,raw:x.g.l,w:x.g.w,t:x.g.t,used:0,cuts:[]})});
  const des=st.stock.filter(isDe).reduce((s,g)=>s+g.q,0);
  return {boards,removed,des};
}
function refT(w){const g=st.stock.filter(g=>!isDe(g)&&+g.w===w&&g.q>0).sort((a,b)=>b.l*b.q-a.l*a.q)[0];return g?+g.t:22}
function plankWidths(){const m={};st.stock.forEach(g=>{if(!isDe(g)&&g.q>0&&g.w>0)m[g.w]=(m[g.w]||0)+g.l*g.q});return Object.keys(m).map(Number).sort((a,b)=>m[b]-m[a]||b-a)}

/* Rangs des parois : combinaison de largeurs qui atteint la hauteur avec le moins de refente, en tenant compte du stock */
function rowPlan(boards){
  const H=st.H,lin={};
  boards.forEach(b=>{lin[b.w]=(lin[b.w]||0)+b.l});
  let ws=Object.keys(lin).map(Number).sort((a,b)=>lin[b]-lin[a]||b-a).slice(0,3);
  if(st.ww!=='auto'&&ws.includes(+st.ww))ws=[+st.ww];
  if(!ws.length)ws=[145];
  const t=refT(ws[0]),wallLen=2*st.L+2*(st.W-2*t),maxw=Math.max(...ws);
  const best={sc:Infinity},exact=new Map(),cnt=ws.map(()=>0);
  (function rec(i,S){
    if(i===ws.length){
      const rows=cnt.reduce((a,b)=>a+b,0);if(!rows)return;
      let pen=0;ws.forEach((w,j)=>{pen+=Math.max(0,cnt[j]*wallLen*1.08-(lin[w]||0))});
      if(!pen&&rows<=10&&S>=150&&S<=900){const prev=exact.get(S);if(!prev||prev.rows>rows)exact.set(S,{rows,cnt:[...cnt]})}
      if(S<H-2)return;
      const wmin=Math.min(...ws.filter((w,j)=>cnt[j]));
      if(S-wmin>=H-2)return;
      const rip=Math.max(0,S-H),sc=pen*50+rip*20+rows*40;
      if(sc<best.sc){best.sc=sc;best.cnt=[...cnt];best.S=S;best.rip=rip}
      return;
    }
    for(let c=0;c<=12;c++){const S2=S+c*ws[i];if(c>0&&S2>Math.max(H,900)+maxw)break;cnt[i]=c;rec(i+1,S2)}
    cnt[i]=0;
  })(0,0);
  const list=[];best.cnt.forEach((c,j)=>{for(let k=0;k<c;k++)list.push(ws[j])});
  list.sort((a,b)=>b-a);
  const rows=list.map(w=>({w,h:w}));
  if(best.rip>0)rows[rows.length-1].h=rows[rows.length-1].w-best.rip;
  const desc=c=>ws.map((w,j)=>c[j]?c[j]+' × '+num(w):'').filter(Boolean).join(' + ');
  return {rows,rip:best.rip,t,ws,exact:[...exact].map(([S,v])=>({S,rows:v.rows,desc:desc(v.cnt)})).sort((a,b)=>a.S-b.S)};
}

function design(B){
  const {boards}=B,rp=rowPlan(boards),t=rp.t,L=st.L,W=st.W,H=st.H;
  const wsAll=[...new Set(boards.map(b=>b.w))].sort((a,b)=>a-b);
  const wp=wsAll.find(w=>w>=70)||wsAll[wsAll.length-1]||100,tp=refT(wp);
  const wp2=Math.min(wp,Math.floor((W-2*t-2*tp)/2)-5);
  const maxFor=h=>Math.max(0,...boards.filter(b=>b.w>=h-2).map(b=>b.l));
  const maxWall=Math.min(...rp.rows.map(r=>maxFor(r.h)));
  let m=L>1000?1:0;
  if(maxWall>0&&L>maxWall)m=Math.max(m,Math.ceil(L/maxWall)-1);
  const xs=[];for(let i=1;i<=m;i++)xs.push(L*i/(m+1));
  const P=[0,...xs,L];
  const segsFor=right=>{
    const pts=right?P.map(p=>L-p).reverse():P,out=[];let i=0;
    while(i<pts.length-1){let j=i+1;while(j+1<pts.length&&pts[j+1]-pts[i]<=maxWall+.5)j++;out.push([pts[i],pts[j]]);i=j}
    return right?out.map(([a,b])=>[L-b,L-a]).reverse():out;
  };
  const inst=[];let cross=0,joints=false;
  const top=rp.rows.length-1;
  rp.rows.forEach((r,ri)=>{
    const sg=segsFor(ri%2===1);r.segs=sg;if(sg.length>1)joints=true;
    const ripN=r.h<r.w?'refendue à '+fmt(r.h):'';
    for(let side=0;side<2;side++)sg.forEach(([a,b])=>{
      inst.push({key:'A'+Math.round(b-a)+'-'+r.h,name:'Paroi longue'+(r.h<r.w?', rang du haut':''),len:b-a,minW:r.h,wall:true,note:[ripN,sg.length>1?'aboutée sur montant':''].filter(Boolean).join(', ')});
      cross+=xs.filter(x=>x>a+1&&x<b-1).length;
    });
    for(let side=0;side<2;side++)inst.push({key:'B'+r.h,name:'Paroi de bout'+(r.h<r.w?', rang du haut':''),len:W-2*t,minW:r.h,wall:true,note:ripN});
  });
  for(let i=0;i<4;i++)inst.push({key:'C1',name:"Montant d'angle, côté long",len:H,minW:wp,flex:true,note:'2 par coin, vissés en L'});
  for(let i=0;i<4;i++)inst.push({key:'C2',name:"Montant d'angle, côté bout",len:H,minW:Math.max(20,wp2),flex:wp2>=wp,note:wp2<wp?'refendu à '+fmt(wp2)+' (bac étroit)':'2 par coin, vissés en L'});
  for(let i=0;i<2*m;i++)inst.push({key:'D',name:'Montant intermédiaire',len:H,minW:wp,flex:true,note:joints?'reçoit les jonctions des planches':'empêche les parois de bomber'});
  const bays=[];let s0=t+wp;xs.forEach(x=>{bays.push([s0,x-wp/2]);s0=x+wp/2});bays.push([s0,L-t-wp]);
  if(st.pose==='terrasse')bays.forEach(([a,b])=>{if(b-a>50)for(let i=0;i<2;i++)inst.push({key:'E'+Math.round(b-a),name:'Tasseau de fond',len:b-a,minW:0,flex:true,note:'entre les montants, en bas des parois longues'})});
  return {rp,t,wp,wp2,tp,m,xs,bays,inst,cross,joints,nFeet:4+2*m,maxWall};
}

function placeOne(boards,pc,t){
  let best=null,bs=Infinity;
  for(const b of boards){
    if(pc.exact&&b.w!==pc.exact)continue;
    if(b.w<pc.minW-2)continue;
    const need=b.cuts.length?b.used+st.kerf+pc.len:pc.len;
    if(need>b.l+.5)continue;
    let sc=(b.l-need)*.2+(b.cuts.length?0:300);
    sc+=pc.minW>0?(b.w-pc.minW)*(pc.flex?2:20):b.w*2;
    if(pc.wall&&Math.abs(b.t-t)>1)sc+=1e6;
    if(sc<bs){bs=sc;best=b}
  }
  return best;
}
function put(b,pc){pc.bw=b.w;pc.bt=b.t;b.used=b.cuts.length?b.used+st.kerf+pc.len:pc.len;b.cuts.push(pc);if(!pc.flex&&!pc.exact&&pc.minW>0&&b.w>pc.minW+2)pc.ripTo=pc.minW}
function supply(boards,w,len){let n=0;boards.forEach(b=>{if(b.w!==w)return;const rem=b.cuts.length?b.l-b.used-st.kerf:b.l;if(rem>=len)n+=1+Math.floor((rem-len)/(len+st.kerf))});return n}

function pack(B,d,copies=1){
  const boards=B.boards.map(b=>({...b,cuts:[],used:0}));
  const inst=[];for(let c=0;c<copies;c++)d.inst.forEach(p=>inst.push({...p}));
  const miss=[],warn=new Set();
  [...inst].sort((a,b)=>(!!b.wall-!!a.wall)||b.minW-a.minW||b.len-a.len).forEach(pc=>{
    const b=placeOne(boards,pc,d.t);
    if(!b){miss.push(pc);return}
    put(b,pc);
    if(pc.wall&&Math.abs(b.t-d.t)>1)warn.add('Épaisseurs différentes : certaines pièces de paroi viennent de planches de '+b.t+' mm au lieu de '+d.t+' mm. Garde la même épaisseur sur une même face.');
  });
  let lat=null;
  if(st.pose==='terrasse'){
    const len=st.W-2*d.t,cands=[...new Set(boards.map(b=>b.w))];
    /* par travée : le nombre de lattes dont le jour réel (aux deux bouts et entre lattes) est le plus proche du jour voulu, 3 mm minimum */
    const plan=w=>{let dev=0;const per=d.bays.map(([a,b])=>{const c=b-a;let best=0,bd=Infinity;for(let n=Math.floor((c-3)/(w+3));n>=1;n--){const g=(c-n*w)/(n+1),dd=Math.abs(g-st.gap);if(dd<bd){bd=dd;best=n}}if(best)dev+=bd*best;return best});const n=per.reduce((x,y)=>x+y,0);return {w,per,n,dev:n?dev/n:Infinity,sup:supply(boards,w,len)}};
    const ps=cands.map(plan).filter(p=>p.n>0);
    const ok=ps.filter(p=>p.sup>=p.n).sort((a,b)=>a.dev-b.dev||a.n-b.n);
    lat=ok[0]||ps.sort((a,b)=>b.sup/b.n-a.sup/a.n)[0]||null;
    if(lat){
      const gaps=d.bays.map(([a,b],i)=>lat.per[i]?(b-a-lat.per[i]*lat.w)/(lat.per[i]+1):0);
      lat.gaps=gaps;lat.gap=Math.round(gaps.reduce((s,g,i)=>s+g*lat.per[i],0)/Math.max(1,lat.n));
      for(let i=0;i<lat.n*copies;i++){const pc={key:'F',name:'Latte de fond',len,minW:lat.w,exact:lat.w,note:''};inst.push(pc);const b=placeOne(boards,pc,d.t);if(b)put(b,pc);else miss.push(pc)}
    }
    for(let i=0;i<d.nFeet*copies;i++){const pc={key:'G',name:'Pied (dé de palette)',len:0,minW:0,foot:true,note:'sous les coins et les montants intermédiaires'};inst.push(pc);if(i>=B.des)miss.push(pc)}
  }
  /* repères : une lettre par type de pièce, dans l'ordre de montage */
  const groups=[];const byKey={};
  inst.forEach(p=>{if(!byKey[p.key]){byKey[p.key]={id:String.fromCharCode(65+groups.length),name:p.name,len:p.len,minW:p.minW,flex:p.flex,foot:p.foot,note:p.note,qty:0,col:COL[groups.length%COL.length]};groups.push(byKey[p.key])}const g=byKey[p.key];g.qty++;p.lab=g.id+g.qty;p.gid=g.id;p.col=g.col});
  if(lat)lat.id=byKey.F&&byKey.F.id;
  inst.forEach(p=>{if(p.ripTo)byKey[p.key].rip=(byKey[p.key].rip||0)+1});
  const used=boards.filter(b=>b.cuts.length);
  const pl=used.reduce((s,b)=>s+b.cuts.reduce((x,c)=>x+c.len,0),0),bl=used.reduce((s,b)=>s+b.l,0);
  const rips=inst.filter(p=>p.ripTo).length;
  return {used,miss,warn:[...warn],util:bl?pl/bl:0,free:boards.length-used.length,total:boards.length,groups,byKey,lat,rips,inst};
}

function hardware(d,r){
  const lim=d.t+d.tp-4,sl=[80,70,60,50,45,40,35,30].find(x=>x<=lim)||30;
  const wallPieces=d.inst.filter(p=>p.wall).length,perCorner=Math.max(3,Math.ceil(st.H/150));
  let vis=wallPieces*4+d.cross*2+4*perCorner;
  if(st.pose==='terrasse'){d.bays.forEach(([a,b])=>{vis+=2*Math.max(2,Math.ceil((b-a)/250))});vis+=(r.lat?r.lat.n:0)*2}
  const box=Math.ceil(vis/50)*50,feutre=Math.ceil(2*(st.L+st.W)*st.H/1e6*1.1*10)/10;
  const out=[
    {a:'Vis bois extérieur (inox ou zinguées) 4 × '+sl+' mm',q:vis+' vis (boîte de '+box+')',c:box*.05},
    {a:"Feutre géotextile pour l'intérieur des parois (ou bâche épaisse sans PVC)",q:feutre.toLocaleString('fr-FR')+' m²',c:feutre*2.5},
    {a:'Agrafes pour fixer le feutre',q:'1 boîte',c:4}];
  if(st.pose==='terrasse')out.push({a:'Vis 5 × 80 mm pour fixer les pieds',q:2*d.nFeet+' vis',c:2*d.nFeet*.12});
  else{const g=Math.ceil(st.L*st.W/1e6*1.1*10)/10;out.push({a:'Grillage anti-taupes sous le bac',q:g.toLocaleString('fr-FR')+' m²',c:g*4,opt:true})}
  out.push({a:'Huile ou lasure extérieure',q:'0,5 L',c:9,opt:true});
  return {items:out,perCorner,sl};
}

/* ---------- dessin ---------- */
let CTX=null;
function drawFront(svg,plants){
  const W=svg.clientWidth,H=svg.clientHeight;if(!W||!H||!CTX)return;
  const {d}=CTX,feet=st.pose==='terrasse'?78:0,m={l:24,r:112,t:plants?H*.34:18,b:46};
  const s=Math.min((W-m.l-m.r)/st.L,(H-m.t-m.b)/(st.H+feet)),bw=st.L*s,bh=st.H*s,fh=feet*s,x0=m.l+(W-m.l-m.r-bw)/2,y0=H-m.b-fh-bh;
  let o='';
  if(plants){
    let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
    const n=Math.max(4,Math.round(bw/45));
    for(let i=0;i<n;i++){const cx=x0+bw*(i+.5)/n,h=Math.max(20,(y0-10)*(.55+rnd()*.4));
      o+=`<path d="M${cx} ${y0+4} Q${cx-4} ${y0-h*.5} ${cx+(rnd()-.5)*10} ${y0-h}" stroke="var(--leaf)" stroke-width="2" fill="none"/>`;
      for(let k=0;k<3;k++){const ly=y0-h*(.3+k*.25),dir=k%2?1:-1,lw=14+rnd()*14;o+=`<ellipse cx="${cx+dir*lw*.6}" cy="${ly}" rx="${lw*.8}" ry="${lw*.34}" transform="rotate(${dir*-28} ${cx+dir*lw*.6} ${ly})" fill="color-mix(in srgb,var(--leaf) 22%,transparent)" stroke="var(--leaf)" stroke-width="1.6"/>`}
      if(i%2===0)o+=`<circle cx="${cx+6}" cy="${y0-h*.62}" r="${5+rnd()*3}" fill="#d6452b" stroke="var(--ink)" stroke-width="1"/>`;
    }
    o+=`<path d="M${x0+4} ${y0+2} q${bw/4} -9 ${bw/2} -3 t${bw/2-8} 0" fill="none" stroke="var(--ink)" stroke-width="1.5"/>`;
  }
  const tones=['var(--wood)','var(--wood2)','var(--wood)'];
  const posts=[d.t+d.wp/2,st.L-d.t-d.wp/2,...d.xs];
  let yAcc=y0+bh;
  d.rp.rows.forEach((r,ri)=>{
    const rh=r.h*s,y=yAcc-rh;
    o+=`<rect x="${x0}" y="${y}" width="${bw}" height="${Math.max(1,rh-1.5)}" fill="${tones[ri%3]}" stroke="var(--ink)" stroke-width="1.5"/>`;
    for(let g=1;g<3;g++)o+=`<line x1="${x0+6}" x2="${x0+bw-6}" y1="${y+rh*g/3}" y2="${y+rh*g/3+(g-1.5)*3}" stroke="var(--ink)" stroke-opacity=".15"/>`;
    (r.segs||[]).slice(0,-1).forEach(([,b])=>o+=`<line x1="${x0+b*s}" x2="${x0+b*s}" y1="${y}" y2="${y+rh-1.5}" stroke="var(--ink)" stroke-width="2.5"/>`);
    posts.forEach(px=>o+=`<circle cx="${x0+px*s}" cy="${y+rh/2}" r="2" fill="var(--ink)" opacity=".55"/>`);
    yAcc=y;
  });
  const pw=d.wp*s;
  [x0+d.t*s,x0+(st.L-d.t-d.wp)*s,...d.xs.map(x=>x0+(x-d.wp/2)*s)].forEach(px=>o+=`<rect x="${px}" y="${y0}" width="${pw}" height="${bh}" fill="none" stroke="var(--ink)" stroke-dasharray="4 4" opacity=".55"/>`);
  if(feet){const fw=Math.max(4,100*s);[0,st.L-100,...d.xs.map(x=>x-50)].forEach(fx=>o+=`<rect x="${x0+fx*s}" y="${y0+bh}" width="${fw}" height="${fh}" fill="var(--wood3)" stroke="var(--ink)" stroke-width="1.5"/>`);o+=`<line x1="${x0-10}" x2="${x0+bw+10}" y1="${y0+bh+fh}" y2="${y0+bh+fh}" stroke="var(--ink)" stroke-width="1"/>`}
  {
    const yd=y0+bh+fh+22,xd=x0+bw+22;
    o+=`<line x1="${x0}" x2="${x0+bw}" y1="${yd}" y2="${yd}" stroke="var(--pen)"/><line x1="${x0}" x2="${x0}" y1="${yd-6}" y2="${yd+6}" stroke="var(--pen)"/><line x1="${x0+bw}" x2="${x0+bw}" y1="${yd-6}" y2="${yd+6}" stroke="var(--pen)"/>`;
    o+=`<text x="${x0+bw/2}" y="${yd-6}" text-anchor="middle" font-size="18" fill="var(--pen)">${fmt(st.L)}</text>`;
    o+=`<line x1="${xd}" x2="${xd}" y1="${y0}" y2="${y0+bh}" stroke="var(--pen)"/><line x1="${xd-6}" x2="${xd+6}" y1="${y0}" y2="${y0}" stroke="var(--pen)"/><line x1="${xd-6}" x2="${xd+6}" y1="${y0+bh}" y2="${y0+bh}" stroke="var(--pen)"/>`;
    o+=`<text x="${xd+8}" y="${y0+bh/2+5}" font-size="18" fill="var(--pen)">${fmt(st.H)}</text>`;
  }
  svg.innerHTML=`<style>text{paint-order:stroke;stroke:var(--soft);stroke-width:4px;font-family:Archivo,sans-serif}</style>`+o;
}
function drawTop(svg){
  const W=svg.clientWidth,H=svg.clientHeight;if(!W||!H||!CTX)return;
  const {d,r}=CTX,m={l:24,r:100,t:14,b:14};
  const s=Math.min((W-m.l-m.r)/st.L,(H-m.t-m.b)/st.W),bw=st.L*s,bh=st.W*s,x0=m.l+(W-m.l-m.r-bw)/2,y0=m.t+(H-m.t-m.b-bh)/2,t=d.t*s;
  const terre=st.pose!=='terrasse';
  let o=`<rect x="${x0}" y="${y0}" width="${bw}" height="${bh}" fill="var(--wood2)" stroke="var(--ink)" stroke-width="1.5"/><rect x="${x0+t}" y="${y0+t}" width="${bw-2*t}" height="${bh-2*t}" fill="${terre?'color-mix(in srgb,#7a5230 30%,var(--bg))':'var(--bg)'}"/>`;
  if(!terre&&r.lat){
    d.bays.forEach(([a,b],i)=>{const n=r.lat.per[i],g=r.lat.gaps[i];for(let k=0;k<n;k++){const sx=a+g+k*(r.lat.w+g);o+=`<rect x="${x0+sx*s}" y="${y0+t}" width="${Math.max(1,r.lat.w*s)}" height="${bh-2*t}" fill="${k%2?'var(--wood)':'var(--wood2)'}" stroke="var(--ink)" stroke-width=".8"/>`}});
  }
  const R=(x,y,w,h)=>`<rect x="${x0+x*s}" y="${y0+y*s}" width="${Math.max(1,w*s)}" height="${Math.max(1,h*s)}" fill="var(--wood3)" stroke="var(--ink)" stroke-width="1"/>`;
  const L=st.L,Wd=st.W,T=d.t,wp=d.wp,wp2=Math.max(20,d.wp2),tp=d.tp;
  [[0,0],[1,0],[0,1],[1,1]].forEach(([fx,fy])=>{
    const x1=fx?L-T-wp:T,y1=fy?Wd-T-tp:T;o+=R(x1,y1,wp,tp);
    const x2=fx?L-T-tp:T,y2=fy?Wd-T-tp-wp2:T+tp;o+=R(x2,y2,tp,wp2);
  });
  d.xs.forEach(x=>{o+=R(x-wp/2,T,wp,tp)+R(x-wp/2,Wd-T-tp,wp,tp)});
  if(terre)o+=`<text x="${x0+bw/2}" y="${y0+bh/2+6}" text-anchor="middle" font-size="${Math.min(17,Math.max(11,bw/14))}" fill="var(--ink)">sans fond</text>`;
  o+=`<text x="${x0+bw+8}" y="${y0+bh/2+5}" font-size="18" fill="var(--pen)">${fmt(st.W)}</text>`;
  svg.innerHTML=`<style>text{paint-order:stroke;stroke:var(--soft);stroke-width:4px;font-family:Archivo,sans-serif}</style>`+o;
}
let HERO=null,LAST={cost:0,newWood:0};
const shareText=()=>LAST.newWood>0?`Mon bac en palettes : ${eur(LAST.cost)} au lieu d'environ ${eur(Math.round(LAST.newWood))} en bois neuf. Calculé avec mes propres planches :`:'Mon bac en palettes, calculé avec mes propres planches :';
function evalWith(over,copies=1){const save=st;st={...st,...over};try{const B=getBoards(),d=design(B);return {B,d,r:pack(B,d,copies)}}finally{st=save}}
function drawAll(){
  drawFront($('#frontSvg'),false);drawTop($('#topSvg'));draw3D();
}

/* ---------- interface ---------- */
function stockUI(){
  const F=(lab,i,k,val,min,aria)=>`<label class="f"><span>${lab}</span><input type="number" id="s${i}${k}" data-i="${i}" data-k="${k}" value="${esc(val)}" min="${min}" aria-label="${aria}"></label>`;
  $('#stock').innerHTML=st.stock.map((g,i)=>`<div class="srow"><input class="nm" type="text" id="s${i}n" data-i="${i}" data-k="n" value="${esc(g.n)}" aria-label="Nom du groupe">${F('Longueur (mm)',i,'l',g.l,isDe(g)?50:100,'Longueur en mm')}${F('Largeur (mm)',i,'w',g.w,20,'Largeur en mm')}${F('Épaisseur (mm)',i,'t',g.t,8,'Épaisseur en mm')}${F('Nombre',i,'q',g.q,0,'Nombre')}<button class="x" type="button" data-del="${i}" aria-label="Supprimer le groupe">×</button></div>`).join('')||'<p class="small">Aucune planche pour l\'instant.</p>';
}
function wwUI(){const ws=plankWidths();$('#oWW').innerHTML=`<option value="auto">Automatique : le moins de refente</option>`+ws.map(w=>`<option value="${w}">Seulement ${w} mm de large</option>`).join('');$('#oWW').value=ws.includes(+st.ww)?String(st.ww):'auto'}
function syncDims(){['L','W','H'].forEach(k=>{$('#r'+k).value=st[k]/10;$('#n'+k).value=st[k]/10});$('#oGap').value=st.gap;$('#oKerf').value=st.kerf;$('#oLoss').value=st.loss;document.querySelectorAll('#pose [data-pose]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.pose===st.pose)));$('#oTrim').value=st.trim;$('#oGap').disabled=st.pose!=='terrasse'}

function render(){
  const B=getBoards(),d=design(B),r=pack(B,d),hw=hardware(d,r);
  CTX={d,r};
  palUI();ppUI();
  const empty=!B.boards.length;
  /* hauteurs sans refente */
  const ex=d.rp.exact,near=[...ex].sort((a,b)=>Math.abs(a.S-st.H)-Math.abs(b.S-st.H)).slice(0,4).sort((a,b)=>a.S-b.S);
  $('#hsug').innerHTML=empty||!near.length?'':`<div class="chips"><span class="small">Hauteurs qui tombent juste avec tes planches :</span>${near.map(e=>`<button type="button" class="chip" data-h="${e.S}" aria-pressed="${Math.abs(e.S-st.H)<=2}" title="${esc(e.desc)} cm">${num(e.S)} cm</button>`).join('')}</div>`;
  const v=$('#verdict');
  const perPal=8*(1200-2*st.trim)+3*(800-2*st.trim);
  if(empty){v.className='verdict info';v.innerHTML=`<b>Ajoute tes palettes</b><span>Indique combien tu as de palettes à l'étape 2.</span>`}
  else if(!r.miss.length){const feetTxt=st.pose==='terrasse'?` et ${d.nFeet} dés en pieds`:'';v.className='verdict ok';v.innerHTML=`<b>✓ Tes palettes suffisent</b><span>${r.used.length} planches utilisées sur ${r.total}${feetTxt}${B.removed?`, ${B.removed} mises de côté par prudence`:''}.</span>`}
  else{
    const mg={};r.miss.forEach(p=>{mg[p.gid]=(mg[p.gid]||0)+1});
    const lines=Object.keys(mg).sort().map(id=>{const g=r.groups.find(x=>x.id===id);return g.foot?`${mg[id]} × pied (dé de palette)`:`${mg[id]} × ${g.name.toLowerCase()} de ${fmt(g.len)}${g.minW&&!g.flex?` (${fmt(g.minW)} de large)`:''}`});
    const lin=r.miss.filter(p=>!p.foot).reduce((s,p)=>s+p.len,0),pal=Math.ceil(lin/perPal);
    const maxL=Math.max(0,...B.boards.map(b=>b.l)),tooLong=r.miss.find(p=>!p.foot&&p.len>maxL);
    /* En palettes standard : nombre exact de palettes à ajouter, en refaisant le calcul */
    const n0=palCount();let add=0;
    if(n0!==null&&!r.miss.some(p=>p.foot&&!lin)){for(let e=1;e<=10;e++){const t=evalWith({stock:palette().map(g=>({...g,q:g.q*(n0+e)}))});if(!t.r.miss.length){add=e;break}}}
    v.className='verdict ko';
    if(add){v.innerHTML=`<b>Il te manque ${add} ${plural(add,'palette','palettes')}</b><span>Avec ${n0+add} palettes, ça passe : touche + à l'étape 2.</span>`}else
    v.innerHTML=`<b>Il manque ${r.miss.length} ${plural(r.miss.length,'pièce','pièces')}</b><span>${lines.map(esc).join(' · ')}.${lin?` Il faudrait environ ${pal} ${plural(pal,'palette','palettes')} de plus.`:''}${tooLong?` La pièce ${esc(tooLong.name.toLowerCase())} fait ${fmt(tooLong.len)}, plus que ta plus longue planche utilisable (${fmt(maxL)}).`:''}${r.miss.some(p=>p.foot)?' À défaut de dés, des cales en bois ou des briques font l\'affaire.':''}</span>`;
  }
  const plcs=r.inst.filter(p=>!p.foot).length,hours=1+plcs*.08+r.rips*.05+(st.pose==='terrasse'?.5:0);
  const cost=hw.items.filter(h=>!h.opt).reduce((s,h)=>s+h.c,0);
  $('#kpis').innerHTML=`<div><b>${plcs}</b><small>pièces</small></div><div><b>≈ ${Math.max(1,Math.round(hours*2)/2).toLocaleString('fr-FR')} h</b><small>de travail</small></div><div><b id="kTot">${eur(cost)}</b><small>au total</small></div>`;
  const Wn=[...r.warn];
  if(st.H>1.5*st.W)Wn.push("Bac haut et peu profond : risque de basculement une fois rempli. Élargis-le ou fixe-le à un mur.");
  if(d.rp.rip>0){const alt=near.filter(e=>Math.abs(e.S-st.H)>2).map(e=>fmt(e.S));Wn.push(`Le rang du haut doit être refendu à ${fmt(d.rp.rows[d.rp.rows.length-1].h)} de large (pièces marquées ↓, scie circulaire ou sauteuse).${alt.length?' Pour l\'éviter, choisis une hauteur sans refente : '+alt.slice(0,3).join(', ')+'.':''}`)}
  if(d.joints)Wn.push(`Tes planches font au plus ${fmt(d.maxWall)} une fois les bouts recoupés : les parois longues sont aboutées, et chaque jonction tombe au milieu d'un montant intermédiaire${d.m>1?', en alternant d\'un rang à l\'autre':''}.`);
  else if(d.m>0)Wn.push(`Longueur supérieure à 100 cm : ${2*d.m} montants intermédiaires ajoutés pour éviter que les parois ne bombent sous la poussée de la terre.`);
  if(d.joints&&d.wp<80)Wn.push('Montants étroits : les jonctions n\'ont que '+fmt(d.wp/2)+' d\'appui de chaque côté. Double les montants intermédiaires si tu peux.');
  if(d.wp2<40)Wn.push('Bac très étroit : la place manque pour des montants en L. Élargis le bac ou visse un seul montant par coin.');
  if(st.W-2*d.t<150)Wn.push('Profondeur intérieure très faible : peu de terre, elle séchera vite.');
  if(st.pose==='terrasse'&&r.lat&&Math.abs(r.lat.gap-st.gap)>4)Wn.push(`Avec des lattes de ${fmt(r.lat.w)}, le jour réel entre les lattes du fond est d'environ ${r.lat.gap} mm.`);
  $('#warns').innerHTML=empty?'':Wn.map(w=>`<li>${esc(w)}</li>`).join('');
  $('#parts').innerHTML=r.groups.map(g=>{const wd=g.foot||!g.minW?'':g.flex?'au moins '+fmt(g.minW)+' de large':fmt(g.minW)+' de large';const note=[wd,g.note,g.rip?g.rip+' à recouper en largeur ↓':''].filter(Boolean).join(' · ');return `<tr><td><span class="rep" style="background:${g.col}">${g.id}</span></td><td>${esc(g.name)}${note?`<small>${esc(note)}</small>`:''}</td><td class="n">${g.foot?g.qty+' dés entiers':g.qty+' × '+fmt(g.len)}</td></tr>`}).join('');
  $('#sumParts').textContent=plcs+' pièces';
  $('#hw').innerHTML=hw.items.map(h=>`<tr><td>${esc(h.a)}${h.opt?'<small>facultatif</small>':''}</td><td>${esc(h.q)}</td><td class="n">${eur(h.c)}</td></tr>`).join('');
  $('#sumHw').textContent=eur(cost);
  $('#tools').textContent='scie sabre ou égoïne, visseuse, mètre, équerre, crayon, agrafeuse'+(r.rips?', scie circulaire ou sauteuse':'')+', gants et lunettes.';
  let prevG=-1;
  $('#cuts').innerHTML=r.used.map((b,i)=>{const g=st.stock[b.gi];const hd=b.gi!==prevG?`<p class="bgrp">${esc(g.n)} <span>· ${fmt(b.raw)} × ${num(b.w)} cm</span></p>`:'';prevG=b.gi;return `${hd}<div class="board"><span class="bn">${i+1}</span><div class="bar">${b.cuts.map(c=>`<span style="width:${c.len/b.l*100}%;background:${c.col}" title="${esc(c.name)} ${fmt(c.len)}${c.ripTo?' · refendre à '+fmt(c.ripTo):''}">${c.lab}${c.ripTo?' ↓':''}</span>`).join('')}</div></div>`}).join('')+(r.miss.filter(p=>!p.foot).length?`<p class="miss">Pièces sans planche : ${r.miss.filter(p=>!p.foot).map(x=>x.lab).join(', ')}</p>`:'');
  const ch=r.used.map(b=>b.l-b.used).filter(x=>x>=300).sort((a,b)=>b-a);
  $('#chutes').innerHTML=`<p class="small">${ch.length?'Chutes réutilisables (≥ 30 cm) : '+ch.map(fmt).join(', ')+'.':'Pas de chute de plus de 30 cm.'} ${r.free} ${plural(r.free,'planche reste intacte','planches restent intactes')} dans ton stock.${st.pose==='terrasse'?` ${Math.max(0,B.des-d.nFeet)} ${plural(Math.max(0,B.des-d.nFeet),'dé restant','dés restants')}.`:''}</p>`;
  /* montage */
  const id=k=>r.byKey[k]?r.byKey[k].id:'';
  const rowsDesc=(()=>{const c={};d.rp.rows.forEach(x=>{const k=fmt(x.h);c[k]=(c[k]||0)+1});return Object.entries(c).map(([k,n])=>`${n} ${plural(n,'rang','rangs')} de ${k}`).join(' et ')})();
  const A=r.groups.filter(g=>g.name.startsWith('Paroi longue')).map(g=>g.id),Bs=r.groups.filter(g=>g.name.startsWith('Paroi de bout')).map(g=>g.id);
  const lst=a=>a.length>1?a.slice(0,-1).join(', ')+' et '+a[a.length-1]:a[0]||'';
  const stp=[];
  stp.push(`Passe un aimant sur chaque planche et retire ou enfonce les bouts de clous.${st.trim?` Recoupe ${num(st.trim)} cm à chaque bout : c'est là que les planches de palette sont souvent fendues ou trouées par les clous.`:''}`);
  stp.push(`Coupe toutes les pièces en suivant le plan de découpe et numérote-les au crayon (A1, A2…). Mesure deux fois, coupe une fois.${r.rips?` Refends à la scie circulaire ou à la sauteuse les ${r.rips} pièces marquées ↓.`:''}`);
  stp.push(`Prépare les 4 montants d'angle : pour chaque coin, visse une pièce ${id('C2')} sur le chant d'une pièce ${id('C1')}, en L, avec ${hw.perCorner} vis.`);
  stp.push(`Monte une paroi longue à plat, face extérieure contre le sol : pose les pièces ${lst(A)} les unes au-dessus des autres (${rowsDesc}${d.rp.rip?', la refendue en haut':''}). Visse les montants d'angle côté ${id('C1')} contre la paroi, à ${fmt(d.t)} de chaque extrémité pour laisser la place aux parois de bout${d.m?`, puis ${d.m>1?'les montants intermédiaires':'le montant intermédiaire'} ${id('D')} centré${d.m>1?'s':''} à ${d.xs.map(fmt).join(', ')} du bord`:''}.${d.joints?' Les jonctions des planches tombent au milieu des montants intermédiaires.':''} Fais la deuxième paroi longue pareil.`);
  stp.push(`Relie les deux parois longues avec les pièces ${lst(Bs)} : elles se placent entre les parois longues et se vissent dans les montants d'angle. Contrôle l'équerrage : les deux diagonales doivent être égales.`);
  if(st.pose==='terrasse'){
    if(r.byKey[Object.keys(r.byKey).find(k=>k[0]==='E')])stp.push(`Visse les tasseaux ${r.groups.filter(g=>g.name==='Tasseau de fond').map(g=>g.id).join(', ')} en bas des parois longues, côté intérieur, entre les montants, à fleur du bas.`);
    if(r.lat)stp.push(`Pose les ${r.lat.n} lattes ${r.lat.id} sur les tasseaux, espacées d'environ ${r.lat.gap} mm pour le drainage, et visse-les.`);
    stp.push(`Retourne le bac et visse un dé sous chaque coin${d.m?' et sous chaque montant intermédiaire':''} (${d.nFeet} pieds) : le fond ne touche plus la dalle et l'eau s'écoule.`);
    stp.push(`Agrafe le feutre géotextile contre les parois intérieures et sur les lattes.`);
    stp.push(`Mets le bac en place, ajoute une couche drainante (graviers ou billes d'argile) puis le terreau.`);
  }else{
    stp.push(`Prépare l'emplacement : enlève l'herbe, ameublis la terre et mets de niveau. En cas de taupes ou de campagnols, agrafe un grillage sous le bac.`);
    stp.push(`Agrafe le feutre géotextile contre les parois intérieures, sans couvrir le fond : la terre du bac doit toucher le sol pour l'eau et les vers de terre.`);
    stp.push(`Mets le bac en place et remplis-le : branches et carton au fond, puis compost et terreau.`);
  }
  $('#steps').innerHTML=stp.map(s=>`<li>${esc(s)}</li>`).join('');
  /* ---------- terre, poids, plantations, économies ---------- */
  const inL=st.L-2*d.t,inW=st.W-2*d.t;
  const tas=r.inst.filter(p=>p.name==='Tasseau de fond'&&p.bw),fondH=st.pose==='terrasse'?(tas.length?Math.max(...tas.map(p=>p.bw)):100)+d.t:0;
  const fillH=Math.max(0,st.H-fondH-30),V=inL*inW*fillH/1e6,area=st.L*st.W/1e6;
  const woodV=r.used.reduce((s,b)=>s+b.cuts.reduce((x,c)=>x+c.len*(c.ripTo||b.w)*b.t,0),0)/1e9+(st.pose==='terrasse'?d.nFeet*145*100*78/1e9:0);
  const woodKg=woodV*480,woodM2=r.used.reduce((s,b)=>s+b.cuts.reduce((x,c)=>x+c.len*(c.ripTo||b.w),0),0)/1e6;
  const kgLo=Math.round(V*.7+woodKg),kgHi=Math.round(V*1.2+woodKg),perM2=kgHi/area;
  const bag=40,priceL=.2,L0=v=>Math.round(v);
  let fh='';
  if(empty||V<=0){fh='<p class="small">Ajuste les dimensions pour calculer la terre.</p>'}
  else{
    fh+=`<p>Volume à remplir : <b>${L0(V)} litres</b> (jusqu'à 3 cm sous le bord${st.pose==='terrasse'?', au-dessus du fond':''}).</p>`;
    let layers;
    if(st.pose==='terrasse'){const drain=inL*inW*50/1e6;layers=[['Billes d\'argile ou graviers (drainage, 5 cm)',drain,'à acheter'],['Mélange terreau (2/3) et compost (1/3)',Math.max(0,V-drain),'à acheter']]}
    else if(fillH>=250)layers=[['Branches, bois mort, tiges coupées (au fond)',V*.3,'gratuit, du jardin'],['Feuilles mortes, tontes sèches, carton brun',V*.2,'gratuit'],['Compost',V*.2,'maison ou à acheter'],['Terre du jardin mélangée à du terreau (en surface)',V*.3,'à acheter en partie']];
    else layers=[['Terreau',V*.67,'à acheter'],['Compost',V*.33,'maison ou à acheter']];
    fh+=`<table><thead><tr><th>Du bas vers le haut</th><th class="n">Volume</th></tr></thead><tbody>${layers.map(l=>`<tr><td>${esc(l[0])}<small>${esc(l[2])}</small></td><td class="n">${L0(l[1])} L</td></tr>`).join('')}</tbody></table>`;
    const allBags=Math.ceil(V/bag);
    if(st.pose!=='terrasse'&&fillH>=250){const buy=Math.ceil(V*.3/bag);fh+=`<p class="small">Remplissage en lasagnes : les couches du bas se décomposent et nourrissent le bac pendant des années. Tu n'achètes qu'environ <b>${buy} sac${buy>1?'s':''} de ${bag} L</b> au lieu de ${allBags}, soit environ ${eur((allBags-buy)*bag*priceL)} d'économie sur le terreau. La terre se tasse : prévois d'en rajouter au printemps suivant.</p>`}
    else fh+=`<p class="small">Soit environ ${allBags} sac${allBags>1?'s':''} de ${bag} L.</p>`;
    fh+=`<p>Poids une fois rempli et arrosé : <b>environ ${kgLo} à ${kgHi} kg</b>, dont ${Math.round(woodKg)} kg de bois.</p>`;
    if(st.pose==='terrasse'&&perM2>350)fh+=`<div class="load">Attention : environ ${Math.round(perM2)} kg/m², plus que la charge courante prévue pour un balcon (environ 350 kg/m²). Sur un balcon, réduis la hauteur ou demande l'avis du syndic. Sur une dalle au sol, pas de souci.</div>`;
  }
  $('#fill').innerHTML=fh;
  const CULT=[
    {n:'Tomates',a:500,b:600,p:40,tip:'avec un tuteur, côté le plus ensoleillé'},
    {n:'Courgettes',a:800,b:800,p:40,tip:'un pied prend vite toute la place'},
    {n:'Salades',a:250,b:250,p:15,tip:'à ressemer toutes les 3 semaines'},
    {n:'Fraisiers',a:300,b:300,p:20,tip:'vivaces, en place pour 3 ans'},
    {n:'Aromatiques (basilic, persil…)',a:250,b:250,p:20,tip:'en bordure, faciles à cueillir'},
    {n:'Carottes',rang:200,p:30,tip:'en rangs, éclaircir à 3–5 cm'},
    {n:'Radis',rang:150,p:15,tip:'en rangs, prêts en 4 semaines'}];
  const depth=st.pose==='terrasse'?fillH:Infinity;
  const rows=(w,sp)=>w>=sp*.5?Math.max(1,Math.floor(w/sp)):0,grid=(a,b)=>Math.max(Math.floor(inL/a)*rows(inW,b),Math.floor(inL/b)*rows(inW,a));
  $('#plant').innerHTML=empty||V<=0?'':`<p class="small" style="margin-top:-4px">${st.pose==='terrasse'?`Profondeur de terre : ${fmt(fillH)}.`:'Sans fond, les racines descendent dans le sol : la profondeur ne limite pas.'} Surface de culture : ${(inL*inW/1e6).toLocaleString('fr-FR',{maximumFractionDigits:2})} m².</p><table><thead><tr><th>Culture</th><th class="n">Si tu ne mets que ça</th></tr></thead><tbody>${CULT.map(c=>{let q;if(depth<c.p*10)q=`<span class="miss">trop peu profond (${c.p} cm mini)</span>`;else if(c.rang){const n=Math.floor(inW/c.rang);q=n?`${n} rang${n>1?'s':''} de ${fmt(inL)}`:'trop étroit'}else{const n=grid(c.a,c.b);q=n?`${n} pied${n>1?'s':''}`:'<span class="small">trop petit</span>'}return `<tr><td>${esc(c.n)}<small>${esc(c.tip)}</small></td><td class="n">${q}</td></tr>`}).join('')}</tbody></table><p class="small">Mélange les cultures : par exemple des tomates au fond, des salades et du basilic devant. Les quantités sont données pour un bac planté d'une seule culture.</p>`;
  const newWood=woodM2*20+(st.pose==='terrasse'?d.nFeet*2:0);
  /* palettes nécessaires pour ce bac : la plus petite quantité qui suffit (palettes standard), sinon estimation à 11 planches par palette */
  const n0=palCount();let need=null,est=false;
  if(n0!==null){const ok=k=>!evalWith({stock:palette().map(g=>({...g,q:g.q*k}))}).r.miss.length;
    if(!r.miss.length){need=n0;for(let k=1;k<n0;k++)if(ok(k)){need=k;break}}else for(let k=n0+1;k<=n0+10;k++)if(ok(k)){need=k;break}}
  else if(!empty){need=Math.max(1,Math.ceil(r.used.length/11));est=true}
  const palCost=need?need*st.pp:0,total=cost+palCost,saved=newWood-palCost;
  LAST={cost:total,newWood:newWood+cost};
  $('#kTot').textContent=eur(total);
  $('#money').innerHTML=empty?'':`<table><tbody>
    <tr><td>Palettes${need?`<small>${est?'environ ':''}${need} ${plural(need,'palette nécessaire','palettes nécessaires')} pour ce bac${n0!==null&&need<n0?` (tu en as ${n0}, il t'en restera ${n0-need})`:''}</small>`:''}</td><td class="n">${need?(st.pp?`${need} × ${eur(st.pp)} = ${eur(palCost)}`:'gratuites'):'—'}</td></tr>
    <tr><td>Vis et fournitures<small>détail dans « Vis, fournitures et outils »</small></td><td class="n">${eur(cost)}</td></tr>
    <tr><td><b>Total</b></td><td class="n"><b>${eur(total)}</b></td></tr>
    <tr><td>Le même bac en bois neuf<small>planches de pin traité et vis, prix indicatif</small></td><td class="n">≈ ${eur(Math.round(newWood+cost))}</td></tr>
  </tbody></table>`;
  $('#sumMoney').textContent=eur(total);
  $('#eco').innerHTML=empty||r.miss.length?'':saved>0?`<b>≈ ${eur(Math.round(saved))} économisés</b> par rapport au même bac en bois neuf.`:`<span class="miss">À ce prix-là, des planches neuves reviennent moins cher que les palettes.</span>`;
  const url=shareURL();
  $('#waBtn').href='https://wa.me/?text='+encodeURIComponent(shareText()+' '+url);
  $('#printhead').innerHTML=`<h1>Fiche d'atelier : ${esc($('#pName').value||'Jardinière')}</h1><p>Bac de ${num(st.L)} × ${num(st.W)} × ${num(st.H)} cm (cotes extérieures), ${st.pose==='terrasse'?'sur terrasse, avec fond et pieds':'posé sur la terre, sans fond'} · Le Jardin en Palettes · ${new Date().toLocaleDateString('fr-FR')}</p><p class="url">Rouvrir ce plan : ${esc(url)}</p>`;
  $('#mbar').className=v.className.replace('verdict','').trim()+' noprint';$('#mbarT').textContent=v.firstChild?v.firstChild.textContent.replace('✓ ',''):'';
  $('#topCap').textContent='Vue de dessus (longueur × profondeur), '+(st.pose==='terrasse'?'fond à claire-voie':'sans fond');
  drawAll();
  try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}
}
function full(){stockUI();wwUI();syncDims();render()}

const LIM={L:[40,240],W:[25,80],H:[15,90]};
const clamp=(k,v)=>{const lim=LIM[k];return Math.min(lim[1],Math.max(lim[0],Math.round((+v||lim[0])*10)/10))*10};
['L','W','H'].forEach(k=>{
  $('#r'+k).addEventListener('input',e=>{st[k]=clamp(k,e.target.value);$('#n'+k).value=st[k]/10;render()});
  $('#n'+k).addEventListener('change',e=>{st[k]=clamp(k,e.target.value);$('#r'+k).value=st[k]/10;e.target.value=st[k]/10;render()});
});
$('#hsug').addEventListener('click',e=>{const b=e.target.closest('[data-h]');if(!b)return;st.H=+b.dataset.h;syncDims();render()});
$('#oWW').addEventListener('change',e=>{st.ww=e.target.value==='auto'?'auto':+e.target.value;render()});
$('#pose').addEventListener('click',e=>{const b=e.target.closest('[data-pose]');if(!b)return;st.pose=b.dataset.pose;syncDims();render()});
$('#oTrim').addEventListener('change',e=>{st.trim=+e.target.value;render()});
$('#oGap').addEventListener('change',e=>{st.gap=+e.target.value;render()});
$('#oKerf').addEventListener('change',e=>{st.kerf=+e.target.value;render()});
$('#oLoss').addEventListener('change',e=>{st.loss=+e.target.value;render()});
$('#stock').addEventListener('change',e=>{const el=e.target,i=+el.dataset.i,k=el.dataset.k;if(isNaN(i)||!k)return;const g=st.stock[i];
  if(k==='n')g.n=el.value;else if(k==='m')g.m=el.checked;else{g[k]=Math.max(0,Math.round(+el.value||0));if(k!=='q')g.m=true}
  stockUI();wwUI();render()});
$('#stock').addEventListener('click',e=>{const b=e.target.closest('[data-del]');if(!b)return;st.stock.splice(+b.dataset.del,1);full()});
/* Compteur de palettes : tant que le stock est fait de palettes Europe standard, il se règle en nombre de palettes */
function palCount(){const P=palette();if(st.stock.length!==P.length)return null;let n=null;
  for(let i=0;i<P.length;i++){const g=st.stock[i],p=P[i];if(g.m||g.l!==p.l||g.w!==p.w||g.t!==p.t||g.k!==p.k||g.q%p.q)return null;const k=g.q/p.q;if(n===null)n=k;else if(n!==k)return null}
  return n}
function setPal(n){st.stock=palette().map(g=>({...g,q:g.q*n}));st.ww='auto';full()}
function palUI(){const n=palCount();$('#palBox').hidden=n===null;$('#palCustom').hidden=n!==null;
  if(n!==null){$('#palN').textContent=n;$('#palMinus').disabled=n<=1;$('#palPlus').disabled=n>=20}}
$('#palMinus').addEventListener('click',()=>{const n=palCount();if(n>1)setPal(n-1)});
$('#palPlus').addEventListener('click',()=>{const n=palCount();setPal(Math.min(20,(n||0)+1))});
$('#palBack').addEventListener('click',()=>setPal(3));
const PP=[0,3,5,8];
function ppUI(){$('#ppC').innerHTML=PP.map(v=>`<button type="button" class="chip" data-pp="${v}" aria-pressed="${st.pp===v}">${v?eur(v).replace(',00',''):'Gratuites'}</button>`).join('');if(document.activeElement!==$('#ppN'))$('#ppN').value=PP.includes(st.pp)?'':String(st.pp).replace('.',',')}
$('#ppC').addEventListener('click',e=>{const b=e.target.closest('[data-pp]');if(!b)return;st.pp=+b.dataset.pp;ppUI();render()});
$('#ppN').addEventListener('input',e=>{const v=parseFloat(e.target.value.replace(',','.'));st.pp=isNaN(v)?0:Math.min(100,Math.max(0,v));ppUI();render()});
$('#addGrp').addEventListener('click',()=>{st.stock.push({n:'Planches mesurées',l:1000,w:90,t:18,q:4,m:true,k:'planche'});full()});

/* ---------- partage par lien ---------- */
const b64e=o=>{const by=new TextEncoder().encode(JSON.stringify(o));let bin='';by.forEach(b=>bin+=String.fromCharCode(b));return btoa(bin).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const b64d=t=>{t=t.replace(/-/g,'+').replace(/_/g,'/');const bin=atob(t);return JSON.parse(new TextDecoder().decode(Uint8Array.from(bin,c=>c.charCodeAt(0))))};
const toShare=()=>({v:2,n:($('#pName').value||'').slice(0,60),L:st.L,W:st.W,H:st.H,p:st.pose==='terrasse'?1:0,ww:st.ww,tr:st.trim,lo:st.loss,k:st.kerf,g:st.gap,pp:st.pp,s:st.stock.map(g=>[String(g.n).slice(0,40),g.l,g.w,g.t,g.q,g.m?1:0,isDe(g)?1:0])});
const fromShare=o=>({name:String(o.n||'Projet partagé').slice(0,60),s:norm({L:o.L,W:o.W,H:o.H,pose:o.p?'terrasse':'terre',ww:o.ww,trim:o.tr,loss:o.lo,kerf:o.k,gap:o.g,pp:o.pp,stock:(Array.isArray(o.s)?o.s:[]).slice(0,30).map(a=>({n:a[0],l:a[1],w:a[2],t:a[3],q:a[4],m:!!a[5],k:a[6]?'de':'planche'}))})});
const shareURL=()=>location.href.split(/[?#]/)[0]+'?p='+b64e(toShare());

const PK='jep-projets';
const getP=()=>{try{return JSON.parse(localStorage.getItem(PK))||[]}catch(e){return []}};
const setP=a=>{try{localStorage.setItem(PK,JSON.stringify(a));return true}catch(e){return false}};
function projUI(){const a=getP();$('#pList').innerHTML=a.length?a.map((p,i)=>`<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:6px 0;border-bottom:1px solid var(--line)"><span style="flex:1"><b>${esc(p.name)}</b> <span class="small">${num(p.s.L)} × ${num(p.s.W)} × ${num(p.s.H)} cm</span></span><button class="btn alt" style="min-height:40px" data-open="${i}" type="button">Ouvrir</button><button class="x" data-rm="${i}" type="button" aria-label="Supprimer le projet">×</button></div>`).join(''):'<p class="small" style="margin:0">Aucun projet enregistré.</p>'}
let SHARED=null;
(function(){const q=new URLSearchParams(location.search).get('p');if(!q)return;
  try{const o=fromShare(b64d(q)),prev=localStorage.getItem(KEY);
    if(prev){const a=getP();a.unshift({name:'Mon projet avant le lien partagé',s:norm(JSON.parse(prev))});setP(a)}
    st=o.s;SHARED={ok:true,name:o.name,prev:!!prev};
  }catch(e){SHARED={ok:false}}
  history.replaceState(null,'',location.href.split(/[?#]/)[0]);
})();
$('#pName').value=SHARED&&SHARED.ok?SHARED.name:'Jardinière '+num(st.L)+' × '+num(st.W)+' × '+num(st.H);
if(SHARED){const n=$('#notice');n.hidden=false;n.textContent=SHARED.ok?`Projet partagé chargé : « ${SHARED.name} ».${SHARED.prev?' Ton projet précédent est rangé dans « Mes projets enregistrés ».':''}`:"Ce lien de partage est illisible : le configurateur s'ouvre sur ton dernier projet."}
$('#pSave').addEventListener('click',()=>{const a=getP();a.unshift({name:$('#pName').value.trim()||'Jardinière',s:clone(st)});if(!setP(a))$('#pList').innerHTML='<p class="small">Sauvegarde impossible dans ce navigateur.</p>';else projUI()});
$('#pList').addEventListener('click',e=>{const o=e.target.closest('[data-open]'),x=e.target.closest('[data-rm]'),a=getP();
  if(o){st=norm(a[+o.dataset.open].s);full();$('#pName').value=a[+o.dataset.open].name}
  if(x){a.splice(+x.dataset.rm,1);setP(a);projUI()}});

$('#shareBtn').addEventListener('click',async()=>{jepStat('partage');const url=shareURL(),msg=$('#shareMsg');msg.textContent='';
  if(navigator.share){try{await navigator.share({title:'Ma jardinière en palettes',text:shareText(),url});return}catch(e){if(e&&e.name==='AbortError')return}}
  try{await navigator.clipboard.writeText(url);msg.textContent='Lien copié : colle-le où tu veux. Il contient tout le projet, dimensions et stock compris.'}
  catch(e){msg.innerHTML='Copie ce lien : <input type="text" readonly aria-label="Lien de partage">';const i=msg.querySelector('input');i.value=url;i.select()}});
$('#printBtn').addEventListener('click',()=>{jepStat('impression');window.print()});
$('#waBtn').addEventListener('click',()=>{jepStat('whatsapp');$('#waBtn').href='https://wa.me/?text='+encodeURIComponent(shareText()+' '+shareURL())});
/* ---------- guide des marquages ---------- */
const MARKS=[
  ['HT','ok',"HT (Heat Treatment) : le bois a été chauffé à cœur, sans produit chimique. C'est la palette à choisir pour un potager."],
  ['KD','ok',"KD (Kiln Dried) : bois séché au séchoir, souvent associé à HT. Bon signe."],
  ['DB','mid',"DB (Debarked) : bois écorcé. Ce n'est pas un traitement : cherche aussi HT sur le tampon."],
  ['EPAL','mid',"Logo ovale EPAL : palette Europe aux dimensions standard (1200 × 800 mm), bois de bonne qualité. Vérifie la présence de HT sur le tampon à côté."],
  ['MB','ko',"MB : fumigation au bromure de méthyle, un pesticide. Interdit pour cet usage dans l'Union européenne depuis 2010, mais on trouve encore d'anciennes palettes ou des palettes importées. À écarter."],
  ['Pas de marquage','mid',"Pas de tampon : origine et traitement inconnus. Réserve-la à ce qui ne touche ni la terre ni les légumes (étagère à outils, banc)."],
  ['Palette bleue, rouge…','ko',"Palette de couleur : c'est en général une palette de location qui appartient au loueur. La garder revient à la voler, et elle est souvent traitée. Laisse-la."],
  ['Taches, odeur, moisissure','ko',"Taches d'huile ou de produit, odeur chimique, moisissure : la palette a transporté autre chose que des marchandises propres. À écarter, quel que soit le tampon."]];
$('#markQ').innerHTML=MARKS.map((m,i)=>`<button type="button" class="chip" data-mk="${i}" aria-pressed="false">${esc(m[0])}</button>`).join('');
$('#markQ').addEventListener('click',e=>{const b=e.target.closest('[data-mk]');if(!b)return;const m=MARKS[+b.dataset.mk];
  $('#markQ').querySelectorAll('.chip').forEach(c=>c.setAttribute('aria-pressed',c===b?'true':'false'));
  const a=$('#markA');a.className=m[1];a.textContent=(m[1]==='ok'?'✔ ':m[1]==='ko'?'✘ ':'? ')+m[2]});
$('#pName').addEventListener('change',render);
window.addEventListener('beforeprint',render);
$('#mbarB').addEventListener('click',()=>$('#plan').scrollIntoView({behavior:'smooth'}));


/* ---------- préréglages ---------- */
const PRESETS=[
  {n:'Petit bac balcon',L:800,W:400,H:290,pose:'terrasse'},
  {n:'Bac potager',L:1180,W:600,H:435,pose:'terre'},
  {n:'Grand bac',L:1800,W:800,H:435,pose:'terre'},
  {n:'Carré potager',L:800,W:800,H:290,pose:'terre'},
  {n:'Bac haut, sans se baisser',L:1180,W:600,H:725,pose:'terrasse'}];
const snapH=o=>{const e=evalWith(o).d.rp.exact;return e.length?e.reduce((b,x)=>Math.abs(x.S-o.H)<Math.abs(b-o.H)?x.S:b,e[0].S):o.H};
const presetOf=p=>{const o={L:p.L,W:p.W,H:p.H,pose:p.pose};o.H=snapH(o);return o};
function applyPreset(p,name){Object.assign(st,presetOf(p));$('#pName').value=(name||p.n)+' '+num(st.L)+' × '+num(st.W)+' × '+num(st.H);full()}
$('#presets').innerHTML=PRESETS.map((p,i)=>`<button type="button" class="chip" data-pr="${i}">${esc(p.n)}</button>`).join('');
$('#presets').addEventListener('click',e=>{const b=e.target.closest('[data-pr]');if(b){jepStat('modele');applyPreset(PRESETS[+b.dataset.pr])}});

/* ---------- mode inverse : que construire avec ce stock ? ---------- */
let INV=[];
function maxCopies(o){let k=0;for(let c=1;c<=8;c++){const e=evalWith(o,c);if(!e.B.boards.length||e.r.miss.length)break;k=c}return k}
function inverse(){
  const base=evalWith({});
  if(!base.B.boards.length)return '<p class="small">Ajoute d\'abord des planches à ton stock.</p>';
  const Hs=[...new Set(base.d.rp.exact.map(e=>e.S).filter(S=>S>=250&&S<=600))];
  const Ls=[1180];for(let L=600;L<=2400;L+=100)Ls.push(L);
  const cands=[];Ls.forEach(L=>[300,400,500,600,700,800].forEach(W=>Hs.forEach(H=>cands.push({L,W,H,vol:(L-44)*(W-44)*H}))));
  cands.sort((a,b)=>b.vol-a.vol);
  INV=[];let big=null;
  for(const c of cands){const e=evalWith({L:c.L,W:c.W,H:c.H});if(!e.r.miss.length&&!e.d.rp.rip){big=c;break}}
  let h='';
  if(big){INV.push({n:'Le plus grand bac',L:big.L,W:big.W,H:big.H,pose:st.pose});h+=`<div class="icard"><span><b>Le plus grand bac possible : ${num(big.L)} × ${num(big.W)} × ${num(big.H)} cm</b><span class="small">sans refente, environ ${Math.round(big.vol/1e6)} litres de terre</span></span><button class="btn alt" type="button" data-inv="0">Charger</button></div>`}
  PRESETS.forEach(p=>{const o=presetOf(p),k=maxCopies(o);INV.push({...p,...o});const i=INV.length-1;
    h+=`<div class="icard${k?'':' no'}"><span><b>${esc(p.n)} ${num(o.L)} × ${num(o.W)} × ${num(o.H)} cm</b><span class="small">${k?`Oui : ${k>1?'jusqu\'à '+k+' bacs identiques':'1 bac'}`:'Stock insuffisant pour celui-ci'}</span></span><button class="btn alt" type="button" data-inv="${i}">${k?'Charger':'Voir ce qui manque'}</button></div>`});
  return h;
}
$('#invBtn').addEventListener('click',()=>{jepStat('inverse');const box=$('#inv');box.innerHTML='<p class="small">Calcul en cours…</p>';setTimeout(()=>{box.innerHTML=inverse()},30)});
$('#inv').addEventListener('click',e=>{const b=e.target.closest('[data-inv]');if(!b)return;const p=INV[+b.dataset.inv];Object.assign(st,{L:p.L,W:p.W,H:p.H,pose:p.pose});$('#pName').value=p.n+' '+num(st.L)+' × '+num(st.W)+' × '+num(st.H);full();$('#plan').scrollIntoView({behavior:'smooth'})});


/* ---------- vue 3D et montage animé ----------
   Le bac est modélisé en boîtes (une par pièce), projeté en perspective cavalière tournante et dessiné
   du plus loin au plus proche. Chaque étape ajoute les pièces d'un geste de montage ; les pièces de
   l'étape en cours prennent la couleur de leur repère (A, B, C…) comme dans la liste des pièces. */
const V3={yaw:-0.45,el:0.5,stage:-1,play:null};
function model3D(){
  if(!CTX)return null;
  const {d,r}=CTX,L=st.L,W=st.W,H=st.H,t=d.t,tp=d.tp,wp=d.wp,wp2=Math.max(20,d.wp2);
  const terr=st.pose==='terrasse',zb=terr?78:0,col=k=>(r.byKey[k]||{}).col||'#ccc',lab=k=>(r.byKey[k]||{}).id||'';
  const S=[];const add=(si,k,x0,x1,y0,y1,z0,z1)=>{(S[si]=S[si]||[]).push({k,c:col(k),id:lab(k),b:[x0,x1,y0,y1,z0,z1]})};
  const cap=[];
  cap.push(`Les 4 montants d'angle en L (${lab('C1')} + ${lab('C2')})`);
  [[t,t+wp,0],[L-t-wp,L-t,1]].forEach(([a,b,right])=>[[t,t+tp],[W-t-tp,W-t]].forEach(([y0,y1],back)=>{
    add(0,'C1',a,b,y0,y1,zb,zb+H);
    const cx=right?[L-t-tp,L-t]:[t,t+tp],cy=back?[W-t-tp-wp2,W-t-tp]:[t+tp,t+tp+wp2];
    add(0,'C2',cx[0],cx[1],cy[0],cy[1],zb,zb+H);
  }));
  const walls=(si,y0,y1)=>{let z=zb;d.rp.rows.forEach(rw=>{(rw.segs||[[0,L]]).forEach(([a,b])=>add(si,'A'+Math.round(b-a)+'-'+rw.h,a,b,y0,y1,z,z+rw.h-1));z+=rw.h});d.xs.forEach(x=>add(si,'D',x-wp/2,x+wp/2,y0<1?t:W-t-tp,y0<1?t+tp:W-t,zb,zb+H))};
  cap.push(`Première paroi longue vissée sur les montants${d.m?` (et ${d.m} montant${d.m>1?'s':''} intermédiaire${d.m>1?'s':''} ${lab('D')})`:''}`);walls(1,0,t);
  cap.push('Seconde paroi longue');walls(2,W-t,W);
  cap.push(`Parois de bout ${[...new Set(d.rp.rows.map(rw=>lab('B'+rw.h)))].join(', ')}, entre les parois longues`);
  {let z=zb;d.rp.rows.forEach(rw=>{add(3,'B'+rw.h,0,t,t,W-t,z,z+rw.h-1);add(3,'B'+rw.h,L-t,L,t,W-t,z,z+rw.h-1);z+=rw.h})}
  let si=4;
  if(terr){
    const th=100;
    cap.push('Fond : tasseaux puis lattes espacées pour le drainage');
    d.bays.forEach(([a,b],i)=>{if(b-a>50){const k='E'+Math.round(b-a);add(si,k,a,b,t,t+t,zb,zb+th);add(si,k,a,b,W-2*t,W-t,zb,zb+th)}
      if(r.lat&&r.lat.per[i]){const g=r.lat.gaps[i],w=r.lat.w;for(let n=0;n<r.lat.per[i];n++){const x=a+g+n*(w+g);add(si,'F',x,x+w,t,W-t,zb+th,zb+th+t)}}});
    si++;cap.push(`${d.nFeet} pieds en dés de palette`);
    [0,L-100,...d.xs.map(x=>x-50)].forEach(x=>[[0,145],[W-145,W]].forEach(([y0,y1])=>add(si,'G',x,x+100,y0,y1,0,78)));si++;
  }
  cap.push('Rempli et planté');S[si]=S[si]||[];
  return {S,cap,L,W,H:H+zb,soil:{x0:t,x1:L-t,y0:t,y1:W-t,z:zb+H-30}};
}
function draw3D(){
  const svg=$('#svg3d');if(!svg)return;const Wp=svg.clientWidth,Hp=svg.clientHeight,M=model3D();if(!Wp||!Hp||!M)return;
  const sig=[st.L,st.W,st.H,st.pose].join();if(sig!==V3.sig&&!V3.play){V3.stage=-1;V3.sig=sig}
  const n=M.S.length;if(V3.stage<0||V3.stage>=n)V3.stage=n-1;
  const sl=$('#s3d');sl.max=n-1;sl.value=V3.stage;$('#c3d').textContent=`Étape ${V3.stage+1} sur ${n} : ${M.cap[V3.stage]}`;
  const ca=Math.cos(V3.yaw),sa=Math.sin(V3.yaw),se=Math.sin(V3.el),ce=Math.cos(V3.el),cx=M.L/2,cy=M.W/2;
  const P=(x,y,z)=>{const X=x-cx,Y=y-cy,u=X*ca+Y*sa,v=-X*sa+Y*ca;return [u,-v*se-z*ce,v]};
  /* cadrage sur le bac entier (stable d'une étape à l'autre) */
  let bx=[1e9,-1e9],by=[1e9,-1e9];
  [0,M.L].forEach(x=>[0,M.W].forEach(y=>[0,M.H+(V3.stage===n-1?470:0)].forEach(z=>{const q=P(x,y,z);bx=[Math.min(bx[0],q[0]),Math.max(bx[1],q[0])];by=[Math.min(by[0],q[1]),Math.max(by[1],q[1])]})));
  const sc=Math.min((Wp-24)/(bx[1]-bx[0]),(Hp-24)/(by[1]-by[0])),ox=(Wp-(bx[1]-bx[0])*sc)/2-bx[0]*sc,oy=(Hp-(by[1]-by[0])*sc)/2-by[0]*sc;
  const S2=(x,y,z)=>{const q=P(x,y,z);return [ox+q[0]*sc,oy+q[1]*sc,q[2]]};
  const items=[];
  M.S.forEach((g,i)=>{if(i>V3.stage)return;g.forEach(p=>items.push({...p,cur:i===V3.stage&&V3.stage<n-1}))});
  const fin=V3.stage===n-1;
  /* rendu réaliste : teinte de bois propre à chaque planche, éclairage par face, veinage, clous, ombre au sol */
  const TONES=['#d8b98c','#cfac7c','#e2c79b','#c9a273','#d3b285','#dcc093'];
  const hsh=b=>{let h=7;b.forEach(v=>h=(h*31+Math.round(v))|0);return Math.abs(h)};
  const pts2=a=>a.map(q=>S2(...q).slice(0,2).map(v=>v.toFixed(1)).join(',')).join(' ');
  const lerp=(p,q,f)=>p.map((v,i)=>v+(q[i]-v)*f);
  const edge=fin?'rgba(78,52,30,.55)':'var(--ink)';
  const box=it=>{const [x0,x1,y0,y1,z0,z1]=it.b,h=hsh(it.b),f=it.cur?it.c:TONES[h%TONES.length],wood=!it.cur;
    const fc=[
      [[0,-1],[[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]]],[[0,1],[[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]]],
      [[-1,0],[[x0,y0,z0],[x0,y1,z0],[x0,y1,z1],[x0,y0,z1]]],[[1,0],[[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[x1,y0,z1]]]];
    let o='';
    const face=(pts,lum)=>{const fill=lum<1?`color-mix(in srgb,${f} ${Math.round(lum*100)}%,#2a1a0c)`:`color-mix(in srgb,${f} ${Math.round((2-lum)*100)}%,#fff8ec)`;
      o+=`<polygon points="${pts2(pts)}" fill="${fill}"/>`;
      if(!wood)return;
      /* veinage le long du plus grand côté de la face */
      const d01=Math.hypot(...pts[1].map((v,i)=>v-pts[0][i])),d12=Math.hypot(...pts[2].map((v,i)=>v-pts[1][i]));
      const [A,B,C,D]=d01>=d12?[pts[0],pts[3],pts[1],pts[2]]:[pts[0],pts[1],pts[3],pts[2]],span=Math.max(d01,d12),wide=Math.min(d01,d12);
      if(span*sc<14)return;
      const nl=Math.max(1,Math.min(4,Math.round(wide/40)));
      for(let k=1;k<=nl;k++){const fr=k/(nl+1)+((h>>k)%7-3)*.012,P1=S2(...lerp(A,B,fr)),P2=S2(...lerp(C,D,fr)),mx=(P1[0]+P2[0])/2,my=(P1[1]+P2[1])/2+((h>>(k+2))%5-2)*.6;
        o+=`<path d="M${P1[0].toFixed(1)} ${P1[1].toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${P2[0].toFixed(1)} ${P2[1].toFixed(1)}" stroke="rgba(110,70,35,.28)" stroke-width=".7" fill="none"/>`}
      /* clous près des bouts des planches de paroi */
      if(fin&&/^[AB]/.test(it.k)&&span>300&&wide>60){[.035,.965].forEach(t=>{const c=S2(...lerp(lerp(A,C,t),lerp(B,D,t),.5));o+=`<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${Math.max(.9,5*sc).toFixed(1)}" fill="#5b5048"/>`})}
    };
    fc.forEach(([[nx,ny],pts])=>{const nv=-nx*sa+ny*ca;if(nv>=-1e-6)return;const u=nx*ca+ny*sa;face(pts,.80-.12*u-(ny?0:.04))});
    face([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],1.1);
    return o};
  const depth=it=>{const [x0,x1,y0,y1,z0,z1]=it.b;return S2((x0+x1)/2,(y0+y1)/2,(z0+z1)/2)[2]};
  let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
  if(fin){const s=M.soil;
    /* bac rempli : les pièces entièrement sous la terre (fond, tasseaux) ne se voient plus */
    for(let k=items.length-1;k>=0;k--){const [x0,x1,y0,y1,z0,z1]=items[k].b,mx=(x0+x1)/2,my=(y0+y1)/2;
      if(z0>1&&z1<=s.z+1&&mx>s.x0&&mx<s.x1&&my>s.y0&&my<s.y1)items.splice(k,1)}
    items.push({soil:true,b:[s.x0,s.x1,s.y0,s.y1,s.z-2,s.z]});
    const nx=Math.max(2,Math.round((s.x1-s.x0)/300)),ny=Math.max(1,Math.round((s.y1-s.y0)/280));
    for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const back=ny>1?j===ny-1:i%2===0;
      items.push({plant:true,kind:back?'tom':(i+j)%2?'sal':'herb',h:back?300+rnd()*120:90+rnd()*40,b:[s.x0+(i+.5)*(s.x1-s.x0)/nx+(rnd()-.5)*60,0,s.y0+(j+.5)*(s.y1-s.y0)/ny+(rnd()-.5)*40,0,s.z,s.z]})}}
  /* une plante se dessine toujours après la terre (sinon la terre recouvre le pied des plants du fond) */
  const soilIt=items.find(i=>i.soil),soilV=soilIt?depth(soilIt):Infinity;
  const dp=it=>it.plant?Math.min(S2(it.b[0],it.b[2],it.b[4])[2],soilV)-1:depth(it);
  items.sort((a,b)=>dp(b)-dp(a));
  let o=`<defs><filter id="f3b" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${Math.max(3,60*sc).toFixed(1)}"/></filter><radialGradient id="g3t" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${st.pose==='terrasse'?'#cfc8bb':'#9fbf7a'}" stop-opacity=".55"/><stop offset="1" stop-color="${st.pose==='terrasse'?'#cfc8bb':'#9fbf7a'}" stop-opacity="0"/></radialGradient></defs>`;
  /* sol et ombre portée */
  {const m=Math.max(M.L,M.W)*.45,g=[[-m,-m*.8,0],[M.L+m,-m*.8,0],[M.L+m,M.W+m*.8,0],[-m,M.W+m*.8,0]].map(q=>S2(...q));
    const xs=g.map(q=>q[0]),ys=g.map(q=>q[1]);o+=`<ellipse cx="${((Math.min(...xs)+Math.max(...xs))/2).toFixed(1)}" cy="${((Math.min(...ys)+Math.max(...ys))/2).toFixed(1)}" rx="${((Math.max(...xs)-Math.min(...xs))/2).toFixed(1)}" ry="${((Math.max(...ys)-Math.min(...ys))/2).toFixed(1)}" fill="url(#g3t)"/>`;
    o+=`<polygon points="${pts2([[-40,-20,0],[M.L+90,-20,0],[M.L+90,M.W+70,0],[-40,M.W+70,0]])}" fill="rgba(40,28,15,.35)" filter="url(#f3b)"/>`}
  const leaf=(x,y,rx,ry,ang,col)=>`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" transform="rotate(${ang.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${col}" stroke="rgba(30,60,20,.45)" stroke-width=".6"/>`;
  items.forEach(it=>{
    if(it.soil){const [x0,x1,y0,y1,,z]=it.b;o+=`<polygon points="${pts2([[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]])}" fill="#4a3222"/>`;
      for(let k=0;k<70;k++){const q=S2(x0+rnd()*(x1-x0),y0+rnd()*(y1-y0),z);o+=`<ellipse cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" rx="${Math.max(.8,(6+rnd()*10)*sc).toFixed(1)}" ry="${Math.max(.5,(3+rnd()*5)*sc).toFixed(1)}" fill="${rnd()>.5?'#664632':'#35241a'}"/>`}
      return}
    if(it.plant){const [x,y]=S2(it.b[0],it.b[2],it.b[4]),h=it.h*sc,u=Math.max(3,60*sc);
      const G=['#5d8f3a','#6fa547','#4f7d31','#82b552'];
      if(it.kind==='tom'){o+=`<line x1="${x+u*.35}" y1="${y}" x2="${x+u*.35}" y2="${y-h*1.08}" stroke="#9a7449" stroke-width="${Math.max(1.2,10*sc)}" stroke-linecap="round"/>`;
        o+=`<path d="M${x} ${y} C${x-u*.3} ${y-h*.4} ${x+u*.4} ${y-h*.6} ${x} ${y-h}" stroke="#4f7d31" stroke-width="${Math.max(1.4,12*sc)}" fill="none" stroke-linecap="round"/>`;
        for(let k=0;k<9;k++){const t=.2+k*.09,dir=k%2?1:-1,ly=y-h*t,lx=x+dir*u*(.5+rnd()*.4);o+=leaf(lx,ly,u*(.75+rnd()*.3),u*(.32+rnd()*.1),dir*(20+rnd()*30),G[k%4])}
        for(let k=0;k<3;k++){const tx=x+(k-1)*u*.55+u*.1,ty=y-h*(.35+k*.12),r=Math.max(2,u*.32);o+=`<circle cx="${tx.toFixed(1)}" cy="${ty.toFixed(1)}" r="${r.toFixed(1)}" fill="#cf3b22"/><circle cx="${(tx-r*.35).toFixed(1)}" cy="${(ty-r*.35).toFixed(1)}" r="${(r*.3).toFixed(1)}" fill="rgba(255,255,255,.45)"/>`}
        return}
      if(it.kind==='sal'){for(let k=0;k<9;k++){const a=k/9*Math.PI*2;o+=leaf(x+Math.cos(a)*u*.55,y-u*.25+Math.sin(a)*u*.28,u*.62,u*.38,a*57.3,k%2?'#9ccc5e':'#86b84c')}
        o+=leaf(x,y-u*.42,u*.42,u*.3,0,'#b9dd7d');return}
      for(let k=0;k<7;k++){const a=-Math.PI/2+(k-3)*.32;o+=`<path d="M${x} ${y} L${(x+Math.cos(a)*u*1.1).toFixed(1)} ${(y+Math.sin(a)*h).toFixed(1)}" stroke="#4f7d31" stroke-width="${Math.max(.8,5*sc)}"/>`+leaf(x+Math.cos(a)*u*1.1,y+Math.sin(a)*h,u*.3,u*.18,a*57.3,G[k%4])}
      return}
    o+=`<g stroke="${edge}" stroke-width="${it.cur?1.4:fin?.6:.9}" stroke-linejoin="round"${!fin&&!it.cur?' opacity=".35"':''}>${box(it)}</g>`;
  });
  /* étiquettes des repères de l'étape en cours */
  const seen=new Set();items.filter(i=>i.cur).forEach(it=>{if(seen.has(it.id))return;seen.add(it.id);const [x0,x1,y0,y1,,z1]=it.b,[x,y]=S2((x0+x1)/2,(y0+y1)/2,z1);
    o+=`<g><circle cx="${x}" cy="${y-12}" r="11" fill="${it.c}" stroke="var(--ink)" stroke-width="1.5"/><text x="${x}" y="${y-7.5}" text-anchor="middle" font-size="13" font-weight="700" fill="#1b1b1b" style="font-family:Archivo,sans-serif;stroke:none">${it.id}</text></g>`});
  svg.innerHTML=o;
  svg.setAttribute('aria-label',`Vue 3D de la jardinière, ${$('#c3d').textContent}`);
}
function init3D(){
  const svg=$('#svg3d');if(!svg)return;
  let drag=null;
  svg.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,yaw:V3.yaw,el:V3.el};svg.setPointerCapture(e.pointerId)});
  svg.addEventListener('pointermove',e=>{if(!drag)return;V3.yaw=drag.yaw+(e.clientX-drag.x)*.01;V3.el=Math.min(1.25,Math.max(.12,drag.el+(e.clientY-drag.y)*.006));draw3D()});
  ['pointerup','pointercancel'].forEach(t=>svg.addEventListener(t,()=>drag=null));
  svg.addEventListener('keydown',e=>{const k={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,-.08],ArrowDown:[0,.08]}[e.key];if(!k)return;e.preventDefault();V3.yaw+=k[0];V3.el=Math.min(1.25,Math.max(.12,V3.el+k[1]));draw3D()});
  const stop=()=>{clearInterval(V3.play);V3.play=null;$('#p3d').textContent='▶\uFE0E Voir le montage'};
  $('#s3d').addEventListener('input',e=>{stop();V3.stage=+e.target.value;draw3D()});
  $('#b3dPrev').addEventListener('click',()=>{stop();V3.stage=Math.max(0,V3.stage-1);draw3D()});
  $('#b3dNext').addEventListener('click',()=>{stop();V3.stage=Math.min(+$('#s3d').max,V3.stage+1);draw3D()});
  $('#p3d').addEventListener('click',()=>{if(V3.play)return stop();jepStat('montage3d');V3.stage=0;draw3D();$('#p3d').textContent='❚❚\uFE0E Pause';
    V3.play=setInterval(()=>{if(V3.stage>=+$('#s3d').max)return stop();V3.stage++;draw3D()},1400)});
}

/* ---------- mode atelier ----------
   Plein écran, gros caractères : une planche par écran (coupes à cocher), puis une étape de montage par écran.
   L'avancement est gardé dans le navigateur pour ce projet (mêmes dimensions et même stock). */
const AK='jep-atelier';
const AT={i:0,lock:null};
const atSig=()=>{const x=JSON.stringify([st.L,st.W,st.H,st.pose,st.trim,st.kerf,st.loss,st.ww,st.gap,st.stock.map(g=>[g.l,g.w,g.t,g.q])]);let h=0;for(let i=0;i<x.length;i++)h=(h*31+x.charCodeAt(i))|0;return 'p'+(h>>>0).toString(36)};
const atGet=()=>{try{return (JSON.parse(localStorage.getItem(AK))||{})[atSig()]||{done:[],i:0}}catch(e){return {done:[],i:0}}};
const atSet=v=>{try{const all=JSON.parse(localStorage.getItem(AK))||{};all[atSig()]=v;const ks=Object.keys(all);if(ks.length>20)delete all[ks[0]];localStorage.setItem(AK,JSON.stringify(all))}catch(e){}};
function atCards(){
  const {r}=CTX,cards=[];
  r.used.forEach((b,i)=>{const g=st.stock[b.gi];cards.push({kind:'cut',title:`Planche ${i+1} sur ${r.used.length}`,sub:`${g.n} · ${fmt(b.raw)} × ${b.w} × ${b.t} mm`,b})});
  [...document.querySelectorAll('#steps li')].forEach((li,i,a)=>cards.push({kind:'step',title:`Montage, étape ${i+1} sur ${a.length}`,text:li.textContent}));
  return cards;
}
function atRender(){
  const box=$('#atelier');if(box.hidden||!CTX)return;
  const cards=atCards(),sv=atGet();AT.i=Math.min(Math.max(0,AT.i),cards.length-1);sv.i=AT.i;atSet(sv);
  const c=cards[AT.i],done=new Set(sv.done);
  const nCuts=CTX.r.used.reduce((n,b)=>n+b.cuts.length,0),nDone=CTX.r.used.reduce((n,b)=>n+b.cuts.filter(x=>done.has(x.lab)).length,0);
  $('#atProg').textContent=`${nDone} / ${nCuts} pièces coupées`;
  $('#atBar').style.width=(nCuts?nDone/nCuts*100:0)+'%';
  let h=`<p class="at-k">${esc(c.title)}</p>`;
  if(c.kind==='cut'){
    const b=c.b;let off=st.trim;
    h+=`<p class="at-sub">${esc(c.sub)}</p><div class="bar at-board">${b.cuts.map(x=>`<span style="width:${x.len/b.l*100}%;background:${x.col}">${x.lab}</span>`).join('')}</div>`;
    h+=`<ol class="at-cuts">${b.cuts.map((x,j)=>{const from=off;off+=x.len+st.kerf;return `<li><label><input type="checkbox" data-lab="${x.lab}"${done.has(x.lab)?' checked':''}><span><b>${x.lab}</b> ${fmt(x.len)}${x.ripTo?` <em>↓ refendre à ${fmt(x.ripTo)}</em>`:''}<small>${esc(x.name)}${j===0&&st.trim?` · recoupe d'abord ${num(st.trim)} cm au bout`:''} · trait à ${fmt(from+x.len)} du bout</small></span></label></li>`}).join('')}</ol>`;
    h+=`<p class="at-sub">Coche chaque pièce une fois coupée et numérotée au crayon.</p>`;
  }else h+=`<p class="at-step">${esc(c.text)}</p>`;
  $('#atBody').innerHTML=h;
  $('#atPrev').disabled=AT.i===0;$('#atNext').textContent=AT.i===cards.length-1?'Terminé ✓':'Suivant ›';
  $('#atPos').textContent=`${AT.i+1} / ${cards.length}`;
}
async function atOpen(){
  const box=$('#atelier');box.hidden=false;document.body.style.overflow='hidden';AT.i=atGet().i||0;atRender();$('#atClose').focus();jepStat('atelier');
  try{if('wakeLock' in navigator)AT.lock=await navigator.wakeLock.request('screen')}catch(e){}
}
function atClose(){$('#atelier').hidden=true;document.body.style.overflow='';try{AT.lock&&AT.lock.release()}catch(e){}AT.lock=null;$('#atBtn').focus()}
function initAtelier(){
  $('#atBtn').addEventListener('click',atOpen);$('#atClose').addEventListener('click',atClose);
  $('#atPrev').addEventListener('click',()=>{AT.i--;atRender()});
  $('#atNext').addEventListener('click',()=>{if(AT.i>=atCards().length-1)return atClose();AT.i++;atRender()});
  $('#atBody').addEventListener('change',e=>{const lab=e.target.dataset.lab;if(!lab)return;const sv=atGet(),set=new Set(sv.done);e.target.checked?set.add(lab):set.delete(lab);sv.done=[...set];atSet(sv);atRender()});
  $('#atReset').addEventListener('click',()=>{if(confirm('Tout décocher et revenir à la première planche ?')){atSet({done:[],i:0});AT.i=0;atRender()}});
  document.addEventListener('keydown',e=>{if($('#atelier').hidden)return;if(e.key==='Escape')atClose();if(e.target.tagName==='INPUT')return;if(e.key==='ArrowRight')$('#atNext').click();if(e.key==='ArrowLeft'&&AT.i>0)$('#atPrev').click()});
  let sx=null;$('#atBody').addEventListener('pointerdown',e=>sx=e.clientX);$('#atBody').addEventListener('pointerup',e=>{if(sx===null)return;const dx=e.clientX-sx;sx=null;if(Math.abs(dx)>70){if(dx<0)$('#atNext').click();else if(AT.i>0)$('#atPrev').click()}});
  document.addEventListener('visibilitychange',async()=>{if(!$('#atelier').hidden&&document.visibilityState==='visible'&&'wakeLock' in navigator){try{AT.lock=await navigator.wakeLock.request('screen')}catch(e){}}});
}
const ro=new ResizeObserver(drawAll);
['#frontSvg','#topSvg','#svg3d'].forEach(s=>ro.observe($(s)));init3D();initAtelier();
stockUI();wwUI();syncDims();projUI();render();
}
