// Ilustraciones por tema. Se dibujan con código: cada publicación recibe una variante propia y estable.
// La paleta viene del lapislázuli, la piedra nacional de Chile: azul profundo, vetas blancas y puntos dorados de pirita.
const L='#1b2fcb',H='#0b1354',M='#5b72f2',P='#dfe5ff',B='#ffffff',O='#f7b52c';
const r=x=>Math.round(x*10)/10;
export function azar(t){
  let s=[...t].reduce((a,c)=>Math.imul(a^c.charCodeAt(0),16777619)>>>0,2166136261);
  return()=>((s=Math.imul(s^s>>>15,2246822507)>>>0,s=Math.imul(s^s>>>13,3266489909)>>>0,s^=s>>>16,s>>>0)/4294967296);
}
const rect=(x,y,w,h,f,rx=0,x2='')=>`<rect x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" rx="${rx}" fill="${f}"${x2}/>`;
const circ=(x,y,R,f,x2='')=>`<circle cx="${r(x)}" cy="${r(y)}" r="${r(R)}" fill="${f}"${x2}/>`;
const DIB={
  // Un hemiciclo: cada punto es un escaño.
  ley(z){let s='';const a0=.25+z()*.3;for(let i=0;i<7;i++){const R=124+i*38,n=11+i*5;for(let k=0;k<n;k++){const t=k/(n-1),a=Math.PI*(1-t),x=400+R*Math.cos(a)*1.02,y=440-R*Math.sin(a),o=t>a0&&t<a0+.24;s+=circ(x,y,12.5,o?O:i%2?P:B)}}return[L,s+rect(352,400,96,40,H,4)+circ(400,374,17,O)]},
  // Muchas piezas iguales y una que no lo es.
  seguridad(z){let s='';const mx=3+Math.floor(z()*3),my=1+Math.floor(z()*2);for(let i=0;i<8;i++)for(let j=0;j<5;j++){const x=34+i*94,y=26+j*92;if(i===mx&&j===my)continue;s+=rect(x,y,76,76,z()<.16?M:L,10)}const x=34+mx*94-22,y=26+my*92-22;return[H,s+rect(x,y,120,120,O,14)+circ(x+60,y+50,17,H)+`<path d="M${x+51} ${y+58}h18l8 34h-34z" fill="${H}"/>`]},
  pago(z){const g=-9-z()*5;return[P,`<g transform="rotate(${r(g)} 400 250)">`+rect(236,96,420,262,M,24)+rect(170,140,420,262,L,24)+rect(170,186,420,46,H)+rect(204,270,66,50,O,8)+rect(204,346,150,14,P,7)+rect(372,346,84,14,P,7)+`</g><path d="M560 262l0 176 46-42 32 70 38-17-32-69 62-4z" fill="${B}" stroke="${H}" stroke-width="10" stroke-linejoin="round"/>`]},
  // Las capas de una red.
  modelos(z){let s='';const pl=(cy,f)=>`<path d="M400 ${cy-92}L676 ${cy}L400 ${cy+92}L124 ${cy}z" fill="${f}"/>`,pt=(cy,f)=>{let q='';for(let i=0;i<4;i++)for(let j=0;j<4;j++){const u=(i-1.5)/2.1,v=(j-1.5)/2.1;q+=`<ellipse cx="${r(400+(u-v)*138)}" cy="${r(cy+(u+v)*46)}" rx="11" ry="6" fill="${z()<.3?O:f}"/>`}return q};
    return[O,pl(388,H)+pt(388,M)+pl(302,L)+pt(302,P)+pl(216,M)+pt(216,B)+pl(130,B)+pt(130,L)]},
  documento(z){const h=1+Math.floor(z()*4);let l='';for(let i=0;i<7;i++)l+=i===h?rect(300,176+i*36,232,24,O,4):rect(300,182+i*36,i%3===2?140:232,12,P,6);return[L,`<g transform="rotate(7 400 260)">${rect(262,62,300,420,M,14)}</g><g transform="rotate(-4 400 260)">${rect(256,70,300,420,P,14)}</g>`+rect(258,84,316,440,B,14)+rect(300,126,120,22,H,5)+l]},
  verificar(z){let s='';const h=2+Math.floor(z()*2);for(let i=0;i<8;i++)s+=rect(70,52+i*54,(i%3===1?430:i%3===2?540:620),20,M,10,' opacity=".75"');const y=62+h*54+27;return[P,s+circ(430,y+38,140,H)+circ(430,y+38,112,B)+rect(352,y-6,156,20,O,10)+rect(352,y+36,118,20,L,10)+rect(352,y+78,140,20,P,10)+`<path d="M532 ${y+140}l104 104" stroke="${H}" stroke-width="44" stroke-linecap="round"/>`]},
  // Una ruta con varias salidas y una barrera.
  agente(z){const y=[86,196,306,416],c=Math.floor(z()*4);let s='';y.forEach((v,i)=>{s+=`<path d="M210 250H${330+i*0}Q360 250 360 ${v<250?220:280}V${v<250?v+30:v-30}Q360 ${v} 390 ${v}H600" fill="none" stroke="${i===c?O:M}" stroke-width="12"/>`+(i===c?rect(478,v-44,18,88,O,6):'')+rect(600,v-40,140,80,i===c?H:L,12,i===c?` stroke="${O}" stroke-width="8"`:'')+rect(626,v-7,i%2?60:88,14,i===c?O:P,7)});return[H,s+circ(160,250,74,B)+circ(138,242,10,H)+circ(182,242,10,H)+`<path d="M136 274q24 18 48 0" stroke="${H}" stroke-width="8" fill="none" stroke-linecap="round"/>`]},
  aprender(z){let s='';const n=5;for(let i=0;i<n;i++){const h=78+i*70;s+=rect(90+i*126,500-h,126,h,[P,'#aebcff',M,L,H][i])}return['#eef1ff',s+circ(657,84,42+z()*8,O)]},
  chip(z){let s='';for(let i=0;i<6;i++){const p=160+i*36,a=60+z()*150,b=60+z()*150;s+=`<path d="M${290-a} ${p}H290M510 ${p}H${510+b}M${310+i*36} 140V${r(20+z()*60)}M${310+i*36} 360V${r(430+z()*50)}" stroke="${M}" stroke-width="8" fill="none"/>`+circ(290-a,p,11,z()<.4?O:P)+circ(510+b,p,11,z()<.4?O:P)}
    let g='';for(let i=0;i<4;i++)for(let j=0;j<4;j++)g+=rect(324+i*39,174+j*39,33,33,z()<.25?O:z()<.4?M:P,5);return[L,s+rect(282,132,236,236,H,18)+rect(306,156,188,188,L,10)+g]},
  datos(z){let s='';const x=400+(z()-.5)*60;for(let i=0;i<9;i++){const R=34+i*38;s+=`<path d="M${x-R} ${300+i*9}V270A${R} ${r(R*1.02)} 0 0 1 ${x+R} 270V${r(300+i*9+z()*90)}" fill="none" stroke="${i===3?O:i%2?L:M}" stroke-width="16" stroke-linecap="round"/>`}return[P,s]},
  voz(z){let s='';for(let i=0;i<17;i++){const h=50+Math.abs(Math.sin(i*.62+z()*.7))*300;s+=rect(66+i*40,250-h/2,22,h,i===8?O:i%3?P:M,11)}return[L,s]},
  bucle(z){let s='';const a0=z()*60;for(const[R,c,g]of[[190,L,50],[128,M,70],[66,O,95]]){const a=(a0+R)*Math.PI/180,b=a+(360-g)*Math.PI/180,x=400+R*Math.cos(b),y=250+R*Math.sin(b),t=b+Math.PI/2;s+=`<path d="M${r(400+R*Math.cos(a))} ${r(250+R*Math.sin(a))}A${R} ${R} 0 1 1 ${r(x)} ${r(y)}" fill="none" stroke="${c}" stroke-width="22" stroke-linecap="round"/><path d="M${r(x+34*Math.cos(t))} ${r(y+34*Math.sin(t))}L${r(x+27*Math.cos(b))} ${r(y+27*Math.sin(b))}L${r(x-27*Math.cos(b))} ${r(y-27*Math.sin(b))}z" fill="${c}" stroke="${c}" stroke-width="8" stroke-linejoin="round"/>`}return[P,s+circ(400,250,20,H)]},
  // Una ventana que solo alcanza a ver una parte del texto.
  ventana(z){let s='';for(let j=0;j<7;j++){let x=36;while(x<770){const w=Math.min(34+z()*92,770-x),d=x+w>250&&x<550&&j>1&&j<5;s+=rect(x,34+j*64,w,34,d?(z()<.24?O:B):L,8);x+=w+14}}return[H,s+`<rect x="226" y="140" width="348" height="222" rx="16" fill="none" stroke="${B}" stroke-width="14"/>`]},
  // El modelo al centro y las piezas que lo sostienen.
  arnes(z){let s='';const k=Math.floor(z()*6);for(let i=0;i<6;i++){const a=(i*60-30)*Math.PI/180,x=400+262*Math.cos(a),y=250+168*Math.sin(a);s+=`<path d="M400 250L${r(x)} ${r(y)}" stroke="${H}" stroke-width="16"/>`+rect(x-58,y-38,116,76,i===k?L:B,12)+rect(x-32,y-7,64,14,i===k?O:M,7)}return[O,s+`<ellipse cx="400" cy="250" rx="150" ry="104" fill="none" stroke="${H}" stroke-width="16"/>`+circ(400,250,70,L)+circ(400,250,30,B)]},
  peticion(z){return[L,rect(300,56,420,118,M,26)+rect(336,92,300,16,P,8)+rect(336,124,190+z()*100,16,P,8)+rect(80,204,440,96,P,26)+rect(116,232,240+z()*120,16,L,8)+rect(116,262,160,16,M,8)+rect(80,346,640,104,B,26)+rect(118,390,210+z()*70,18,H,9)+rect(420,376,9,46,O,3)+circ(662,398,32,O)+`<path d="M662 414V384M649 396l13-13 13 13" stroke="${H}" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`]},
};
export const TEMAS=Object.keys(DIB);
export function ilustra(tema,semilla,clase=''){
  const [f,d]=(DIB[tema]||DIB.modelos)(azar(semilla||tema));
  return`<svg class="ilu ${clase}" viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style="background:${f}"><rect width="800" height="500" fill="${f}"/>${d}</svg>`;
}
