import{createHash}from'node:crypto';
// Genera el sitio a partir de contenido/*.md. Uso: node construir.mjs [carpeta de salida]
import {reparte,guarda} from './iconos.mjs';
import {readFileSync,writeFileSync,mkdirSync,readdirSync,copyFileSync,existsSync,rmSync,cpSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {imagen,V,TEMAS} from './ilustra.mjs';
const SAL=process.argv[2]||'.',URL_='https://www.tengasepresente.com';
const SEC={noticias:'Noticias',instructivos:'Instructivos',cursos:'Cursos',recomendaciones:'Recomendaciones'};
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const linea=s=>esc(s).replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g,'<a href="$2">$1</a>').replace(/\*([^*]+)\*/g,'<em>$1</em>');

function leer(f){
  const [,cab,cuerpo]=readFileSync(join('contenido',f),'utf8').replace(/\r/g,'').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)||(()=>{throw Error(f+': falta la cabecera entre ---')})();
  const p={fuentes:[]};
  for(const l of cab.split('\n')){
    if(l.startsWith('- ')){const [n,u]=l.slice(2).split(' | ');p.fuentes.push([n.trim(),(u||'').trim()])}
    else{const i=l.indexOf(':');if(i>0&&l.slice(0,i)!=='fuentes')p[l.slice(0,i).trim()]=l.slice(i+1).trim()}
  }
  for(const k of['titulo','bajada','seccion','fecha','presente'])if(!p[k])throw Error(`${f}: falta "${k}"`);
  if(!SEC[p.seccion])throw Error(`${f}: sección desconocida "${p.seccion}"`);
  if(p.seccion==='noticias'&&!p.fuentes.length)throw Error(`${f}: una noticia necesita al menos una fuente`);
  for(const [n,u]of p.fuentes)if(!/^https:\/\//.test(u))throw Error(`${f}: la fuente "${n}" no tiene enlace https`);
  p.tema=p.tema||{noticias:'modelos',instructivos:'documento',cursos:'aprender',recomendaciones:'chip'}[p.seccion];
  if(!TEMAS.includes(p.tema))throw Error(`${f}: tema desconocido "${p.tema}". Usa uno de: ${TEMAS.join(', ')}`);
  p.slug=f.replace(/^\d{4}-\d\d-\d\d-/,'').replace(/\.md$/,'');p.ruta=`${p.seccion}/${p.slug}/`;p.orden=+(p.orden||9);p.v=(p.orden-1+Math.floor(Date.parse(p.fecha)/864e5))%3;p.cuerpo=cuerpo.trim();
  return p;
}
function md(t){
  const sal=[];let l=null;
  const cierra=()=>{if(l){sal.push(`<${l.t}>${l.i.map(x=>`<li>${linea(x)}</li>`).join('')}</${l.t}>`);l=null}};
  const b=t.split(/```\n?/);
  b.forEach((tr,i)=>{
    if(i%2){cierra();sal.push(`<div class="copia"><pre>${esc(tr.trim())}</pre><button type="button">Copiar texto</button></div>`);return}
    for(const x of tr.split('\n')){
      let m;
      if(!x.trim()){cierra();continue}
      if(m=x.match(/^## (.+)/)){cierra();sal.push(`<h2>${linea(m[1])}</h2>`)}
      else if(m=x.match(/^(-|\d+\.) (.+)/)){const t=m[1]==='-'?'ul':'ol';if(l?.t!==t){cierra();l={t,i:[]}}l.i.push(m[2])}
      else{cierra();sal.push(`<p>${linea(x)}</p>`)}
    }
    cierra();
  });
  return sal.join('\n');
}
const larga=f=>{const s=new Date(f+'T12:00:00Z').toLocaleDateString('es-CL',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});return s[0].toUpperCase()+s.slice(1)};
const corta=f=>new Date(f+'T12:00:00Z').toLocaleDateString('es-CL',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});

const posts=readdirSync('contenido').filter(f=>/^\d{4}-\d\d-\d\d-.+\.md$/.test(f)).map(leer).sort((a,b)=>b.fecha.localeCompare(a.fecha)||a.orden-b.orden);
if(!posts.length)throw Error('No hay publicaciones en contenido/');
const rutas=new Set();for(const p of posts){if(rutas.has(p.ruta))throw Error('Ruta repetida: '+p.ruta);rutas.add(p.ruta)}
const fechas=[...new Set(posts.map(p=>p.fecha))],hoy=fechas[0];
// Novedades IA: lo que publican en X personas y equipos del área, resumido en español. Un archivo por día.
const DN='contenido/novedades';
const nov=(existsSync(DN)?readdirSync(DN):[]).filter(f=>/^\d{4}-\d\d-\d\d\.md$/.test(f)).sort().reverse().map(f=>({fecha:f.slice(0,10),items:readFileSync(join(DN,f),'utf8').replace(/\r/g,'').split(/^## /m).slice(1).map(b=>{
  const [c,...r]=b.split('\n'),[quien,cuenta,url]=c.split(' | ').map(x=>x.trim()),t=r.join('\n').trim().split(/\n\s*\n/),tema=t[0]?.match(/^tema: (.+)$/m)?.[1],[fn,fu]=(t[0]?.match(/^fuente: (.+)$/m)?.[1]||'').split(' | ');
  if(!quien||!/^@\w+$/.test(cuenta||'')||!/^https:\/\/x\.com\/\w+\/status\/\d+$/.test(url||''))throw Error(`${f}: revisa la línea "## ${c}"`);
  if(!tema||t.length<2)throw Error(`${f}: a "${quien}" le falta el tema o el texto`);
  if(fn&&!/^https:\/\//.test(fu||''))throw Error(`${f}: la fuente de "${quien}" no tiene enlace https`);
  return{quien,cuenta,url,tema,fn,fu,texto:t.slice(1)}})})).filter(d=>d.items.length);
// La fecha de cada publicación viene codificada en su número de X.
const fx=u=>new Date(Number((BigInt(u.match(/(\d+)$/)[1])>>22n)+1288834974657n)).toLocaleDateString('es-CL',{day:'numeric',month:'long',timeZone:'America/Santiago'});
// GitHub: versiones nuevas, proyectos y sitios de código abierto. Videos: canales de YouTube elegidos.
const diario=(dir,fn)=>(existsSync(dir)?readdirSync(dir):[]).filter(f=>/^\d{4}-\d\d-\d\d\.md$/.test(f)).sort().reverse().map(f=>({fecha:f.slice(0,10),items:readFileSync(join(dir,f),'utf8').replace(/\r/g,'').split(/^## /m).slice(1).map(b=>{const [c,...r]=b.split('\n');return fn(c.split(' | ').map(x=>x.trim()),r.join('\n').trim().split(/\n\s*\n/),`${f}: "${c}"`)})})).filter(d=>d.items.length);
const TIPO={novedad:'Versiones nuevas',proyecto:'Proyectos para conocer',sitio:'Sitios de referencia'};
const git=diario('contenido/github',([nombre,tipo,url],t,donde)=>{const dato=t[0]?.match(/^dato: (.+)$/m)?.[1];if(!TIPO[tipo]||!/^https:\/\//.test(url||'')||!dato||t.length<2)throw Error(donde+' necesita tipo (novedad, proyecto o sitio), enlace, dato y texto');return{nombre,tipo,url,dato,texto:t.slice(1)}});
// Biblioteca: lista permanente de proyectos por tema, "- Nombre | enlace | dato | texto".
const FB='contenido/github/biblioteca.md',bib=[];let bibDia='';
if(existsSync(FB))for(const l of readFileSync(FB,'utf8').replace(/\r/g,'').split('\n')){
  if(l.startsWith('actualizada: '))bibDia=l.slice(13).trim();else if(l.startsWith('# '))bib.push({tema:l.slice(2).trim(),items:[]});
  else if(l.startsWith('- ')){const [nombre,url,dato,texto]=l.slice(2).split(' | ').map(x=>x.trim());if(!bib.length||!/^https:\/\//.test(url||'')||!dato||!texto)throw Error('biblioteca.md: revisa "'+l+'"');if(bib.some(t=>t.items.some(i=>i.url===url)))throw Error('biblioteca.md: repetido '+url);bib.at(-1).items.push({nombre,url,dato,texto})}}
const nb=bib.reduce((n,t)=>n+t.items.length,0);
const vids=diario('contenido/videos',([titulo,canal,id,fecha,dura],t,donde)=>{if(!/^[\w-]{11}$/.test(id||'')||!/^\d{4}-\d\d-\d\d$/.test(fecha||'')||!/^[\d:]+$/.test(dura||'')||!t[0])throw Error(donde+' necesita título, canal, identificador, fecha, duración y texto');return{titulo,canal,id,fecha,dura,texto:t}});
const canales=existsSync('contenido/videos/canales.md')?readFileSync('contenido/videos/canales.md','utf8').trim().split('\n').map(l=>l.split(' | ').map(x=>x.trim())):[];
const repo=g=>`<article class="nov repo" id="${ancla(g.nombre)}"><p class="tema">${ico(g.url)}${esc(g.dato)}</p><h3><a href="${esc(g.url)}">${esc(g.nombre)}</a></h3>${g.texto.map((x,i)=>`<p class="${i?'por':'dice'}">${linea(x)}</p>`).join('')}</article>`;
const video=v=>`<article class="video" id="v-${v.id}"><a class="ver" href="https://www.youtube.com/watch?v=${v.id}" data-v="${v.id}" aria-label="Ver: ${esc(v.titulo)}"><img src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt="" loading="lazy" width="480" height="270"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31"/><path d="M26 20l20 12-20 12z"/></svg><span>${v.dura}</span></a><h3 lang="${/^En inglés/.test(v.texto[0])?'en':'es'}">${esc(v.titulo)}</h3><p class="canal">${esc(v.canal)}, ${corta(v.fecha)}</p>${v.texto.map(x=>`<p class="por">${linea(x)}</p>`).join('')}</article>`;
const idx=n=>'x-'+n.url.match(/(\d+)$/)[1];
const novedad=n=>`<article class="nov" id="${idx(n)}"><p class="tema">${ico(n.url)}${esc(n.tema)}</p>${n.texto.map((x,i)=>i?`<p class="por">${linea(x)}</p>`:`<p class="dice">${linea(x)}</p>`).join('')}<p class="quien">${esc(n.quien)} <span class="sutil">${esc(n.cuenta)}, ${fx(n.url)}</span><br><a href="${esc(n.url)}">Ver la publicación en X</a>${n.fn?`<br>Contrastado con <a href="${esc(n.fu)}">${esc(n.fn)}</a>`:''}</p></article>`;
const de=(s,f)=>posts.filter(p=>p.seccion===s&&(!f||p.fecha===f));
// Los enlaces que salen del sitio se abren en una pestaña nueva; los internos, en la misma.
const fuera=t=>t.replace(/<a\b[^>]*?\shref="(https?:\/\/[^"]+)"[^>]*>/g,(m,u)=>/^https?:\/\/(www\.)?tengasepresente\.com([\/?#]|$)/.test(u)||/\starget=/.test(m)?m:m.slice(0,-1)+' target="_blank" rel="noopener">');
const escribe=(r,t)=>{const f=join(SAL,r);mkdirSync(dirname(f),{recursive:true});writeFileSync(f,r.endsWith('.html')?fuera(t):t)};


// Legislación: en qué etapa va cada ley y qué fechas vienen.
const FC='contenido/legislacion/cambios.md',cambios=(existsSync(FC)?readFileSync(FC,'utf8').replace(/\r/g,'').split('\n'):[]).filter(l=>l.startsWith('- ')).map(l=>{const [f,ley,pais,que,fn,fu]=l.slice(2).split(' | ').map(x=>x.trim());if(!/^\d{4}-\d\d-\d\d$/.test(f)||!que||!/^https:\/\//.test(fu||''))throw Error('cambios.md: revisa "'+l+'"');return{f,ley,pais,que,fn,fu}}).sort((a,b)=>b.f.localeCompare(a.f));
const FL='contenido/legislacion/leyes.md',leyes=[],hitos=[];let leyDia='';
if(existsSync(FL)){
  const [cab,fech='']=readFileSync(FL,'utf8').replace(/\r/g,'').split(/^# Fechas\n/m);
  leyDia=cab.match(/^revisada: (\d{4}-\d\d-\d\d)$/m)?.[1]||(()=>{throw Error('leyes.md: falta la línea "revisada: AAAA-MM-DD"')})();
  for(const b of cab.split(/^## /m).slice(1)){
    const [c,...r]=b.split('\n'),[nombre,pais,estado]=c.split(' | ').map(x=>x.trim()),t=r.join('\n').trim().split(/\n\s*\n/),et=t[0].match(/^etapas: (.+)$/m)?.[1].split(' / ').map(x=>x.trim()),n=+(t[0].match(/^etapa: (\d+)$/m)?.[1]||0),fu=[...t[0].matchAll(/^fuente: (.+) \| (https:\/\/\S+)$/gm)].map(m=>[m[1],m[2]]);
    if(!pais||!estado||!et||n<1||n>et.length||!fu.length||t.length<3)throw Error(`leyes.md: a "${nombre}" le falta país, estado, etapas, etapa, fuente o los dos párrafos`);
    leyes.push({nombre,pais,estado,et,n,fu,cambio:cambios.find(c=>c.ley===nombre)?.f||'',texto:t.slice(1)});
  }
  for(const l of fech.split('\n'))if(l.startsWith('- ')){const [f,pais,que]=l.slice(2).split(' | ').map(x=>x.trim());if(!/^\d{4}-\d\d(-\d\d)?$/.test(f)||!que)throw Error('leyes.md: revisa la fecha "'+l+'"');hitos.push({f,pais,que})}
}
const proximos=f=>hitos.filter(h=>(h.f.length>7?h.f:h.f+'-31')>=f).sort((a,b)=>a.f.localeCompare(b.f));
const cuando=f=>f.length>7?corta(f):(x=>x[0].toUpperCase()+x.slice(1))(new Date(f+'-15T12:00:00Z').toLocaleDateString('es-CL',{month:'long',year:'numeric',timeZone:'UTC'}));
const avance=l=>`<ol class="avance" aria-label="Etapas">${l.et.map((e,i)=>`<li class="${i+1<l.n?'hecho':i+1===l.n?'ahora':''}"${i+1===l.n?' aria-current="step"':''}><span>${esc(e)}</span></li>`).join('')}</ol>`;
const fechasClave=n=>`<ul class="hitos">${proximos(hoy).slice(0,n).map(h=>`<li><time datetime="${h.f}">${cuando(h.f)}</time><p>${esc(h.que)}</p><span>${esc(h.pais)}</span></li>`).join('')}</ul>`;

// Diccionario y "A quién seguir": listas permanentes por grupo.
const grupos=(f,min)=>{const g=[];if(!existsSync(f))return g;for(const l of readFileSync(f,'utf8').replace(/\r/g,'').split('\n')){if(l.startsWith('# '))g.push({t:l.slice(2).trim(),i:[],fu:[]});else if(l.startsWith('fuente: '))g.at(-1).fu.push(l.slice(8).split(' | '));else if(l.startsWith('- ')){const x=l.slice(2).split(' | ').map(y=>y.trim());if(x.length<(g.at(-1).t==='Visitas'?2:min))throw Error(f+': revisa "'+l+'"');g.at(-1).i.push(x)}else{const y=l.match(/^  (mas|ejemplo|ver): (.+)$/);if(y)g.at(-1).i.at(-1)[y[1]]=y[2]}}return g};
const glos=grupos('contenido/glosario.md',3),segT=grupos('contenido/seguir.md',4),seg=segT.filter(g=>g.t!=='Visitas'),visitas=segT.find(g=>g.t==='Visitas'),segDia=(existsSync('contenido/seguir.md')&&readFileSync('contenido/seguir.md','utf8').match(/^revisado: (\S+)/m)?.[1])||hoy;

// Ciberseguridad: artículos leídos y resumidos, del más nuevo al más antiguo.
const FCI='contenido/ciberseguridad.md',CIB=[];let cibDia='',cibTam=[];
if(existsSync(FCI))for(const l of readFileSync(FCI,'utf8').replace(/\r/g,'').split('\n')){
  const [,k,v]=l.match(/^(\w+): (.+)$/)||[],c=CIB.at(-1);
  if(l.startsWith('# '))CIB.push({t:l.slice(2).trim(),fu:[]});
  else if(k==='revisado')cibDia=v;else if(k==='tambien')cibTam=v.split(',').map(x=>x.trim());
  else if(k==='fuente'){const f=v.split(' | ');if(!/^https:\/\/\S+$/.test(f[1]||''))throw Error('ciberseguridad.md: revisa "'+l+'"');c.fu.push(f)}
  else if(k)c[k]=v.trim();else if(l.trim())throw Error('ciberseguridad.md: revisa "'+l+'"');
}
CIB.forEach((c,i)=>{if(!/^\d{4}-\d\d-\d\d$/.test(c.fecha||'')||!/^\d{4}-\d\d-\d\d$/.test(c.publicado||'')||!c.tipo||!c.resumen||!c.hacer||!c.fu.length||!TEMAS.includes(c.tema))throw Error('ciberseguridad.md: faltan datos en "'+c.t+'"')});
CIB.sort((a,b)=>b.fecha.localeCompare(a.fecha));
// Lecturas: libros, guías y estudios gratuitos, siempre con enlace al sitio original.
// Misceláneos: los otros blogs de Leugim y sus diez publicaciones más recientes, para el menú, el carrusel y la página propia de cada blog.
const FM='contenido/miscelaneos.md',MIS=[];let misDia='';
if(existsSync(FM))for(const l of readFileSync(FM,'utf8').replace(/\r/g,'').split('\n')){
  const x=l.replace(/^(# |- )/,'').split(' | ').map(y=>y.trim()),mal=()=>{throw Error('miscelaneos.md: revisa "'+l+'"')};
  if(l.startsWith('revisado: '))misDia=l.slice(10).trim();
  else if(l.startsWith('# ')){if(x.length!==4||!/^https:\/\//.test(x[1])||!TEMAS.includes(x[3]))mal();MIS.push({t:x[0],url:x[1],de:x[2],tema:x[3],ruta:`miscelaneos/${new URL(x[1]).hostname.split('.')[0]}/`,aviso:'',items:[]})}
  else if(l.startsWith('aviso: '))MIS.at(-1).aviso=l.slice(7).trim();
  else if(l.startsWith('obra: ')){const [f,alt,cred,u,lic,lu]=l.slice(6).split(' | ').map(y=>y.trim()),p=MIS.at(-1)?.items.at(-1),t=/^tema:([a-z]+)-([012])$/.exec(f);if(p&&t&&TEMAS.includes(t[1])){p.obra={tema:t[1],v:+t[2]};continue}if(!p||!/^https:\/\//.test(u||'')||!lic||!existsSync('img/blogs/'+f))mal();p.obra={f,alt,cred,u,lic,lu}}
  else if(l.startsWith('- ')){const b=MIS.at(-1),[fecha,t,url,texto,tema]=x;if(!b||!/^\d{4}-\d\d-\d\d$/.test(fecha)||!/^https:\/\//.test(url||'')||!texto||(tema&&!TEMAS.includes(tema)))mal();b.items.push({fecha,t,url,texto,tema:tema||b.tema})}
}
MIS.forEach(b=>{b.items=b.items.sort((x,y)=>y.fecha.localeCompare(x.fecha)).slice(0,10)});
const FR='contenido/lecturas.md',lect=[],masL=[];let lectDia='';
if(existsSync(FR))for(const l of readFileSync(FR,'utf8').replace(/\r/g,'').split('\n')){
  const x=l.slice(2).split(' | ').map(y=>y.trim());
  if(l.startsWith('revisado: '))lectDia=l.slice(10).trim();
  else if(l.startsWith('# '))lect.push({t:x[0],ilu:x[1],i:[]});
  else if(l.startsWith('- ')){if(x.length===3&&/^https?:\/\//.test(x[1])){masL.push(x);continue}
    if(![7,9,10].includes(x.length)||!/^https?:\/\/\S+$/.test(x[2])||(x[7]&&!/^https:\/\/drive\.google\.com\/file\/d\/[\w-]+\/view$/.test(x[7]))||(x[9]&&!/^https:\/\/\S+$/.test(x[9]))||!TEMAS.includes(lect.at(-1).ilu))throw Error('lecturas.md: revisa "'+l+'"');
    lect.at(-1).i.push({titulo:x[0],autor:x[1],url:x[2],tipo:x[3],idioma:x[4],nivel:x[5],texto:x[6],pdf:x[7],licencia:x[8],lurl:x[9]})}}
for(let i=lect.length;i--;)if(!lect[i].i.length)lect.splice(i,1);
const nl=lect.reduce((n,g)=>n+g.i.length,0),nPdf=lect.reduce((n,g)=>n+g.i.filter(l=>l.pdf).length,0);

// El estante: cada libro es una caja en 3D que gira, muestra su portada y se abre.
const PIEL=[['#8fc6fb','#16233f'],['#b9a6fb','#1f1840'],['#ffffff','#23263a'],['#f6b3e2','#3b1435'],['#86e0d3','#0c3431'],['#ffc994','#40230a']];
const tomos=lect.flatMap((g,k)=>g.i.map((l,i)=>({...l,k,tema:g.t,ilu:g.ilu,piel:PIEL[(k*2+i)%PIEL.length],g:44+(l.titulo.length*7+i*5)%22,h:88+(l.titulo.length*5+k*3)%13})));

// Menú: siete entradas; las secciones antiguas conservan su dirección.
const MENU=[['noticias/','Noticias',['noticias']],['novedades/','Novedades IA',['novedades','seguir']],['legislacion/','Legislación',['legislacion','chile']],['ciberseguridad/','Ciberseguridad',['ciberseguridad']],['aprender/','Aprender',['aprender','diccionario','lecturas','instructivos','cursos','empezar']],['herramientas/','Herramientas',['herramientas','recomendaciones','github']],['videos/','Videos',['videos']]];
const SUB={novedades:[['novedades/','Se comenta en X'],['seguir/','A quién seguir']],legislacion:[['legislacion/','Leyes'],['chile/','IA en Chile']],aprender:[['aprender/','Resumen'],['empezar/','Empezar desde cero'],['instructivos/','Instructivos'],['cursos/','Cursos'],['lecturas/','Lecturas'],['diccionario/','Diccionario']],herramientas:[['herramientas/','Resumen'],['recomendaciones/','Recomendadas'],['github/','GitHub']],miscelaneos:[['miscelaneos/','Todos'],...MIS.map(b=>[b.ruta,esc(b.t.split(',')[0])])]};
const LUPA='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg>';
// La mano del blog tengasepresente.blogspot.com, redibujada con los colores del sitio. También es el ícono de la pestaña.
const MARCA='<svg viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="mg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#56c2f7"/><stop offset=".55" stop-color="#5b7ef0"/><stop offset="1" stop-color="#a06bea"/></linearGradient></defs><rect width="32" height="32" rx="9" fill="url(#mg)"/><path d="M8.6 6.6V19c0 4.6 2.5 6.7 6.2 6.7h2.6c3.7 0 6.2-2.1 6.2-6.7v-3.8M13.8 11v1.9M18.7 12.7v4.9M9.6 21.8l4.5-4.5" fill="none" stroke="#fff" stroke-width="3.1" stroke-linecap="round" stroke-linejoin="round"/></svg>';

// Publicidad de Google AdSense: el código va en todas las páginas, menos la de error 404. taller/vista.mjs lo quita de la vista previa.
const ADS='ca-pub-0244467786306168';
// Versión según el contenido, para que nadie vea estilos antiguos guardados en su navegador.
const VER=f=>createHash('sha256').update(readFileSync(f)).digest('hex').slice(0,8);
const VI=createHash('sha256').update(MARCA).digest('hex').slice(0,8);
function pagina({ruta,titulo,desc,fecha=hoy,cuerpo,actual,tipo='website',ld}){
  const R='../'.repeat(ruta.split('/').length-1)||'./',img=existsSync(`img/${fecha}.png`)?`img/${fecha}.png`:'';
  const nav=MENU.map(([u,t,k])=>`<a href="${R}${u}"${k.includes(actual)?' aria-current="page"':''}>${t}</a>`).join('');
  escribe(ruta+'index.html',`<!DOCTYPE html>
<html lang="es-CL">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)}</title>
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADS}"
     crossorigin="anonymous"></script>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme:light)">
<meta name="theme-color" content="#000000" media="(prefers-color-scheme:dark)">
<link rel="canonical" href="${URL_}/${ruta}">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="${tipo}">
<meta property="og:locale" content="es_CL">
<meta property="og:url" content="${URL_}/${ruta}">${img?`
<meta property="og:image" content="${URL_}/${img}">
<meta name="twitter:card" content="summary_large_image">`:''}
<script type="application/ld+json">${JSON.stringify(ld||{'@context':'https://schema.org','@type':ruta?'WebPage':'WebSite',name:ruta?titulo:'Téngase presente',url:`${URL_}/${ruta}`,description:desc,inLanguage:'es-CL',...(ruta?{}:{publisher:{'@type':'Organization',name:'Téngase presente',url:URL_+'/'},potentialAction:{'@type':'SearchAction',target:URL_+'/archivo/?q={q}','query-input':'required name=q'}})}).replace(/</g,'\\u003c')}</script>
<link rel="icon" href="${R}icono.svg?v=${VI}" type="image/svg+xml">
<link rel="alternate" type="application/rss+xml" title="Téngase presente" href="${R}feed.xml">
<link rel="preload" href="${R}fuentes/inter.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${R}estilo.css?v=${VER('estilo.css')}">
</head>
<body>
<a class="salta" href="#contenido">Ir al contenido</a>
<header class="cab"><div class="in"><a class="marca" href="${R}">${MARCA}Téngase presente</a>
<nav id="menu" popover aria-label="Principal">${nav}<details class="mas"><summary${actual==='miscelaneos'?' class="es"':''}>Misceláneos</summary><ul><li><a href="${R}miscelaneos/"${ruta==='miscelaneos/'?' aria-current="page"':''}>Lo último de los blogs<small>Todos en un solo lugar</small></a></li>${MIS.map(b=>`<li><a href="${R}${b.ruta}"${ruta===b.ruta?' aria-current="page"':''}>${esc(b.t)}<small>${esc(b.de)}</small></a></li>`).join('')}</ul></details></nav>
<a class="lupa" href="${R}archivo/"${actual==='archivo'?' aria-current="page"':''}>${LUPA}<span>Buscar</span></a>
<button type="button" class="abre" popovertarget="menu">Menú</button></div></header>
<main id="contenido">
${cuerpo}
</main>
<footer><div class="in">
<div class="quien"><a class="marca" href="${R}">${MARCA}Téngase presente</a><p>Inteligencia artificial y tecnología, explicadas cada día para usarlas mejor. Lo dirige Leugim Figueroa desde Concepción, Chile.</p></div>
<div><h2>Al día</h2><ul><li><a href="${R}noticias/">Noticias</a></li><li><a href="${R}novedades/">Novedades IA</a></li><li><a href="${R}legislacion/">Legislación</a></li><li><a href="${R}ciberseguridad/">Ciberseguridad</a></li><li><a href="${R}chile/">IA en Chile</a></li><li><a href="${R}seguir/">A quién seguir</a></li><li><a href="${R}videos/">Videos</a></li></ul></div>
<div><h2>Aprender y usar</h2><ul><li><a href="${R}empezar/">Empezar desde cero</a></li><li><a href="${R}instructivos/">Instructivos</a></li><li><a href="${R}cursos/">Cursos</a></li><li><a href="${R}lecturas/">Lecturas</a></li><li><a href="${R}diccionario/">Diccionario</a></li><li><a href="${R}recomendaciones/">Herramientas recomendadas</a></li><li><a href="${R}github/">GitHub</a></li></ul></div>
<div><h2>El sitio</h2><ul><li><a href="${R}acerca/">Quién escribe y cómo</a></li><li><a href="${R}privacidad/">Privacidad y publicidad</a></li><li><a href="${R}archivo/">Buscador</a></li><li><a href="${R}historial/">Historial por fecha</a></li><li><a href="${R}miscelaneos/">Misceláneos</a></li><li><a href="${R}feed.xml">Suscripción RSS</a></li><li><a href="https://twitter.com/Leugimfigueroa">@Leugimfigueroa</a></li></ul></div>
</div></footer>
<script src="${R}sitio.js?v=${VER('sitio.js')}"></script>
</body>
</html>
`);
}
// Piezas que se repiten
const ilu=(p,R,c,a,x)=>imagen(p.tema,p.v,R,c,a,x);
const nota=(p,R,c='')=>`<article class="nota ${c}"><a href="${R}${p.ruta}"><span class="marco">${ilu(p,R,'',c==='baja'?'(max-width:600px) 34vw, 260px':undefined)}</span><div><h3>${esc(p.titulo)}</h3><p>${esc(p.bajada)}</p>${p.tiempo||p.costo?`<span class="meta">${esc(p.tiempo||p.costo)}</span>`:''}</div></a></article>`;
const curso=(p,R)=>`<article class="curso"><a href="${R}${p.ruta}"><div>${ico(p.ruta,R)}<span><h3>${esc(p.titulo)}</h3><span class="q">${esc(p.quien)}</span></span></div><span>${esc(p.duracion)}</span><span>${esc(p.inicio)}</span><span class="costo">${esc(p.costo)}</span></a></article>`;
const enc=(t,u,x,h='h2')=>`<div class="enc"><${h}>${t}</${h}>${u?`<a href="${u}">${x}</a>`:''}</div>`;
const verHist=s=>`<p class="ir hist"><a href="../historial/?s=${s}">Ver el historial por fecha</a></p>`;
const cabeza=(t,b,R='../',sub='',aqui='',x='')=>`<div class="tit"><div class="in"><h1>${t}</h1><p class="baj">${b}</p>${x}${sub?`<nav class="sub" aria-label="Dentro de esta sección">${SUB[sub].map(([u,n])=>`<a href="${R}${u}"${u===aqui+'/'?' aria-current="page"':''}>${n}</a>`).join('')}</nav>`:''}</div></div>`;
const busca=(R,id,accion,texto,etiqueta)=>`<form class="busca" action="${R}${accion}" role="search"><input id="${id}" name="q" type="search" placeholder="${texto}" aria-label="${etiqueta}"><button class="boton lleno">Buscar</button></form>`;
const reciente=(s,f,n)=>{const h=de(s,f),r=de(s).filter(p=>p.fecha<=f&&!h.includes(p));return[...h,...r].slice(0,n)};
const ultimo=(l,f)=>l.find(d=>d.fecha<=f);

// En breve: datos cortos con fecha y fuente, "- fecha | tema | texto | medio | enlace".
const DB='contenido/breves',brev=(existsSync(DB)?readdirSync(DB):[]).filter(f=>/^\d{4}-\d\d-\d\d\.md$/.test(f)).sort().reverse().map(f=>({fecha:f.slice(0,10),items:readFileSync(join(DB,f),'utf8').replace(/\r/g,'').split('\n').filter(l=>l.startsWith('- ')).map(l=>{const [dia,tema,texto,medio,url]=l.slice(2).split(' | ').map(x=>x.trim());if(!/^\d{4}-\d\d-\d\d$/.test(dia)||!texto||!/^https:\/\//.test(url||''))throw Error(f+': revisa "'+l+'"');return{dia,tema,texto,medio,url}})}));
// Un ícono distinto para cada publicación que se muestra solo con texto. Se reparten por orden de llegada; ver iconos.mjs.
const quita=x=>x.replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/[*`]/g,'');
const enOrden=[...posts.map(p=>({f:p.fecha,o:0,k:p.ruta,titulo:p.titulo+' '+p.bajada,texto:p.presente})),
...leyes.map(l=>({f:'2026-12-28',o:1,k:l.nombre,titulo:l.nombre+' '+l.estado+' '+l.pais,texto:quita(l.texto.join(' '))})),
...nov.flatMap(d=>d.items.map(n=>({f:d.fecha,o:2,k:n.url,titulo:n.tema+' '+quita(n.texto[0]),texto:quita(n.texto.slice(1).join(' '))}))),
...git.flatMap(d=>d.items.map(g=>({f:d.fecha,o:3,k:g.url,titulo:g.nombre+' '+quita(g.texto[0]),texto:g.dato}))),
...brev.flatMap(d=>d.items.map(b=>({f:d.fecha,o:4,k:b.url,titulo:b.tema+' '+b.texto}))),
...vids.flatMap(d=>d.items.map(v=>({f:d.fecha,o:5,k:v.id,titulo:v.titulo,texto:quita(v.texto.join(' '))}))),
...CIB.map(c=>({f:c.publicado,o:6,k:c.t,titulo:c.t+' '+c.tipo,texto:c.resumen}))].map((x,i)=>({...x,i})).sort((a,b)=>a.f.localeCompare(b.f)||a.o-b.o||a.i-b.i);
const IC=new Map([...reparte(enOrden),...reparte(bib.flatMap(t=>t.items.map(g=>({k:'b:'+g.url,titulo:g.nombre+' '+g.texto,texto:t.tema})))),...reparte(glos.flatMap(g=>g.i.map(x=>({k:'g:'+x[0],titulo:x[0]+' '+x[1],texto:x.mas||''})))),...reparte(MIS.flatMap(b=>b.items.map(x=>({k:'m:'+x.url,titulo:x.t+' '+x.texto,texto:b.de}))))]);
const VS=createHash('sha256').update(readFileSync('iconos.svg')).digest('hex').slice(0,8);
const dibujo=(n,c,R)=>`<span class="ico c${c}" aria-hidden="true"><svg viewBox="0 0 24 24"><use href="${R}iconos.svg?v=${VS}#${n}"/></svg></span>`;
const ico=(k,R='../')=>{const x=IC.get(k);if(!x)throw Error('Sin ícono: '+k);return dibujo(x.n,x.c,R)};
const lectura=p=>Math.ceil(p.cuerpo.split(/\s+/).length/200);
// Titulares solo con texto: desde la quinta noticia. Una grande y hasta tres al costado.
const titulares=(f,R)=>{const [g,...o]=reciente('noticias',f,8).slice(4),b=ultimo(brev,f);if(!g&&!b)return'';const et=p=>esc(p.etiqueta||'Noticias');
  return`<section class="band titulares"><div class="in">${g?`<div class="tg"><article class="gran"><p class="tema">${ico(g.ruta,R)}${et(g)}<span>${lectura(g)} min de lectura</span></p><h2><a href="${R}${g.ruta}">${esc(g.titulo)}</a></h2><p>${esc(g.bajada)}</p></article>${o.length?`<div class="otros">${o.map(p=>`<article><p class="tema">${ico(p.ruta,R)}${et(p)}<span>${lectura(p)} min</span></p><h3><a href="${R}${p.ruta}">${esc(p.titulo)}</a></h3><p>${esc(p.bajada)}</p></article>`).join('')}</div>`:''}</div>`:''}${b?`<div class="breves"><h2>En breve</h2><ul>${b.items.slice(0,4).map(x=>`<li><p class="tema">${ico(x.url,R)}${esc(x.tema)}<time datetime="${x.dia}">${corta(x.dia).replace(/ de \d{4}$/,'')}</time></p><p>${esc(x.texto)}</p><a href="${esc(x.url)}">${esc(x.medio)}</a></li>`).join('')}</ul></div>`:''}</div></section>`};

// Lo del día: lo comparten la portada y cada edición.
function elDia(f,R,desde){
  const n=reciente('noticias',f,desde+3).slice(desde),nd=ultimo(nov,f);
  return`${n.length?`<section class="band" id="hoy"><div class="in">${enc(desde?'Más noticias':'Noticias',R+'noticias/','Todas las noticias')}<div class="mosaico">${n.map((p,i)=>nota(p,R,i?'baja':'alta')).join('')}</div></div></section>`:''}
${nd?`<section class="band tenue"><div class="in">${enc('Se comenta en el mundo de la IA',R+'novedades/',`Las ${nd.items.length} novedades`)}<div class="cuatro">${nd.items.slice(0,4).map(x=>`<article class="corto"><p class="tema">${ico(x.url,R)}${esc(x.tema)}</p><p>${linea(x.texto[0])}</p><a href="${esc(x.url)}">${esc(x.quien)}, en X</a></article>`).join('')}</div></div></section>`:''}`;
}
const minuto=f=>[...reciente('noticias',f,4),...reciente('instructivos',f,1)];
const avisar=(f,l)=>`https://wa.me/?text=${encodeURIComponent(`La IA de hoy en un minuto, ${corta(f)}:\n\n${l.map(p=>'- '+p.presente).join('\n')}\n\nFuentes y detalles: ${URL_}/ediciones/${f}/`)}`;
const unMinuto=(f,R)=>{const l=minuto(f);return`<section class="band minuto" id="minuto"><div class="in"><div class="fijo"><h2>Lo de hoy en un minuto</h2><p>${l.length} ideas para quedarte con lo importante.</p><p class="comp"><a class="boton lleno" href="${esc(avisar(f,l))}">Enviar por WhatsApp</a></p></div><ul>${l.map(p=>`<li>${ico(p.ruta,R)}<p>${esc(p.presente)}</p><a href="${R}${p.ruta}">${p.seccion==='noticias'?'Leer la noticia':'Ver los pasos'}</a></li>`).join('')}</ul></div></section>`};
// Carrusel de la portada: siempre lo último de cada sección, primero lo más reciente. Hasta diez noticias, seis novedades y una pieza de cada una de las demás.
const TX={Seguridad:'seguridad',Privacidad:'seguridad',Chips:'chip',Modelos:'modelos','Regulación':'ley','Opinión':'voz','Infraestructura':'datos','Un texto para probar hoy':'peticion','Para entender la IA':'aprender','Forma de trabajar':'bucle','Para quienes programan':'arnes'};
const frases=t=>t.replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/[`*]/g,'').match(/.+?[.?!](?=\s|$)/g)?.map(x=>x.trim())||[t];
function carrusel(){
  const f='9999',not=reciente('noticias',f,10),pub=(p,rot,boton)=>({f:p.fecha,rot,dato:corta(p.fecha),t:p.titulo,b:p.bajada,u:p.ruta,tema:p.tema,v:p.v,boton}),otras=[];
  const nuevo=(...s)=>s.flatMap(k=>reciente(k,f,1)).sort((a,b)=>b.fecha.localeCompare(a.fecha))[0];
  // Novedades: del último día, primero las contrastadas. La primera frase es el titular; si es muy larga, se corta.
  const nx=nov.flatMap(d=>d.items.map(n=>{const fr=frases(n.texto[0]),bien=fr[0].length<=120;return{n,f:d.fecha,p:(bien?0:2)+(n.fn?0:1),t:bien?fr[0].replace(/\.$/,''):fr[0].slice(0,110).replace(/[\s,;:]+\S*$/,'')+'…',b:(bien&&fr.length>1?fr.slice(1).join(' '):frases(n.texto[1]||n.texto[0])[0])}})).sort((a,b)=>b.f.localeCompare(a.f)||a.p-b.p).slice(0,6);
  const novs=nx.map(x=>({f:x.f,rot:'Novedades IA',dato:x.n.tema,t:x.t,b:x.b,u:'novedades/#'+idx(x.n),tema:TX[x.n.tema]||'voz',boton:'Ver la novedad'}));
  const ap=nuevo('instructivos','cursos');if(ap)otras.push({...pub(ap,'Aprender',ap.seccion==='cursos'?'Ver el curso':'Ver los pasos'),dato:ap.tiempo||ap.duracion||SEC[ap.seccion]});
  // Herramientas: la última recomendación, o lo último de GitHub si es más nuevo.
  const he=nuevo('recomendaciones'),gd=git[0],g=gd?.items.find(x=>x.tipo!=='sitio');
  if(g&&(!he||gd.fecha>he.fecha))otras.push({f:gd.fecha,rot:'Herramientas',dato:g.dato,t:g.nombre,b:frases(g.texto[0])[0],u:'github/#'+ancla(g.nombre),tema:'chip',boton:'Ver en GitHub'});
  else if(he)otras.push({...pub(he,'Herramientas','Conocer la herramienta'),dato:he.costo||'Recomendada'});
  // Ciberseguridad: el artículo más reciente.
  const ci=CIB[0];if(ci)otras.push({f:ci.publicado,rot:'Ciberseguridad',dato:corta(ci.fecha),t:ci.t,b:frases(ci.resumen)[0],u:'ciberseguridad/#'+ancla(ci.t),tema:ci.tema,boton:'Leer el resumen'});
  const vi=[...(vids[0]?.items||[])].sort((a,b)=>b.fecha.localeCompare(a.fecha))[0];
  if(vi)otras.push({f:vids[0].fecha,rot:'Videos',dato:`${vi.canal}, ${vi.dura}`,t:vi.titulo,b:vi.texto[0],u:'videos/#v-'+vi.id,tema:'ventana',boton:'Ver el video'});
  // Ley: la del cambio más reciente, salvo que una noticia del carrusel ya la cubra.
  const vis=new Set(not.flatMap(p=>p.fuentes.map(y=>y[1]))),l=leyes.filter(l=>l.cambio&&!l.fu.some(y=>vis.has(y[1]))).sort((a,b)=>b.cambio.localeCompare(a.cambio))[0];
  if(l)otras.push({f:l.cambio,rot:'Legislación',dato:l.pais,t:`${l.nombre}: ${l.estado[0].toLowerCase()+l.estado.slice(1)}`,b:frases(l.texto[0])[0],u:'legislacion/#'+ancla(l.nombre),tema:'ley',boton:'Ver en qué va'});
  // Por fecha y, dentro de cada día, noticias, novedades y lo demás repartidos en forma pareja. Abre la noticia principal y se elige el orden que menos junte imágenes del mismo tema.
  const sal=[],reparte=(...g)=>g.flatMap((l,k)=>l.map((x,i)=>[(i+.5)/l.length+k/1e3,x])).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
  for(const d of [...new Set([...not.map(x=>x.fecha),...novs.map(x=>x.f),...otras.map(x=>x.f)])].sort().reverse()){
    const n=not.filter(p=>p.fecha===d).map(p=>pub(p,'Noticias','Leer la noticia')),o=reparte(novs.filter(x=>x.f===d),otras.filter(x=>x.f===d));
    const choques=l=>[sal.at(-1),...l].filter((x,i,a)=>x&&a[i+1]?.tema===x.tema).length;let mejor;
    for(let k=0;k<Math.max(1,o.length);k++){const l=[...n.slice(0,1),...reparte([...o.slice(k),...o.slice(0,k)],n.slice(1))];if(!mejor||choques(l)<choques(mejor))mejor=l}
    sal.push(...mejor);
  }
  // A lo que no trae color propio se le da uno sin repetir imagen y, si se puede, distinto al de sus vecinos.
  sal.forEach((s,i)=>{if(s.v===undefined){const libre=[0,1,2].filter(v=>v!==sal[i-1]?.v&&v!==sal[i+1]?.v),nueva=v=>!sal.some(o=>o!==s&&o.tema===s.tema&&o.v===v);s.v=libre.find(nueva)??[0,1,2].find(nueva)??libre[0]??0}});
  return sal;
}
const lamina=(l,R)=>l.map((s,i)=>`<article class="lam v${s.v}"><a href="${/^https:/.test(s.u)?esc(s.u):R+s.u}"><span class="marco">${imagen(s.tema,s.v,R,'','(max-width:820px) 92vw, 1120px',i<1)}</span><div><p class="rot"><b>${esc(s.rot)}</b><span>${esc(s.dato)}</span></p><h2>${esc(s.t)}</h2><p>${esc(s.b)}</p><span class="boton">${s.boton}</span></div></a></article>`).join('');
// El mismo carrusel sirve para la portada y para Misceláneos.
const carro=(l,R,nombre,enlace)=>`<section class="carro" aria-label="${nombre}"><div class="pista">${lamina(l,R)}</div><div class="in guias"><button type="button" class="flecha" data-d="-1" aria-label="Anterior"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><button type="button" class="flecha" data-d="1" aria-label="Siguiente"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button><button type="button" class="flecha alto" aria-label="Detener el avance automático"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="para" d="M9 6v12M15 6v12"/><path class="va" d="M8 5.5l10 6.5-10 6.5z"/></svg></button><span class="linea-p"><i></i></span><span class="cuenta" aria-hidden="true"></span>${enlace}</div></section>`;
function portada(){
  const R='./',ins=reciente('instructivos',hoy,3),cur=de('cursos').filter(p=>/^gratis/i.test(p.costo||'')).slice(0,3),rec=reciente('recomendaciones',hoy,2),chile=leyes.slice(0,4);
  const guia=[['noticias','Noticias','noticias/'],['novedades','Novedades IA','novedades/'],['leyes','Leyes','legislacion/'],['empezar','Empezar','empezar/'],['lecturas','Lecturas','lecturas/'],['herramientas','Herramientas','herramientas/'],['github','GitHub','github/'],['videos','Videos','videos/']];
  pagina({ruta:'',titulo:'Téngase presente: inteligencia artificial y tecnología, cada día',desc:'Noticias, novedades, leyes, guías y herramientas de inteligencia artificial, en español y con fuentes.',
  cuerpo:`<section class="heroe"><div class="in"><h1>La inteligencia artificial, explicada para usarla hoy</h1><p>Noticias, novedades, leyes y guías prácticas. En español, con fuentes y sin tecnicismos.</p><div class="acc"><a class="boton lleno" href="#minuto">Ponte al día en un minuto</a><a class="boton suave" href="empezar/">Empezar desde cero</a></div></div></section>
${carro(carrusel(),R,'Lo más destacado','<a href="noticias/">Todas las noticias</a>')}
${titulares(hoy,R)}
<section class="guia" aria-labelledby="g"><div class="in"><h2 id="g">¿Qué necesitas hoy?</h2><ul>${guia.map(([k,n,u])=>`<li><a href="${u}"><img src="img/tema/i-${k}.webp${V}" alt="" width="208" height="208" loading="lazy">${n}</a></li>`).join('')}</ul></div></section>
${unMinuto(hoy,R)}
${elDia(hoy,R,99)}
${leyes.length?`<section class="band noche"><div class="in">${enc('Leyes que debes seguir','legislacion/',`Las ${leyes.length} que seguimos`)}<div class="leyg"><div>${chile.map(l=>`<article class="ley"><p class="donde">${ico(l.nombre,R)}${esc(l.pais)}<b>${esc(l.estado)}</b></p><h3><a href="legislacion/#${ancla(l.nombre)}">${esc(l.nombre)}</a></h3>${avance(l)}</article>`).join('')}</div><aside><h3>Fechas para anotar</h3>${fechasClave(4)}</aside></div></div></section>`:''}
<section class="band"><div class="in par"><div>${enc('Aprende algo hoy','aprender/','Ir a Aprender')}${ins.map((p,i)=>nota(p,R,i?'baja':'')).join('')}</div>
<div>${enc('Encuentra tu herramienta','herramientas/','Ir a Herramientas')}<div class="caja"><p>Busca entre ${nb} proyectos por lo que quieres hacer.</p>${busca(R,'bh','github/','Por ejemplo: reuniones','Buscar una herramienta')}</div>${rec.map(p=>nota(p,R,'baja')).join('')}<div class="enc chico"><h3>Cursos gratuitos</h3><a href="cursos/">Todos los cursos</a></div><ul class="lista">${cur.map(p=>`<li><a href="${p.ruta}">${esc(p.titulo)}</a><span>${esc(p.quien)}</span></li>`).join('')}</ul></div></div></section>
<section class="confia"><div class="in"><h2>Puedes comprobar lo que lees</h2><ul><li>Cada noticia enlaza sus fuentes.</li><li>La publicidad es de Google y no decide lo que publicamos.</li><li>Se escribe con ayuda de IA y se aprueba antes de publicar.</li></ul><a href="acerca/">Cómo trabajamos</a></div></section>`});
}
const ancla=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
// Limpia lo generado antes
for(const d of['novedades','github','videos','legislacion','aprender','herramientas','empezar','seguir','chile','diccionario','lecturas',...Object.keys(SEC),'ediciones','archivo','historial','acerca','privacidad','miscelaneos','ciberseguridad'])rmSync(join(SAL,d),{recursive:true,force:true});
portada();
for(const f of fechas){
  const R='../../',[uno]=reciente('noticias',f,1),v=ultimo(vids,f),resto=[...de('instructivos',f),...de('cursos',f),...de('recomendaciones',f)];
  pagina({ruta:`ediciones/${f}/`,fecha:f,titulo:`Edición del ${corta(f)}`,desc:'Todo lo publicado ese día en Téngase presente.',
  cuerpo:`<section class="heroe ed"><div class="in"><div class="txt"><p>${larga(f)}</p><h1><a href="${R}${uno.ruta}">${esc(uno.titulo)}</a></h1><p>${esc(uno.bajada)}</p></div><span class="marco">${ilu(uno,R,'','(max-width:820px) 92vw, 600px',1)}</span></div></section>${unMinuto(f,R).replace('Lo de hoy en un minuto','El día en un minuto')}${elDia(f,R,1)}${titulares(f,R)}${resto.length?`<section class="band"><div class="in">${enc('Para aprender y usar')}<div class="tres">${resto.map(p=>nota(p,R)).join('')}</div></div></section>`:''}${v?`<section class="band tenue"><div class="in">${enc('Videos',R+'videos/','Todos los videos')}<div class="tres">${v.items.slice(0,3).map(video).join('')}</div></div></section>`:''}`});
}
// Publicaciones
for(const p of posts){
  const R='../../',mas=posts.filter(x=>x!==p&&x.seccion===p.seccion).slice(0,3),ot=mas.length?mas:posts.filter(x=>x!==p).slice(0,3),url=`${URL_}/${p.ruta}`;
  const ficha=[['Quién lo dicta',p.quien],['Sirve para',p.sirve],['Duración',p.duracion],['Inicio',p.inicio],['Costo',p.costo],['Tiempo',p.tiempo],['Nivel',p.nivel]].filter(x=>x[1]);
  const min=lectura(p);
  pagina({ruta:p.ruta,fecha:p.fecha,actual:p.seccion,tipo:'article',titulo:p.titulo,desc:p.bajada,ld:{'@context':'https://schema.org','@type':p.seccion==='noticias'?'NewsArticle':'Article',headline:p.titulo,description:p.bajada,datePublished:p.fecha,dateModified:p.fecha,inLanguage:'es-CL',articleSection:SEC[p.seccion],mainEntityOfPage:url,...(existsSync(`img/${p.fecha}.png`)?{image:`${URL_}/img/${p.fecha}.png`}:{}),author:{'@type':'Organization',name:'Téngase presente',url:URL_+'/acerca/'},editor:{'@type':'Person',name:'Leugim Figueroa',url:URL_+'/acerca/'},publisher:{'@type':'Organization',name:'Téngase presente',logo:{'@type':'ImageObject',url:URL_+'/icono.svg'}},citation:p.fuentes.map(f=>f[1])},
  cuerpo:`<div class="in arti"><div class="cabeza"><p class="miga"><a href="${R}${p.seccion}/">${SEC[p.seccion]}</a><span>${corta(p.fecha)}</span><span>${min} min de lectura</span><span>Editado por <a href="${R}acerca/">Leugim Figueroa</a></span></p><h1>${esc(p.titulo)}</h1><p class="baj">${esc(p.bajada)}</p></div><span class="marco">${ilu(p,R,'grande','(max-width:820px) 100vw, 1120px',1)}</span></div>
<div class="in cuerpo"><article class="prosa"><p class="presente"><span>Téngase presente</span>${esc(p.presente)}</p>
${md(p.cuerpo)}
${p.enlace?`<p><a class="boton lleno" href="${esc(p.enlace)}">${p.seccion==='cursos'?'Ir al curso':'Ir al sitio oficial'}</a></p>`:''}</article>
<aside class="lado">${ficha.length?`<dl class="ficha">${ficha.map(([a,b])=>`<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`:''}${p.fuentes.length?`<div><h2>Fuentes</h2><ul>${p.fuentes.map(([n,u])=>`<li><a href="${esc(u)}">${esc(n)}</a></li>`).join('')}</ul></div>`:''}<div><h2>Compartir</h2><p class="comp"><a class="boton" href="https://wa.me/?text=${encodeURIComponent(p.titulo+' '+url)}">WhatsApp</a><button type="button" class="boton" data-copia="${url}">Copiar enlace</button></p></div></aside></div>
<section class="band tenue"><div class="in">${enc('Sigue leyendo')}<div class="tres">${ot.map(x=>nota(x,R)).join('')}</div></div></section>`});
}
const fila=(s,u,t,b,m,x='',solo,k)=>`<article class="fila" data-s="${s}"${solo?' data-solo hidden':''} data-t="${esc([t,b,x,m].join(' ').replace(/\s+/g,' '))}">${k?IC.has(k)?ico(k):dibujo(k,0,'../'):''}<a href="${esc(u)}"><h3>${esc(t)}</h3><p>${esc(b)}</p></a><span class="m">${m}</span></article>`;
const leyP=c=>c.ley.includes(c.pais)?c.ley:c.ley+', '+c.pais;
// Secciones
const R1='../',BAJ={noticias:'Inteligencia artificial, modelos, chips y tecnología, en Chile y el mundo: qué cambió y por qué te afecta.',instructivos:'Pasos cortos y textos listos para copiar.',cursos:'Formación revisada: qué enseña, cuánto toma y cuánto cuesta.',recomendaciones:'Herramientas útiles, con sus límites a la vista.'};
const GRUPO={instructivos:'aprender',cursos:'aprender',recomendaciones:'herramientas'};
for(const [k,v]of Object.entries(SEC)){const l=de(k);pagina({ruta:k+'/',actual:k,titulo:`${v} de inteligencia artificial y tecnología`,desc:BAJ[k],cuerpo:cabeza(k==='recomendaciones'?'Herramientas recomendadas':v,BAJ[k],R1,GRUPO[k],k)+`<div class="in band corta">${k==='cursos'?l.map(p=>curso(p,R1)).join(''):k==='noticias'?`<div class="mosaico">${l.slice(0,3).map((p,i)=>nota(p,R1,i?'baja':'alta')).join('')}</div><div class="tres sigue">${l.slice(3).map(p=>nota(p,R1)).join('')}</div>`:`<div class="tres">${l.map(p=>nota(p,R1)).join('')}</div>`}${verHist(GRUPO[k]||k)}</div>`})}
pagina({ruta:'novedades/',actual:'novedades',titulo:'Novedades IA',desc:'Lo que se comenta en X sobre inteligencia artificial, modelos, chips y tecnología, resumido en español.',
cuerpo:cabeza('Novedades IA','Lo que se comenta en X sobre inteligencia artificial, modelos, chips y tecnología, resumido en español.',R1,'novedades','novedades')+`<div class="in band corta">${nov.map(d=>`<section class="dia"><h2>${larga(d.fecha)}</h2><div class="muro">${d.items.map(novedad).join('')}</div></section>`).join('')||'<p>Aún no hay novedades publicadas.</p>'}<p class="aviso">Resumimos en español lo que publica cada persona, con enlace al original. Son opiniones de sus autores y no un respaldo a este sitio. Solo verificamos las que indican con qué se contrastaron.</p>${verHist('novedades')}</div>`});
const paises=[...new Set(leyes.map(l=>l.pais))];
pagina({ruta:'legislacion/',actual:'legislacion',titulo:'Legislación de inteligencia artificial en Chile y el mundo',desc:'En qué etapa va cada ley de inteligencia artificial y datos personales, qué cambia para ti y qué fechas vienen.',
cuerpo:cabeza('Legislación','En qué etapa va cada ley sobre inteligencia artificial y datos personales, qué cambia para ti y qué fechas vienen.',R1,'legislacion','legislacion',`<p class="rev">Revisado el ${corta(leyDia)}</p>`)+`<div class="in band corta leyp"><div><div class="filtro" role="group" aria-label="País">${['Todos',...paises].map((x,i)=>`<button type="button" data-p="${i?esc(x):''}" aria-pressed="${!i}">${esc(x)}</button>`).join('')}</div>${leyes.map(l=>`<article class="ley larga" id="${ancla(l.nombre)}" data-p="${esc(l.pais)}"><p class="donde">${ico(l.nombre)}${esc(l.pais)}<b>${esc(l.estado)}</b></p><h2>${esc(l.nombre)}</h2>${avance(l)}<p>${linea(l.texto[0])}</p><p class="tu"><span>Qué cambia para ti</span>${linea(l.texto.slice(1).join(' '))}</p><p class="fu">Fuentes: ${l.fu.map(([n,u])=>`<a href="${esc(u)}">${esc(n)}</a>`).join('; ')}</p></article>`).join('')}</div>
<aside class="lado"><div class="fijo"><h2>Fechas para anotar</h2>${fechasClave(9)}<p class="aviso">Esta página informa, no reemplaza a un abogado. Antes de decidir algo importante, lee la norma en su sitio oficial.</p></div></aside></div>${cambios.length?`<section class="band corta"><div class="in">${enc('Qué ha cambiado','../historial/?s=legislacion','Ver el historial por fecha')}${cambios.map(c=>fila('legislacion',c.fu,leyP(c),c.que,corta(c.f)+'<br>'+esc(c.fn),'','',c.ley)).join('')}</div></section>`:''}${(x=>x.length?`<section class="band tenue"><div class="in">${enc('Noticias sobre leyes')}<div class="tres">${x.slice(0,3).map(p=>nota(p,R1)).join('')}</div></div></section>`:'')(posts.filter(p=>p.tema==='ley'))}`});
// Aprender, Empezar y Herramientas
pagina({ruta:'aprender/',actual:'aprender',titulo:'Aprender a usar inteligencia artificial',desc:'Una ruta para empezar, instructivos cortos y cursos gratuitos de inteligencia artificial.',
cuerpo:cabeza('Aprender','Desde tu primera petición hasta un curso con certificado, sin saber programar.',R1,'aprender','aprender')+`<div class="in band corta"><a class="invita" href="../empezar/"><span class="marco">${imagen('aprender',0,R1)}</span><div><h2>Empezar desde cero</h2><p>Cinco pasos para entender qué es la IA, usarla bien y no entregar datos de más. Toma unos 15 minutos.</p><span class="boton lleno">Ver la ruta</span></div></a>${nl?`<a class="asoma" href="../lecturas/"><div><h2>Una biblioteca para leer gratis</h2><p>${nl} libros, cursos y artículos sobre tecnología, programación, IA, agentes y prompts.</p><span class="boton lleno">Abrir el estante</span></div><span class="lomos" aria-hidden="true">${tomos.filter((_,i)=>i%2===0).slice(0,15).map(l=>`<i style="width:${l.g}px;height:${l.h}%;background:${l.piel[0]};color:${l.piel[1]}">${esc(l.titulo)}</i>`).join('')}</span></a>`:''}${enc('Instructivos',R1+'instructivos/','Todos los instructivos')}<div class="tres">${de('instructivos').slice(0,3).map(p=>nota(p,R1)).join('')}</div>${enc('Cursos',R1+'cursos/','Todos los cursos')}${de('cursos').slice(0,5).map(p=>curso(p,R1)).join('')}</div>`});
const pasos=readFileSync('empezar.md','utf8').replace(/\r/g,'').split(/^## /m).slice(1).map(b=>{const [c,...r]=b.split('\n'),[t,m]=c.split(' | '),x=r.join('\n'),e=x.match(/^enlace: (.+) \| (\S+)$/m);return{t,m,e,x:x.replace(/^enlace: .+$/m,'')}});
pagina({ruta:'empezar/',actual:'empezar',titulo:'Empezar desde cero con la inteligencia artificial',desc:'Cinco pasos para entender qué es la IA, hacer tu primera petición, comprobar la respuesta y cuidar tus datos.',
cuerpo:cabeza('Empezar desde cero','Cinco pasos para usar la IA con provecho y sin sustos. No necesitas instalar nada ni saber programar.',R1,'aprender','empezar')+`<div class="in band corta"><ol class="ruta">${pasos.map(p=>`<li><div class="pt"><h2>${esc(p.t)}</h2><span>${esc(p.m)}</span></div><div class="prosa">${md(p.x)}${p.e?`<p><a class="boton lleno" href="../${esc(p.e[2])}">${esc(p.e[1])}</a></p>`:''}</div></li>`).join('')}</ol></div>`});
const novg=git.flatMap(d=>d.items).filter(g=>g.tipo==='novedad').slice(0,3);
pagina({ruta:'herramientas/',actual:'herramientas',titulo:'Herramientas de inteligencia artificial',desc:'Herramientas recomendadas y una biblioteca de proyectos de código abierto sobre inteligencia artificial.',
cuerpo:cabeza('Herramientas','Qué usar para cada tarea, con sus límites a la vista.',R1,'herramientas','herramientas',busca(R1,'bh','github/','Por ejemplo: reuniones, pdf, voz',`Buscar entre ${nb} proyectos`))+`<div class="in band corta">${enc('Recomendadas',R1+'recomendaciones/','Todas las recomendadas')}<div class="tres">${de('recomendaciones').slice(0,3).map(p=>nota(p,R1)).join('')}</div>${enc('Versiones nuevas en GitHub',R1+'github/','Ir a GitHub')}<div class="muro tresc">${novg.map(repo).join('')}</div>${enc(`Biblioteca de ${nb} proyectos`,R1+'github/#biblioteca','Ver la biblioteca')}<ul class="temas">${bib.map((t,i)=>`<li><a href="../github/?tema=${i}#biblioteca">${esc(t.tema)}<span>${t.items.length}</span></a></li>`).join('')}</ul></div>`});
pagina({ruta:'github/',actual:'github',titulo:'Código abierto en GitHub',desc:'Versiones nuevas, proyectos y sitios de código abierto sobre inteligencia artificial.',
cuerpo:cabeza('Código abierto en GitHub','Versiones nuevas, proyectos y sitios de inteligencia artificial que puedes usar, revisar y mejorar.',R1,'herramientas','github',nb?`<p class="ir"><a href="#biblioteca">Ir a la biblioteca de ${nb} proyectos y sitios</a></p>`:'')+`<div class="in band corta">${Object.entries(TIPO).map(([k,v])=>{const l=git.flatMap(d=>d.items).filter(g=>g.tipo===k),u=l.filter((g,i)=>l.findIndex(x=>x.nombre===g.nombre)===i);return u.length?`<section class="dia"><h2>${v}</h2><div class="muro">${u.map(repo).join('')}</div></section>`:''}).join('')}${nb?`<section class="dia bib" id="biblioteca"><h2>Biblioteca</h2><p class="sutil">${nb} proyectos y sitios que Leugim guarda en sus marcadores. Busca por nombre o por lo que necesitas hacer.</p><div class="busca"><input id="b" type="search" placeholder="Por ejemplo: reuniones" aria-label="Buscar en la biblioteca"><select id="bt" aria-label="Tema"><option value="">Todos los temas</option>${bib.map((t,i)=>`<option value="${i}">${esc(t.tema)} (${t.items.length})</option>`).join('')}</select></div><p class="sutil" id="bn" role="status"></p>${bib.map((t,i)=>`<section class="tem" data-i="${i}"><h3>${esc(t.tema)}</h3><ul>${t.items.map(g=>`<li>${ico('b:'+g.url)}<div><a href="${esc(g.url)}">${esc(g.nombre)}</a><p>${esc(g.texto)}</p><small>${esc(g.dato)}</small></div></li>`).join('')}</ul></section>`).join('')}<p class="aviso">Datos de GitHub revisados el ${corta(bibDia)}. Cada descripción resume lo que declara el proyecto; no están probados uno por uno.</p></section>`:''}<p class="aviso">Las cifras de estrellas son del día en que se publicó cada ficha. Antes de instalar algo, revisa quién lo mantiene, su licencia y los permisos que pide.</p></div>`});
pagina({ruta:'videos/',actual:'videos',titulo:'Videos de inteligencia artificial',desc:'Videos elegidos de creadores que explican inteligencia artificial, con una nota sobre qué aporta cada uno.',
cuerpo:cabeza('Videos','Una selección de creadores que explican inteligencia artificial, con una nota sobre qué aporta cada video.')+`<div class="in band corta">${vids.map(d=>`<section class="dia"><h2>${larga(d.fecha)}</h2><div class="tres">${d.items.map(video).join('')}</div></section>`).join('')}${canales.length?`<section class="dia"><h2>Los canales</h2><ul class="canales">${canales.map(([n,h])=>`<li><a href="https://www.youtube.com/${esc(h)}">${esc(n)}</a></li>`).join('')}</ul></section>`:''}<p class="aviso">Los videos pertenecen a sus autores. Las miniaturas y la reproducción se cargan desde YouTube. Aparecer aquí no es un acuerdo comercial con el canal.</p>${verHist('videos')}</div>`});
const gente=(l,c='')=>`<ul class="gente ${c}">${l.map(([n,u,q,x])=>`<li><a href="${esc(u)}">${esc(n)}</a><p>${esc(x)}</p><small>${esc(q)}</small></li>`).join('')}</ul>`;
pagina({ruta:'seguir/',actual:'seguir',titulo:'A quién seguir para estar al día en inteligencia artificial',desc:'Divulgadores, podcasts y medios de inteligencia artificial en Chile, en español y en inglés, y los sitios de IA más visitados.',
cuerpo:cabeza('A quién seguir','Personas, podcasts y medios que explican la inteligencia artificial, y los sitios que más se visitan.',R1,'novedades','seguir')+`<div class="in band corta">${seg.map(g=>`<section class="dia"><h2>${esc(g.t)}</h2>${gente(g.i)}</section>`).join('')}${visitas?`<section class="dia" id="visitas"><h2>Los sitios de IA más visitados</h2><p class="sutil">Porcentaje del total de visitas a herramientas de IA en doce meses.</p><ol class="barras">${visitas.i.map(([n,v])=>`<li><span>${esc(n)}</span><i style="width:${(parseFloat(v.replace(',','.'))/parseFloat(visitas.i[0][1].replace(',','.'))*100).toFixed(1)}%"></i><b>${esc(v)}%</b></li>`).join('')}</ol><p class="aviso">Fuentes: ${visitas.fu.map(([n,u])=>`<a href="${esc(u)}">${esc(n)}</a>`).join('; ')}. Son estimaciones de visitas web y no incluyen las aplicaciones del teléfono. Este sitio se redacta con ayuda de Claude, que aparece en la lista.</p></section>`:''}<p class="aviso">Revisado el ${corta(segDia)}. Aparecer aquí no es publicidad ni significa que respaldemos todo lo que publican.</p></div>`});
const chi=leyes.filter(l=>l.pais==='Chile'),chp=posts.filter(p=>p.pais==='Chile'),latam=git.flatMap(d=>d.items).find(g=>g.nombre==='Latam-GPT'),hc=proximos(hoy).filter(h=>h.pais==='Chile');
pagina({ruta:'chile/',actual:'chile',titulo:'Inteligencia artificial en Chile: leyes, noticias y cursos',desc:'Qué pasa con la inteligencia artificial en Chile: leyes en trámite, noticias, cursos gratuitos, proyectos y voces locales.',
cuerpo:cabeza('IA en Chile','Las leyes que vienen, las noticias, los cursos y las personas que mueven la inteligencia artificial en el país.',R1,'legislacion','chile')+`<div class="in band corta">${enc('Las leyes, en simple',R1+'legislacion/','Ver el detalle')}<div class="leyg clara"><div>${chi.map(l=>`<article class="ley"><p class="donde">${ico(l.nombre)}${esc(l.pais)}<b>${esc(l.estado)}</b></p><h3><a href="../legislacion/#${ancla(l.nombre)}">${esc(l.nombre)}</a></h3>${avance(l)}</article>`).join('')}</div><aside><h3>Fechas para anotar</h3><ul class="hitos">${hc.map(h=>`<li><time datetime="${h.f}">${cuando(h.f)}</time><p>${esc(h.que)}</p></li>`).join('')}</ul></aside></div>
${enc('Si trabajas en un municipio o servicio público')}<div class="publico"><p>Tres puntos de partida para usar IA en el trabajo sin exponer datos de vecinos ni de colegas.</p><ul><li><a href="../instructivos/acta-a-tareas/">Convierte los apuntes de una reunión en tareas</a><span>Un texto listo para copiar. Quita antes los nombres y los datos personales.</span></li><li><a href="../cursos/hazlo-con-ia/">Haz un curso pensado para el sector público</a><span>Hazlo con IA, de CENIA y SOFOFA. Es gratuito y entrega diploma.</span></li><li><a href="../legislacion/#nueva-ley-de-datos-personales">Prepárate para la nueva ley de datos</a><span>También alcanza a los organismos públicos y rige desde el 15 de octubre de 2027.</span></li></ul></div>
${chp.length?enc('Publicado sobre Chile',R1+'noticias/','Todas las noticias')+`<div class="tres">${chp.slice(0,6).map(p=>nota(p,R1)).join('')}</div>`:''}
${enc('Voces y proyectos chilenos',R1+'seguir/','A quién seguir')}${gente([...(seg.find(g=>g.t==='En Chile')?.i||[]),...(latam?[[latam.nombre,latam.url,latam.dato,'Un modelo de lenguaje abierto, entrenado con textos de América Latina.']]:[])])}</div>`});
pagina({ruta:'diccionario/',actual:'diccionario',titulo:'Diccionario de inteligencia artificial en simple',desc:`${glos.reduce((n,g)=>n+g.i.length,0)} palabras de inteligencia artificial explicadas sin tecnicismos y con un ejemplo práctico.`,
ld:{'@context':'https://schema.org','@type':'DefinedTermSet',name:'Diccionario de inteligencia artificial en simple',url:URL_+'/diccionario/',inLanguage:'es-CL',hasDefinedTerm:glos.flatMap(g=>g.i.map(([t,d])=>({'@type':'DefinedTerm',name:t,description:d,url:`${URL_}/diccionario/#${ancla(t)}`})))},
cuerpo:cabeza('Diccionario','Las palabras que más aparecen cuando se habla de IA, sin tecnicismos y con un ejemplo práctico.',R1,'aprender','diccionario')+`<div class="in band corta"><nav class="indice" aria-label="Palabras del diccionario">${glos.flatMap(g=>g.i.map(x=>x[0])).sort((a,b)=>a.localeCompare(b,'es')).map(t=>`<a href="#${ancla(t)}">${esc(t)}</a>`).join('')}</nav>${glos.map(g=>`<section class="dia"><h2>${esc(g.t)}</h2><dl class="glos">${g.i.map(x=>{const [t,d,e]=x;return`<div id="${ancla(t)}"><dt>${ico('g:'+t)}${esc(t)}</dt><dd class="que">${esc(d)}</dd>${x.mas?`<dd>${esc(x.mas)}</dd>`:''}${x.ejemplo?`<dd class="eje1"><b>Ejemplo</b>${esc(x.ejemplo)}</dd>`:''}<dd class="por"><b>Ten presente</b> ${esc(e)}</dd>${x.ver?`<dd class="ver1">Mira también: ${x.ver.split(', ').map(v=>{if(!glos.some(h=>h.i.some(y=>y[0]===v)))throw Error('glosario.md: no existe la palabra "'+v+'"');return`<a href="#${ancla(v)}">${esc(v)}</a>`}).join(' y ')}</dd>`:''}</div>`}).join('')}</dl></section>`).join('')}</div>`});
const tomo=(l,n)=>`<li class="libro" data-n="${n}" data-k="${l.k}" style="--g:${l.g}px;--h:${l.h}%;--c:${l.piel[0]};--t:${l.piel[1]}"><div class="eje"><button type="button" class="lomo" aria-label="${esc(l.titulo)}, ${esc(l.autor)}"><span>${esc(l.titulo)}</span></button><div class="pagina" inert><b>${esc(l.titulo)}</b><p>${esc(l.texto)}</p><a class="boton lleno" href="${esc(l.pdf||l.url)}">${l.pdf?'Abrir el PDF':'Ir al original'}</a></div><div class="frente"><div class="cara">${imagen(l.ilu,n%3,R1,'','250px')}<strong>${esc(l.titulo)}</strong><em>${esc(l.autor)}</em></div><div class="cara dorso"><span>${esc(l.tema)}</span><b>${esc(l.tipo)}</b><b>${esc(l.idioma)}</b><b>Nivel ${esc(l.nivel.toLowerCase())}</b></div></div></div></li>`;
const fichaL=l=>({titulo:l.titulo,autor:l.autor,url:l.pdf||l.url,pdf:!!l.pdf,meta:`${l.tipo} en ${l.idioma.toLowerCase()}, nivel ${l.nivel.toLowerCase()}${l.pdf?'. '+l.licencia:''}`,texto:l.texto});
if(nl)pagina({ruta:'lecturas/',actual:'lecturas',titulo:'Lecturas gratis sobre inteligencia artificial, agentes y prompts',desc:`${nl} libros, guías y estudios gratuitos sobre tecnología, IA, deep learning, agentes, bucles, contexto, harness y prompts, con enlace al original.`,
cuerpo:cabeza('Lecturas',`${nl} libros, cursos y artículos gratuitos para entender la tecnología y la IA. Saca uno del estante, ábrelo y léelo en su sitio original o en PDF.`,R1,'aprender','lecturas',nPdf?`<p class="ir"><a href="#descargar">Ver los ${nPdf} libros para descargar</a></p>`:'')+`<section class="estante" aria-label="Estante de lecturas"><div class="in"><div class="filtro" role="group" aria-label="Tema">${['Todo',...lect.map(g=>g.t)].map((t,i)=>`<button type="button" data-k="${i?i-1:''}" aria-pressed="${!i}">${esc(t)}</button>`).join('')}</div></div>
<div class="repisa" tabindex="-1"><ul>${tomos.map(tomo).join('')}</ul></div>
<div class="in"><div class="ficha3" aria-live="polite"><div><p class="tema" id="l-meta"></p><h2 id="l-tit"></h2><p id="l-aut"></p><p id="l-txt"></p></div><div class="mandos"><div><button type="button" class="boton linea" id="l-ant">Anterior</button><button type="button" class="boton linea" id="l-sig">Siguiente</button></div><button type="button" class="boton linea" id="l-abre">Abrir el libro</button><a class="boton lleno" id="l-ir" href="#" target="_blank" rel="noopener">Leer en el sitio original</a></div></div></div></section>
<script type="application/json" id="l-datos">${JSON.stringify(tomos.map(fichaL)).replace(/</g,'\\u003c')}</script>
<div class="in band corta">${lect.map(g=>`<section class="dia"${g.i[0].pdf?' id="descargar"':''}><h2>${esc(g.t)}</h2><ul class="gente">${g.i.map(l=>`<li><a href="${esc(l.pdf||l.url)}">${esc(l.titulo)}</a><p>${esc(l.texto)}</p><small>${esc(l.autor)}<br>${esc(l.tipo)} en ${l.idioma.toLowerCase()}, nivel ${l.nivel.toLowerCase()}${l.pdf?`<br>Licencia: ${l.lurl?`<a href="${esc(l.lurl)}">${esc(l.licencia)}</a>`:esc(l.licencia)}<br><a href="${esc(l.url)}">Ver la fuente original</a>`:''}</small></li>`).join('')}</ul></section>`).join('')}
<section class="dia"><h2>Dónde encontrar más</h2><ul class="gente">${masL.map(([n,u,x])=>`<li><a href="${esc(u)}">${esc(n)}</a><p>${esc(x)}</p></li>`).join('')}</ul></section>
<p class="aviso">Cada obra pertenece a sus autores y se lee en su propio sitio, salvo los libros para descargar: su licencia permite compartirlos y el PDF se abre en Google Drive. Las portadas son ilustraciones nuestras, no las originales. Revisado el ${corta(lectDia)}.</p></div>`});
// Buscador: reúne todo lo publicado. Novedades, GitHub y videos aparecen al escribir o al elegir su filtro.
const GITS=git.flatMap(d=>d.items.map(g=>({...g,f:d.fecha}))),BREV=brev.flatMap(d=>d.items.map(b=>({...b,f:d.fecha})));
const cont={noticias:'Noticias',legislacion:'Legislación',ciberseguridad:'Ciberseguridad',novedades:'Novedades IA',aprender:'Aprender',herramientas:'Herramientas',videos:'Videos'},enc1=x=>x.replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/[*`]/g,'');
pagina({ruta:'archivo/',actual:'archivo',titulo:'Buscador y archivo',desc:'Busca en todo lo publicado en Téngase presente.',
cuerpo:cabeza('Buscar','Noticias, leyes, novedades, guías, herramientas y videos en un solo lugar.','../','','',`<div class="busca"><input id="q" type="search" placeholder="Por ejemplo: contraseñas" aria-label="Buscar en todo el sitio"></div><div class="filtro" role="group" aria-label="Sección">${[['','Todo'],...Object.entries(cont)].map(([k,v])=>`<button type="button" data-s="${k}" aria-pressed="${!k}">${v}</button>`).join('')}</div>`)+`<div class="in band corta"><p class="sutil" id="qn" role="status"></p>
${posts.map(p=>fila(GRUPO[p.seccion]||p.seccion,R1+p.ruta,p.titulo,p.bajada,`${SEC[p.seccion]}<br>${corta(p.fecha)}`,p.presente+' '+(p.quien||'')+' '+p.cuerpo,'',p.ruta)).join('')}
${leyes.map(l=>fila('legislacion','../legislacion/#'+ancla(l.nombre),l.nombre,enc1(l.texto[0]),`${esc(l.pais)}<br>${esc(l.estado)}`,l.texto[1],1,l.nombre)).join('')}
${CIB.map(c=>fila('ciberseguridad','../ciberseguridad/#'+ancla(c.t),c.t,c.resumen,`Ciberseguridad<br>${corta(c.fecha)}`,c.hacer+' '+c.tipo,1,c.t)).join('')}
${tomos.map(l=>fila('aprender',l.url,l.titulo,l.texto,'Lectura<br>'+esc(l.tema),l.autor+' '+l.idioma,1,'book-open')).join('')}
${glos.flatMap(g=>g.i.map(([t,d,e])=>fila('aprender','../diccionario/#'+ancla(t),t,d,'Diccionario<br>'+esc(g.t),e,1,'g:'+t))).join('')}
${seg.flatMap(g=>g.i.map(([n,u,q,x])=>fila('novedades',u,n,x,'A quién seguir<br>'+esc(g.t),q,1,'users'))).join('')}
${nov.flatMap(d=>d.items.map(n=>fila('novedades','../novedades/#'+idx(n),n.tema+': '+n.quien,enc1(n.texto[0]),`Novedades IA<br>${corta(d.fecha)}`,n.texto.slice(1).join(' '),1,n.url))).join('')}
${vids.flatMap(d=>d.items.map(v=>fila('videos','../videos/#v-'+v.id,v.titulo,enc1(v.texto[0]),`Video<br>${esc(v.canal)}`,v.texto.slice(1).join(' '),1,v.id))).join('')}
${GITS.map(g=>fila('herramientas','../github/#'+ancla(g.nombre),g.nombre,enc1(g.texto[0]),`GitHub<br>${corta(g.f)}`,g.dato+' '+g.texto.slice(1).join(' '),1,g.url)).join('')}
${BREV.map(b=>fila('noticias',b.url,b.tema+': '+b.medio,b.texto,`En breve<br>${corta(b.dia)}`,'',1,b.url)).join('')}
${cambios.map(c=>fila('legislacion',c.fu,leyP(c),c.que,`Cambio de ley<br>${corta(c.f)}`,c.fn,1,c.ley)).join('')}
${bib.flatMap(t=>t.items.map(g=>fila('herramientas',g.url,g.nombre,g.texto,`GitHub<br>${esc(t.tema)}`,'',1,'b:'+g.url))).join('')}
<section class="dia edis"><h2>Ediciones por día</h2><p class="ir"><a href="../historial/">Ver el historial completo por fecha</a></p><div class="tres">${fechas.map(f=>{const u=reciente('noticias',f,1)[0];return`<article class="nota"><a href="../ediciones/${f}/"><span class="marco">${ilu(u,R1)}</span><div><h3>${larga(f)}</h3><p>${esc(u.titulo)}</p></div></a></article>`}).join('')}</div></section></div>`});
pagina({ruta:'acerca/',titulo:'Quién escribe y cómo',desc:'El criterio editorial de Téngase presente.',cuerpo:cabeza('Quién escribe y cómo','Un portal independiente para entender la inteligencia artificial y usarla mejor.')+`<div class="in cuerpo"><article class="prosa">${md(readFileSync('acerca.md','utf8'))}</article></div>`});
pagina({ruta:'privacidad/',titulo:'Privacidad y publicidad',desc:'Qué información circula cuando visitas Téngase presente, cómo funciona la publicidad de Google y cómo evitar los anuncios personalizados.',cuerpo:cabeza('Privacidad y publicidad','Qué información circula cuando visitas el sitio y qué puedes decidir tú.')+`<div class="in cuerpo"><article class="prosa">${md(readFileSync('privacidad.md','utf8'))}</article></div>`});
// Misceláneos: se alternan los blogs, primero lo más reciente de cada uno.
const misc=[0,1,2,3,4].flatMap(i=>MIS.flatMap((b,k)=>b.items[i]?[{rot:b.t,dato:corta(b.items[i].fecha),t:b.items[i].t,b:b.items[i].texto,u:b.items[i].url,tema:b.items[i].tema,v:(i+k)%3,boton:'Leer en el blog'}]:[]));
pagina({ruta:'miscelaneos/',actual:'miscelaneos',titulo:'Misceláneos: lo último de los otros blogs',desc:'Arte, astronomía, arquitectura, ciencia, medicina y música: las publicaciones más recientes de los otros blogs de Leugim Figueroa.',
cuerpo:cabeza('Misceláneos','Arte, astronomía, arquitectura, ciencia y música: lo más reciente de los otros blogs de Leugim.')+carro(misc,R1,'Lo último de los blogs','<a href="#blogs">Ver por blog</a>')+`<section class="band" id="blogs"><div class="in">${enc('Blog por blog')}<div class="blogs">${MIS.map(b=>`<section><h3><a href="${R1}${b.ruta}">${esc(b.t)}</a></h3><p>${esc(b.de)}</p><ul>${b.items.slice(0,5).map(x=>`<li>${ico('m:'+x.url)}<div><a href="${esc(x.url)}">${esc(x.t)}</a><span>${corta(x.fecha)}</span></div></li>`).join('')}</ul><p class="ir"><a href="${R1}${b.ruta}">Ver las ${b.items.length} últimas</a></p></section>`).join('')}</div><p class="aviso">Cada publicación se abre en el blog original. Las publicaciones conservan su fecha y pueden tener datos antiguos. Las de salud no reemplazan la consulta con un médico. Revisado el ${corta(misDia)}.</p></div></section>`});
// Imagen opcional debajo del texto, solo de uso libre y siempre con su origen a la vista.
const obra=o=>o?.tema?`<figure class="obra">${imagen(o.tema,o.v,'../../')}</figure>`:o?`<figure class="obra"><img src="../../img/blogs/${o.f}" alt="${esc(o.alt)}" width="1080" height="720" loading="lazy"><figcaption><a href="${esc(o.u)}">${esc(o.cred)}</a>. ${o.lu?`<a href="${esc(o.lu)}">${esc(o.lic)}</a>`:esc(o.lic)}.</figcaption></figure>`:'';
for(const b of MIS)pagina({ruta:b.ruta,actual:'miscelaneos',titulo:b.t+': últimas publicaciones',desc:`Las ${b.items.length} publicaciones más recientes de ${b.t}, el blog de Leugim Figueroa sobre ${b.de[0].toLowerCase()+b.de.slice(1)}.`,
cuerpo:cabeza(esc(b.t),`${esc(b.de)}. Las ${b.items.length} publicaciones más recientes del blog.`,'../../','miscelaneos',b.ruta.slice(0,-1),`<p class="ir"><a href="${esc(b.url)}">Ir al blog completo</a></p>`)+`<div class="in band corta"><section class="dia"><h2>Últimas publicaciones</h2><div class="muro">${b.items.map(x=>`<article class="nov repo"><p class="tema">${ico('m:'+x.url,'../../')}${larga(x.fecha).replace(/^[^,]+, /,'')}</p><h3><a href="${esc(x.url)}">${esc(x.t)}</a></h3><p class="dice">${esc(x.texto)}</p>${obra(x.obra)}</article>`).join('')}</div></section><p class="aviso">${b.aviso?esc(b.aviso)+' ':''}Cada título abre la publicación en el blog original. Conservan su fecha y pueden tener datos antiguos. Las imágenes ilustran el tema: son de uso libre o del propio sitio, y no siempre muestran la obra o el lugar del que habla la publicación. Revisado el ${corta(misDia)}.</p></div>`});
// Ciberseguridad: carrusel, artículos con su consejo y sus fuentes, y al costado lo que conviene saber.
const cibP=posts.filter(p=>p.tema==='seguridad'&&p.seccion==='noticias'||cibTam.some(x=>p.ruta.endsWith('/'+x+'/'))).slice(0,6),cibC=de('cursos').filter(p=>p.tema==='seguridad');
pagina({ruta:'ciberseguridad/',actual:'ciberseguridad',titulo:'Ciberseguridad e inteligencia artificial: ataques, agentes y cómo protegerte',desc:'Artículos recientes sobre seguridad de la IA, agentes e inyección de instrucciones, resumidos en español, con fuentes y un consejo práctico.',
cuerpo:cabeza('Ciberseguridad','Seguridad de la IA, agentes e inyección de instrucciones: qué pasó y qué puedes hacer tú.',R1,'','',`<p class="rev">Revisado el ${corta(cibDia)}</p>`)+carro(CIB.map((c,i)=>({rot:c.tipo,dato:corta(c.fecha),t:c.t,b:frases(c.resumen)[0],u:'ciberseguridad/#'+ancla(c.t),tema:c.tema,v:i%3,boton:'Leer el resumen'})),R1,'Lo último en ciberseguridad','<a href="#articulos">Ver todos los artículos</a>')+`<div class="in band corta leyp" id="articulos"><div>${CIB.map(c=>`<article class="ley larga" id="${ancla(c.t)}"><p class="donde">${ico(c.t)}${corta(c.fecha)}<b>${esc(c.tipo)}</b></p><h2>${esc(c.t)}</h2><p>${esc(c.resumen)}</p><p class="tu"><span>Qué puedes hacer</span>${esc(c.hacer)}</p><p class="fu">Fuentes: ${c.fu.map(([n,u])=>`<a href="${esc(u)}">${esc(n)}</a>`).join('; ')}</p></article>`).join('')}</div>
<aside class="lado"><div class="fijo"><h2>Qué es la inyección de instrucciones</h2><p>Es una orden escondida en algo que la IA lee: una web, un correo, un archivo o una imagen. La IA no distingue bien entre un dato y una orden, y puede obedecerla.</p><p>El centro de ciberseguridad británico cree que quizás nunca se resuelva del todo. Por eso conviene limitar lo que un agente puede hacer.</p><p class="aviso">Fuentes: <a href="https://www.ncsc.gov.uk/blog-post/prompt-injection-is-not-sql-injection">NCSC, en inglés</a>; <a href="https://www.flu-project.com/2026/12/prompt-injection-ejemplos-defensa.html">Flu Project, con ejemplos y defensas</a>.</p></div></aside></div>
${cibC.length?`<section class="band tenue"><div class="in">${enc('Para aprender más',R1+'cursos/','Todos los cursos')}${cibC.map(p=>curso(p,R1)).join('')}</div></section>`:''}
${cibP.length?`<section class="band"><div class="in">${enc('También en Téngase presente')}<div class="tres">${cibP.map(p=>nota(p,R1)).join('')}</div>${verHist('ciberseguridad')}</div></section>`:''}`});
// Historial: todo lo publicado, día por día. Se arma con los archivos de contenido/, que nunca se borran.
const HIS=[...posts.map(p=>({f:p.fecha,s:GRUPO[p.seccion]||p.seccion,e:SEC[p.seccion],u:R1+p.ruta,t:p.titulo,b:p.bajada,k:p.ruta})),
...BREV.map(b=>({f:b.f,s:'noticias',e:'En breve',u:b.url,t:b.tema+': '+b.medio,b:b.texto,k:b.url})),
...nov.flatMap(d=>d.items.map(n=>({f:d.fecha,s:'novedades',e:'Novedades IA',u:'../novedades/#'+idx(n),t:n.tema+': '+n.quien,b:enc1(n.texto[0]),k:n.url}))),
...CIB.map(c=>({f:c.publicado,s:'ciberseguridad',e:'Ciberseguridad',u:'../ciberseguridad/#'+ancla(c.t),t:c.t,b:frases(c.resumen)[0],k:c.t})),
...cambios.map(c=>({f:c.f,s:'legislacion',e:'Cambio de ley',u:c.fu,t:leyP(c),b:c.que,k:c.ley})),
...GITS.map(g=>({f:g.f,s:'herramientas',e:'GitHub',u:'../github/#'+ancla(g.nombre),t:g.nombre,b:enc1(g.texto[0]),k:g.url})),
...vids.flatMap(d=>d.items.map(v=>({f:d.fecha,s:'videos',e:'Video de '+v.canal,u:'../videos/#v-'+v.id,t:v.titulo,b:enc1(v.texto[0]),k:v.id})))];
const hd=[...new Set(HIS.map(x=>x.f))].sort().reverse(),hm=[...new Set(hd.map(f=>f.slice(0,7)))],orden=Object.keys(cont);
pagina({ruta:'historial/',actual:'archivo',titulo:'Historial: todo lo publicado, día por día',desc:'Noticias, novedades, cambios de leyes, guías, herramientas, proyectos y videos publicados en Téngase presente, ordenados por fecha.',
cuerpo:cabeza('Historial','Todo lo publicado, día por día. Nada se borra cuando llega contenido nuevo.','../','','',`<div class="filtro" role="group" aria-label="Sección">${[['','Todo'],...Object.entries(cont)].map(([k,v])=>`<button type="button" data-s="${k}" aria-pressed="${!k}">${v}</button>`).join('')}</div><p class="mes"><label for="hm">Mes</label><select id="hm"><option value="">Todos</option>${hm.map(m=>`<option value="${m}">${cuando(m)}</option>`).join('')}</select></p>`)+`<div class="in band corta"><p class="sutil" id="hn" role="status"></p>${hd.map(f=>`<section class="dia hdia" data-m="${f.slice(0,7)}"><h2>${larga(f)}</h2>${fechas.includes(f)?`<p class="ir"><a href="../ediciones/${f}/">Ver la edición completa</a></p>`:''}${HIS.filter(x=>x.f===f).sort((a,b)=>orden.indexOf(a.s)-orden.indexOf(b.s)).map(x=>fila(x.s,x.u,x.t,x.b,esc(x.e),'','',x.k)).join('')}</section>`).join('')}<p class="aviso">Los cambios de leyes aparecen en la fecha en que ocurrieron. Lo demás, en el día en que se publicó aquí.</p></div>`});
// Extras
escribe('feed.xml',`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>Téngase presente</title><link>${URL_}/</link><description>Inteligencia artificial, explicada cada día.</description><language>es-cl</language>
${posts.slice(0,30).map(p=>`<item><title>${esc(p.titulo)}</title><link>${URL_}/${p.ruta}</link><guid>${URL_}/${p.ruta}</guid><pubDate>${new Date(p.fecha+'T12:00:00Z').toUTCString()}</pubDate><category>${SEC[p.seccion]}</category><description>${esc(p.bajada+' '+p.presente)}</description></item>`).join('\n')}
</channel></rss>
`);
escribe('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${[...new Set(['',...MENU.map(m=>m[0]),...Object.values(SUB).flat().map(s=>s[0]),'archivo/','historial/','acerca/','privacidad/','miscelaneos/',...posts.map(p=>p.ruta),...fechas.map(f=>`ediciones/${f}/`)])].map(u=>`<url><loc>${URL_}/${u}</loc></url>`).join('')}</urlset>
`);
// Autoriza a Google a vender los anuncios de este sitio.
escribe('ads.txt',`google.com, ${ADS.replace('ca-','')}, DIRECT, f08c47fec0942fa0\n`);
escribe('robots.txt',`User-agent: *\nAllow: /\nSitemap: ${URL_}/sitemap.xml\n`);
escribe('icono.svg',MARCA.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ').replace(' aria-hidden="true"','')+'\n');
escribe('404.html',`<!DOCTYPE html><html lang="es-CL"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Página no encontrada</title><link rel="stylesheet" href="/estilo.css?v=${VER('estilo.css')}"><body><section class="heroe" style="min-height:100vh"><div class="in"><div><h1>No encontramos esa página</h1><p>Puede que la dirección haya cambiado.</p><div class="acc"><a class="boton lleno" href="/">Ir a la portada</a><a class="boton suave" href="/archivo/">Buscar</a></div></div></div></section></body></html>\n`);
if(SAL==='.')guarda();
if(SAL!=='.'){for(const f of['estilo.css','sitio.js','iconos.svg'])copyFileSync(f,join(SAL,f));cpSync('fuentes',join(SAL,'fuentes'),{recursive:true});cpSync('img/tema',join(SAL,'img/tema'),{recursive:true})}
console.log(`${posts.length} publicaciones, ${leyes.length} leyes, ${fechas.length} ediciones. Última: ${hoy}`);
