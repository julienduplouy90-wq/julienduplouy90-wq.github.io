// Page prête à filmer : renvoie { p, prendre(t, c, dt) }
const {chromium}=require('playwright');
module.exports=async(w,h,net,q="A")=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8821/app/?demo3d&cadre&s='+q);await p.waitForFunction(()=>window.API,null,{timeout:90000});
await p.evaluate(net=>{const s=(signe,temp,vent)=>({signe,temp,vent});window.M=[s('snow',0,3),s('snow',1,3),s('partlycloudy',9,3),s('partlycloudy',14,3),s('partlycloudy',18,3),s('partlycloudy',22,2),s('partlycloudy',26,2),s('partlycloudy',26,2),s('partlycloudy',20,3),s('partlycloudy',14,3),s('partlycloudy',8,3),s('snow',1,3)];API.nettete(net);API.ciels(M);window.vues=0},net);
return{b,p,prendre:(t,c,dt)=>p.evaluate(([t,c,dt])=>{t=((t%12)+12)%12;const u=t-.5,a=Math.floor(u),k=Math.min(1,Math.max(0,(u-a-.25)/.5));API.meteo(M[(a+12)%12],M[(a+1)%12],k*k*(3-2*k));return API.image(dt,c,Math.min(11.99,t)).toDataURL('image/jpeg',.93)},[t,c,dt]).then(d=>Buffer.from(d.split(',')[1],'base64'))}};
