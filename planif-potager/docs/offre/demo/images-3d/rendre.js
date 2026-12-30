const S=require('./scene'),fs=require('fs');const [,,q,de,a,vue]=process.argv;
const C=vue=='ce1'?{az:0.25,el:.42,dist:3.6,x:7.5,z:5.2}:{az:0,el:.43,dist:11,x:7.5,z:5.9};
(async()=>{const s=await S(vue=='ce1'?800:1280,vue=='ce1'?560:720,1,q);const T=[];for(let i=+de;i<=+a;i++)T.push(i);
for(const i of T){const t=((8.5+i/3)%12);if(i==T[0])for(const m of[t,(t+1)%12,(t+2)%12])await s.prendre(m,C,.03);fs.writeFileSync(`f/${vue}-${String(i).padStart(2,'0')}.jpg`,await s.prendre(t,C,.05))}
const pos=await s.p.evaluate(()=>[[3,5.2],[7.5,5.2],[12,5.2],[3,8],[7.5,8],[12,8]].map(([x,z])=>API.ou(x,.4,z+.55).slice(0,2)));if(vue=='tout')fs.writeFileSync('pos.json',JSON.stringify(pos));await s.b.close()})().catch(e=>{console.log(e);process.exit(1)})
