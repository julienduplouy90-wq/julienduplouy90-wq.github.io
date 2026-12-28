// s : place dans la boucle (0 à 1). Rend [moment de l'année en mois, caméra]
const P=2*Math.PI,A=.3;
module.exports=(s,tel)=>{const t=3.35+12*(s-(A/P)*(Math.sin(P*(s-.25))+1)),az=.1+.42*Math.cos(P*s),v=Math.cos(P*(s-.3));
const dist=(tel?11.4:9.7)-(tel?2.2:2.5)*v,el=(tel?.33:.25)-.05*v,off=tel?.0:.19*dist,sx=tel?9.1:10,sz=tel?6.7:7;
return[t,{az,el,dist,x:sx-off*Math.cos(az),z:sz+off*Math.sin(az)}]};
