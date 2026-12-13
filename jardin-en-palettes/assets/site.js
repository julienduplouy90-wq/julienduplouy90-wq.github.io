/* Le Jardin en Palettes : scripts communs (lettre, mesure d'audience sans cookie, mode hors ligne) */
'use strict';
(function(){
  const R=document.documentElement.dataset.root||'';
  const live=/^https?:$/.test(location.protocol)&&!/^(localhost|127\.)/.test(location.hostname)&&!/github\.io$/.test(location.hostname);
  /* Mesure d'audience : un simple compteur par page et par jour, sans cookie ni adresse IP (voir api/stat.php). */
  window.jepStat=function(ev){
    if(!live)return;
    const path=location.pathname.slice(new URL(R||'./',location.href).pathname.length-1)||'/';
    const body=new URLSearchParams({e:ev||'vue',p:path});
    try{navigator.sendBeacon(R+'api/stat.php',body)}catch(e){}
  };
  document.addEventListener('DOMContentLoaded',()=>{
    /* Sur téléphone, seules les premières sections restent ouvertes : la page tient en quelques écrans. */
    const secs=document.querySelectorAll('details.sec');
    if(matchMedia('(max-width:700px)').matches)secs.forEach(d=>{if(!d.hasAttribute('data-open'))d.open=false});
    const openHash=()=>{try{const t=location.hash&&document.querySelector(location.hash);const d=t&&(t.matches('details.sec')?t:t.querySelector('details.sec')||t.closest('details.sec'));if(d){d.open=true;t.scrollIntoView()}}catch(e){}};
    window.addEventListener('hashchange',openHash);openHash();
    window.addEventListener('beforeprint',()=>secs.forEach(d=>d.open=true));
    jepStat('vue');
    /* Arrivées depuis YouTube : lien de description en ?ref=yt, ou référent youtube.com / youtu.be. Une fois par session. */
    try{
      const yt=new URLSearchParams(location.search).get('ref')==='yt'||/(^|\.)(youtube\.com|youtu\.be)$/.test(document.referrer&&new URL(document.referrer).hostname);
      if(yt&&!sessionStorage.getItem('jep-yt')){sessionStorage.setItem('jep-yt','1');jepStat('youtube')}
    }catch(e){}
    const f=document.getElementById('newsForm');
    if(f)f.addEventListener('submit',async e=>{
      e.preventDefault();
      const msg=document.getElementById('newsMsg'),mail=f.email.value.trim();
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail)){msg.textContent="Cette adresse e-mail ne semble pas valide.";f.email.focus();return}
      const btn=f.querySelector('button');btn.disabled=true;msg.textContent='Envoi…';
      try{
        const r=await fetch(f.action,{method:'POST',body:new FormData(f),headers:{Accept:'application/json'}});
        const j=await r.json();msg.textContent=j.message||'Merci !';
        if(j.ok){f.reset();jepStat('inscription')}
      }catch(err){msg.textContent="L'inscription n'a pas pu être envoyée. Réessaie dans un moment."}
      btn.disabled=false;
    });
  });
  /* Mode hors ligne : les pages déjà visitées restent disponibles au fond du jardin. */
  if('serviceWorker' in navigator&&location.protocol==='https:')
    window.addEventListener('load',()=>navigator.serviceWorker.register(R+'sw.js').catch(()=>{}));
})();
