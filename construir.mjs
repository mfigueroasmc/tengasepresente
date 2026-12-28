import{createHash}from'node:crypto';
// Genera el sitio a partir de contenido/*.md. Uso: node construir.mjs [carpeta de salida]
import {readFileSync,writeFileSync,mkdirSync,readdirSync,copyFileSync,existsSync,rmSync} from 'node:fs';
import {join,dirname} from 'node:path';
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
  p.slug=f.replace(/^\d{4}-\d\d-\d\d-/,'').replace(/\.md$/,'');p.ruta=`${p.seccion}/${p.slug}/`;p.orden=+(p.orden||9);p.cuerpo=cuerpo.trim();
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
const dia=f=>new Date(f+'T12:00:00Z').getUTCDay();
const larga=f=>{const s=new Date(f+'T12:00:00Z').toLocaleDateString('es-CL',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});return s[0].toUpperCase()+s.slice(1)};
const corta=f=>new Date(f+'T12:00:00Z').toLocaleDateString('es-CL',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});

// La portada: una cordillera y un mar distintos para cada fecha.
function arte(f){
  let s=[...f].reduce((a,c)=>Math.imul(a^c.charCodeAt(0),16777619)>>>0,2166136261);
  const az=()=>((s=Math.imul(s^s>>>15,2246822507)>>>0,s=Math.imul(s^s>>>13,3266489909)>>>0,s^=s>>>16,s>>>0)/4294967296);
  const W=1600,H=560,r=x=>Math.round(x*10)/10;
  const cresta=(base,alto,n,dur)=>{const q=[];for(let i=0;i<=n;i++)q.push([i*W/n+(i&&i<n?(az()-.5)*W/n*.5:0),base-alto*(i%2?.45+az()*.55:az()*.42)]);
    let d=`M0 ${r(q[0][1])}`;for(let i=1;i<q.length;i++){const[a,b]=q[i-1],[c,e]=q[i],k=(c-a)*dur;d+=`C${r(a+k)} ${r(b)} ${r(c-k)} ${r(e)} ${r(c)} ${r(e)}`}return d};
  const sx=r(W*(.6+az()*.24)),sy=r(120+az()*46),R=r(74+az()*24),mar=440,id='a'+f.replace(/-/g,'');
  const capas=[cresta(300,170,7,.3),cresta(352,150,9,.36),cresta(410,120,8,.44)];
  const brillo=Array.from({length:7},(_,i)=>{const w=R*(1.9-i*.13)*(.55+az()*.6),x=sx-w/2+(az()-.5)*34;return`<rect x="${r(x)}" y="${mar+10+i*15}" width="${r(w)}" height="${r(4.6-i*.25)}" rx="2.3"/>`}).join('');
  const orilla=cresta(548,46,5,.45);
  return `<svg class="arte" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMaxYMax slice" aria-hidden="true"><defs>${[1,2,3].map(i=>`<linearGradient id="${id}${i}" x1="0" y1="0" x2="0" y2="1"><stop style="stop-color:var(--n${i})"/><stop offset="1" style="stop-color:color-mix(in srgb,var(--n${i}) ${[45,62,84][i-1]}%,var(--cielo2))"/></linearGradient>`).join('')}<linearGradient id="${id}m" x1="0" y1="0" x2="0" y2="1"><stop style="stop-color:var(--n2)"/><stop offset="1" style="stop-color:var(--n4)"/></linearGradient></defs><circle cx="${sx}" cy="${sy}" r="${r(R*1.75)}" style="fill:var(--astro);opacity:.13"/><circle cx="${sx}" cy="${sy}" r="${R}" style="fill:var(--astro)"/>${capas.map((d,i)=>`<path d="${d}V${H}H0z" fill="url(#${id}${i+1})"/>`).join('')}<path d="M0 ${mar}H${W}V${H}H0z" fill="url(#${id}m)"/><g style="fill:var(--astro);opacity:.6">${brillo}</g><path d="${orilla}V${H}H0z" style="fill:var(--n4)"/></svg>`;
}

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
const repo=g=>`<article class="nov repo"><p class="tema">${esc(g.dato)}</p><h3><a href="${esc(g.url)}">${esc(g.nombre)}</a></h3>${g.texto.map((x,i)=>`<p class="${i?'por':'dice'}">${linea(x)}</p>`).join('')}</article>`;
const video=v=>`<article class="video"><a class="ver" href="https://www.youtube.com/watch?v=${v.id}" data-v="${v.id}" aria-label="Ver: ${esc(v.titulo)}"><img src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt="" loading="lazy" width="480" height="270"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31"/><path d="M26 20l20 12-20 12z"/></svg><span>${v.dura}</span></a><h3 lang="${/^En inglés/.test(v.texto[0])?'en':'es'}">${esc(v.titulo)}</h3><p class="canal">${esc(v.canal)}, ${corta(v.fecha)}</p>${v.texto.map(x=>`<p class="por">${linea(x)}</p>`).join('')}</article>`;
const EXTRA=[['novedades/','Novedades IA','novedades'],['github/','GitHub','github'],['videos/','Videos','videos']];
const novedad=n=>`<article class="nov"><p class="tema">${esc(n.tema)}</p>${n.texto.map((x,i)=>i?`<p class="por">${linea(x)}</p>`:`<p class="serif">${linea(x)}</p>`).join('')}<p class="quien">${esc(n.quien)} <span class="sutil">${esc(n.cuenta)}, ${fx(n.url)}</span><br><a href="${esc(n.url)}">Ver la publicación en X</a>${n.fn?`<br>Contrastado con <a href="${esc(n.fu)}">${esc(n.fn)}</a>`:''}</p></article>`;
const de=(s,f)=>posts.filter(p=>p.seccion===s&&(!f||p.fecha===f));
const escribe=(r,t)=>{const f=join(SAL,r);mkdirSync(dirname(f),{recursive:true});writeFileSync(f,t)};

// Versión según el contenido, para que nadie vea estilos antiguos guardados en su navegador.
const VER=f=>createHash('sha256').update(readFileSync(f)).digest('hex').slice(0,8);
function pagina({ruta,titulo,desc,fecha=hoy,arriba='',cuerpo,actual,tipo='website'}){
  const R='../'.repeat(ruta.split('/').length-1)||'./',img=existsSync(`img/${fecha}.png`)?`img/${fecha}.png`:'';
  const nav=[...Object.entries(SEC).flatMap(([k,v])=>k==='noticias'?[[k+'/',v,k],...EXTRA]:[[k+'/',v,k]]),['archivo/','Buscar','archivo']].map(([u,t,k])=>`<a href="${R}${u}"${k===actual?' aria-current="page"':''}>${t}</a>`).join('');
  const cab=`<header class="in cab"><a class="marca" href="${R}">Téngase presente</a><nav aria-label="Secciones">${nav}</nav></header>`;
  escribe(ruta+'index.html',`<!DOCTYPE html>
<html lang="es-CL" class="d${dia(fecha)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${URL_}/${ruta}">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="${tipo}">
<meta property="og:url" content="${URL_}/${ruta}">${img?`
<meta property="og:image" content="${URL_}/${img}">
<meta name="twitter:card" content="summary_large_image">`:''}
<link rel="icon" href="${R}icono.svg" type="image/svg+xml">
<link rel="alternate" type="application/rss+xml" title="Téngase presente" href="${R}feed.xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,400;1,6..72,400&family=Schibsted+Grotesk:wght@400&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${R}estilo.css?v=${VER('estilo.css')}">
</head>
<body>
${arriba.replace('<!--cab-->',cab)}
<main>
${cuerpo}
</main>
<footer><div class="in">
<div><p class="marca">Téngase presente</p><p>Inteligencia artificial y tecnología, explicadas cada día para usarlas mejor. Desde Concepción, Chile.</p></div>
<ul>${Object.entries(SEC).map(([k,v])=>`<li><a href="${R}${k}/">${v}</a></li>${k==='noticias'?EXTRA.map(([u,t])=>`<li><a href="${R}${u}">${t}</a></li>`).join(''):''}`).join('')}</ul>
<ul><li><a href="${R}archivo/">Archivo y buscador</a></li><li><a href="${R}acerca/">Quién escribe y cómo</a></li><li><a href="${R}feed.xml">Suscripción RSS</a></li><li><a href="https://twitter.com/Leugimfigueroa">@Leugimfigueroa</a></li></ul>
</div></footer>
<script src="${R}sitio.js?v=${VER('sitio.js')}"></script>
</body>
</html>
`);
}
const item=(p,R,x='')=>`<article class="item"><a href="${R}${p.ruta}"><h3>${esc(p.titulo)}</h3><p>${esc(p.bajada)}</p>${x}</a></article>`;
const curso=(p,R)=>`<article class="curso"><a href="${R}${p.ruta}"><div><h3>${esc(p.titulo)}</h3><span class="q">${esc(p.quien)}</span></div><span>${esc(p.duracion)}</span><span>${esc(p.inicio)}</span><span class="costo">${esc(p.costo)}</span></a></article>`;
const tapa=(f,R)=>`<a class="tapa d${dia(f)}" href="${R}ediciones/${f}/"><span class="mini">${arte(f)}</span><b>${larga(f)}</b></a>`;

// Portada y ediciones
const reciente=(s,f,n)=>{const h=de(s,f);return(h.length?h:de(s).filter(p=>p.fecha<=f)).slice(0,n)};
function edicion(f,ruta){
  const R='../'.repeat(ruta.split('/').length-1)||'./',not=reciente('noticias',f,4),[uno,...otras]=not,ins=reciente('instructivos',f,3),cur=reciente('cursos',f,4),rec=reciente('recomendaciones',f,2),nd=nov.find(d=>d.fecha<=f),gd=git.find(d=>d.fecha<=f),vd=vids.find(d=>d.fecha<=f);
  const minuto=[...not,...ins.slice(0,1),...rec.slice(0,1)],pasos=ins[0]?.cuerpo.match(/^\d+\. .+$/gm)?.slice(0,5)||[];
  const flecha=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  pagina({ruta,fecha:f,titulo:ruta?`Edición del ${corta(f)}`:'Téngase presente: inteligencia artificial y tecnología, cada día',desc:'Noticias de inteligencia artificial y tecnología, instructivos, cursos y recomendaciones, cada día y en simple.',
  arriba:`<div class="port">${arte(f)}<!--cab--><div class="in"><div class="txt"><p class="fecha">${larga(f)}</p><h1><a href="${R}${uno.ruta}">${esc(uno.titulo)}</a></h1><p class="baj">${esc(uno.bajada)}</p></div></div></div>`,
  cuerpo:`<section class="min" aria-labelledby="m"><div class="in"><div class="t"><h2 id="m">El día en un minuto</h2><div class="ctl"><button type="button" id="ant" aria-label="Anterior">${flecha('M15 5l-7 7 7 7')}</button><button type="button" id="sig" aria-label="Siguiente">${flecha('M9 5l7 7-7 7')}</button></div></div>
<ul class="pista" tabindex="0" aria-label="Ideas clave de la edición">${minuto.map(p=>`<li><p class="serif">${esc(p.presente)}</p><a href="${R}${p.ruta}">${esc(p.seccion==='noticias'?'Leer la noticia':p.seccion==='instructivos'?'Ver los pasos':'Ver la recomendación')}</a></li>`).join('')}</ul></div></section>
${otras.length?`<section class="band"><div class="in"><div class="enc"><h2>Noticias</h2><a href="${R}noticias/">Todas las noticias</a></div><div class="tres">${otras.map(p=>item(p,R)).join('')}</div></div></section>`:''}
${nd?`<section class="band reco"><div class="in"><div class="enc"><h2>Novedades IA</h2><a href="${R}novedades/">Todas las novedades</a></div><div class="tres">${nd.items.slice(0,3).map(novedad).join('')}</div></div></section>`:''}
${ins.length?`<section class="band hacer"><div class="in"><div class="enc"><h2>Para hacer hoy</h2><a href="${R}instructivos/">Todos los instructivos</a></div><div class="g"><div class="guia"><h3>${esc(ins[0].titulo)}</h3><ol>${pasos.map(x=>`<li><span>${linea(x.replace(/^\d+\. /,'').match(/^.+?[.:](?=\s|$)/)?.[0]??x)}</span></li>`).join('')}</ol><a class="boton lleno" href="${R}${ins[0].ruta}">Abrir el instructivo</a></div><div class="otras">${ins.slice(1).map(p=>item(p,R,p.tiempo?`<span class="meta">${esc(p.tiempo)}</span>`:'')).join('')}</div></div></div></section>`:''}
${vd?`<section class="band"><div class="in"><div class="enc"><h2>Videos</h2><a href="${R}videos/">Todos los videos</a></div><div class="tres">${vd.items.slice(0,3).map(video).join('')}</div></div></section>`:''}
${gd?`<section class="band reco"><div class="in"><div class="enc"><h2>Código abierto en GitHub</h2><a href="${R}github/">Todos los proyectos</a></div><div class="tres">${['novedad','proyecto','proyecto'].map((t,i,a)=>gd.items.filter(g=>g.tipo===t)[a.slice(0,i).filter(x=>x===t).length]).filter(Boolean).map(repo).join('')}</div></div></section>`:''}
${cur.length?`<section class="band reco"><div class="in"><div class="enc"><h2>Cursos que valen la pena</h2><a href="${R}cursos/">Todos los cursos</a></div>${cur.map(p=>curso(p,R)).join('')}</div></section>`:''}
${rec.length?`<section class="band reco"><div class="in"><div class="enc"><h2>Recomendamos</h2><a href="${R}recomendaciones/">Todas las recomendaciones</a></div><div class="dos">${rec.map(p=>item(p,R,`<p class="pres"><mark>${esc(p.presente)}</mark></p>`)).join('')}</div></div></section>`:''}
${!ruta&&fechas.length>1?`<section class="band reco"><div class="in"><div class="enc"><h2>Ediciones anteriores</h2><a href="${R}archivo/">Ir al archivo</a></div><div class="tapas">${fechas.slice(1,5).map(x=>tapa(x,R)).join('')}</div></div></section>`:''}`});
}
// Limpia lo generado antes
for(const d of['novedades','github','videos',...Object.keys(SEC),'ediciones','archivo','acerca'])rmSync(join(SAL,d),{recursive:true,force:true});
edicion(hoy,'');for(const f of fechas)edicion(f,`ediciones/${f}/`);

// Publicaciones
for(const p of posts){
  const R='../../',mas=posts.filter(x=>x!==p&&x.seccion===p.seccion).slice(0,3),ot=mas.length?mas:posts.filter(x=>x!==p).slice(0,3);
  const ficha=[['Quién lo dicta',p.quien],['Sirve para',p.sirve],['Duración',p.duracion],['Inicio',p.inicio],['Costo',p.costo],['Tiempo',p.tiempo],['Nivel',p.nivel]].filter(x=>x[1]);
  pagina({ruta:p.ruta,fecha:p.fecha,actual:p.seccion,tipo:'article',titulo:p.titulo,desc:p.bajada,
  arriba:`<div class="cabart"><!--cab--><div class="in"><div class="txt"><p>${SEC[p.seccion]}, ${corta(p.fecha)}</p><h1>${esc(p.titulo)}</h1><p class="baj">${esc(p.bajada)}</p></div></div></div>`,
  cuerpo:`<div class="in cuerpo"><article class="prosa"><p class="presente"><span>Téngase presente</span><mark>${esc(p.presente)}</mark></p>
${md(p.cuerpo)}
${p.enlace?`<p><a class="boton lleno" style="font-family:'Schibsted Grotesk',system-ui,sans-serif;font-size:17px" href="${esc(p.enlace)}">${p.seccion==='cursos'?'Ir al curso':'Ir al sitio oficial'}</a></p>`:''}</article>
<aside class="lado">${ficha.length?`<dl class="ficha">${ficha.map(([a,b])=>`<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`:''}${p.fuentes.length?`<div><h2>Fuentes</h2><ul>${p.fuentes.map(([n,u])=>`<li><a href="${esc(u)}">${esc(n)}</a></li>`).join('')}</ul></div>`:''}</aside></div>
<section class="band sigue"><div class="in"><div class="enc"><h2>Sigue leyendo</h2></div><div class="tres">${ot.map(x=>item(x,R)).join('')}</div></div></section>`});
}
// Secciones
const BAJ={noticias:'Inteligencia artificial, modelos, chips y tecnología, en Chile y el mundo: qué cambió y por qué te afecta.',instructivos:'Pasos cortos y textos listos para copiar.',cursos:'Formación revisada: qué enseña, cuánto toma y cuánto cuesta.',recomendaciones:'Herramientas útiles, con sus límites a la vista.'};
const cabeza=(t,b,x='')=>`<div class="cabart"><!--cab--><div class="in"><div class="txt"><h1>${t}</h1><p class="baj">${b}</p>${x}</div></div></div>`;
const fila=(p,R)=>`<article class="fila" data-s="${p.seccion}" data-t="${esc([p.titulo,p.bajada,p.presente,p.quien,SEC[p.seccion],p.cuerpo].join(' ').replace(/\s+/g,' '))}"><a href="${R}${p.ruta}"><h3>${esc(p.titulo)}</h3><p>${esc(p.bajada)}</p></a><span class="m">${SEC[p.seccion]}<br>${corta(p.fecha)}</span></article>`;
for(const [k,v]of Object.entries(SEC)){const l=de(k);pagina({ruta:k+'/',actual:k,titulo:`${v} de inteligencia artificial y tecnología`,desc:BAJ[k],arriba:cabeza(v,BAJ[k]),cuerpo:`<div class="in band">${k==='cursos'?l.map(p=>curso(p,'../')).join(''):l.map(p=>fila(p,'../')).join('')}</div>`})}
pagina({ruta:'novedades/',actual:'novedades',titulo:'Novedades IA',desc:'Lo que se comenta en X sobre inteligencia artificial, modelos, chips y tecnología, resumido en español.',arriba:cabeza('Novedades IA','Lo que se comenta en X sobre inteligencia artificial, modelos, chips y tecnología, resumido en español.'),
cuerpo:`<div class="in band">${nov.map(d=>`<section class="dia"><h2>${larga(d.fecha)}</h2><div class="muro">${d.items.map(novedad).join('')}</div></section>`).join('')||'<p>Aún no hay novedades publicadas.</p>'}<p class="sutil" style="margin-top:44px;max-width:62ch">Resumimos en español lo que publica cada persona, con enlace al original. Son opiniones de sus autores: solo verificamos las que indican con qué se contrastaron, ni significan un respaldo a este sitio.</p></div>`});
pagina({ruta:'github/',actual:'github',titulo:'Código abierto en GitHub',desc:'Versiones nuevas, proyectos y sitios de código abierto sobre inteligencia artificial.',arriba:cabeza('Código abierto en GitHub','Versiones nuevas, proyectos y sitios de inteligencia artificial que puedes usar, revisar y mejorar.',nb?`<p class="ir"><a href="#biblioteca">Ir a la biblioteca de ${nb} proyectos y sitios</a></p>`:''),
cuerpo:`<div class="in band">${Object.entries(TIPO).map(([k,v])=>{const l=git.flatMap(d=>d.items).filter(g=>g.tipo===k),u=l.filter((g,i)=>l.findIndex(x=>x.nombre===g.nombre)===i);return u.length?`<section class="dia"><h2>${v}</h2><div class="muro">${u.map(repo).join('')}</div></section>`:''}).join('')}${nb?`<section class="dia bib" id="biblioteca"><h2>Biblioteca</h2><p class="sutil">${nb} proyectos y sitios que Leugim guarda en sus marcadores. Busca por nombre o por lo que necesitas hacer.</p><div class="busca"><input id="b" type="search" placeholder="Por ejemplo: reuniones" aria-label="Buscar en la biblioteca"><select id="bt" aria-label="Tema"><option value="">Todos los temas</option>${bib.map((t,i)=>`<option value="${i}">${esc(t.tema)} (${t.items.length})</option>`).join('')}</select></div><p class="sutil" id="bn" role="status"></p>${bib.map((t,i)=>`<section class="tem" data-i="${i}"><h3>${esc(t.tema)}</h3><ul>${t.items.map(g=>`<li><a href="${esc(g.url)}">${esc(g.nombre)}</a><p>${esc(g.texto)}</p><small>${esc(g.dato)}</small></li>`).join('')}</ul></section>`).join('')}<p class="sutil">Datos de GitHub revisados el ${corta(bibDia)}. Cada descripción resume lo que declara el proyecto; no están probados uno por uno.</p></section>`:''}<p class="sutil" style="margin-top:44px;max-width:62ch">Las cifras de estrellas son del día en que se publicó cada ficha. Antes de instalar algo, revisa quién lo mantiene, su licencia y los permisos que pide.</p></div>`});
pagina({ruta:'videos/',actual:'videos',titulo:'Videos de inteligencia artificial',desc:'Videos elegidos de creadores que explican inteligencia artificial, con una nota sobre qué aporta cada uno.',arriba:cabeza('Videos','Una selección de creadores que explican inteligencia artificial, con una nota sobre qué aporta cada video.'),
cuerpo:`<div class="in band">${vids.map(d=>`<section class="dia"><h2>${larga(d.fecha)}</h2><div class="tres">${d.items.map(video).join('')}</div></section>`).join('')}${canales.length?`<section class="dia"><h2>Los canales</h2><ul class="canales">${canales.map(([n,h])=>`<li><a href="https://www.youtube.com/${esc(h)}">${esc(n)}</a></li>`).join('')}</ul></section>`:''}<p class="sutil" style="margin-top:44px;max-width:62ch">Los videos pertenecen a sus autores. Las miniaturas y la reproducción se cargan desde YouTube. Aparecer aquí no es un acuerdo comercial con el canal.</p></div>`});
pagina({ruta:'archivo/',actual:'archivo',titulo:'Archivo y buscador',desc:'Todo lo publicado en Téngase presente.',arriba:cabeza('Todo lo publicado','Busca por tema o elige una sección.'),
cuerpo:`<div class="in band" style="padding-top:12px"><div class="busca"><input id="q" type="search" placeholder="Por ejemplo: contraseñas" aria-label="Buscar en el archivo">${[['','Todo'],...Object.entries(SEC)].map(([k,v])=>`<button type="button" data-s="${k}" aria-pressed="${!k}">${v}</button>`).join('')}</div>${posts.map(p=>fila(p,'../')).join('')}<p id="nada" hidden style="padding:28px 0">No hay publicaciones con esas palabras. Prueba con una más corta.</p><div class="enc" style="margin-top:64px"><h2>Por edición</h2></div><div class="tapas">${fechas.map(f=>tapa(f,'../')).join('')}</div></div>`});
pagina({ruta:'acerca/',titulo:'Quién escribe y cómo',desc:'El criterio editorial de Téngase presente.',arriba:cabeza('Quién escribe y cómo','Un portal independiente para entender la inteligencia artificial y usarla mejor.'),
cuerpo:`<div class="in cuerpo"><article class="prosa">${md(readFileSync('acerca.md','utf8'))}</article></div>`});
// Extras
const lim=posts.slice(0,30);
escribe('feed.xml',`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>Téngase presente</title><link>${URL_}/</link><description>Inteligencia artificial, explicada cada día.</description><language>es-cl</language>
${lim.map(p=>`<item><title>${esc(p.titulo)}</title><link>${URL_}/${p.ruta}</link><guid>${URL_}/${p.ruta}</guid><pubDate>${new Date(p.fecha+'T12:00:00Z').toUTCString()}</pubDate><category>${SEC[p.seccion]}</category><description>${esc(p.bajada+' '+p.presente)}</description></item>`).join('\n')}
</channel></rss>
`);
escribe('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['',...Object.keys(SEC).map(k=>k+'/'),...EXTRA.map(e=>e[0]),'archivo/','acerca/',...posts.map(p=>p.ruta),...fechas.map(f=>`ediciones/${f}/`)].map(u=>`<url><loc>${URL_}/${u}</loc></url>`).join('')}</urlset>
`);
escribe('robots.txt',`User-agent: *\nAllow: /\nSitemap: ${URL_}/sitemap.xml\n`);
escribe('icono.svg','<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#d9e5ff"/><circle cx="20" cy="12" r="5.5" fill="#ff6a55"/><path d="M0 22c6-8 9-7 14-2s10 1 18-3v7q0 8-8 8H8q-8 0-8-8z" fill="#2746b8"/></svg>\n');
escribe('404.html',`<!DOCTYPE html><html lang="es-CL" class="d${dia(hoy)}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Página no encontrada</title><link rel="stylesheet" href="/estilo.css"><body><div class="cabart" style="min-height:100vh"><div class="in"><div class="txt"><h1>No encontramos esa página</h1><p class="baj">Puede que la dirección haya cambiado. <a href="/">Ve a la edición de hoy</a> o <a href="/archivo/">busca en el archivo</a>.</p></div></div></div></body></html>\n`);
if(SAL!=='.'){for(const f of['estilo.css','sitio.js'])copyFileSync(f,join(SAL,f))}
console.log(`${posts.length} publicaciones, ${fechas.length} ediciones. Última: ${hoy}`);
