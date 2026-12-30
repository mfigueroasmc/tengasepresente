// Comportamiento de las páginas. Todo se puede leer sin JavaScript.
const QUIETO=matchMedia('(prefers-reduced-motion:reduce)');let vigia;
// La cabecera muestra su línea al bajar.
{let p=0;const al=()=>{p=0;document.documentElement.classList.toggle('baja',scrollY>6);};addEventListener('scroll',()=>{if(!p)p=requestAnimationFrame(al)},{passive:true})}
addEventListener('pageshow',e=>{if(e.persisted)document.querySelectorAll('.ilu').forEach(i=>i.style.viewTransitionName='')});
addEventListener('click',e=>{const m=document.querySelector('.mas');if(m?.open&&!m.contains(e.target))m.open=false});
function iniciar(){
  const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
  const plano=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),par=new URLSearchParams(window.consulta??location.search);
  const copiar=async(b,t,ok,mal)=>{const antes=b.textContent;try{await navigator.clipboard.writeText(t);b.textContent=ok}catch{b.textContent=mal}setTimeout(()=>b.textContent=antes,2500)};
  $$('.copia').forEach(c=>{const b=$('button',c);b.onclick=()=>copiar(b,$('pre',c).textContent,'Copiado','Selecciona el texto y cópialo a mano')});
  // En pantallas angostas, la pestaña actual queda a la vista.
  const pes=$('.sub [aria-current]');if(pes)pes.parentNode.scrollLeft=pes.offsetLeft-pes.parentNode.offsetLeft-16;
  $$('[data-copia]').forEach(b=>b.onclick=()=>copiar(b,b.dataset.copia,'Enlace copiado','No se pudo copiar'));
  // Misceláneos: se cierra al hacer clic fuera, al salir con el teclado o con Escape.
  const mas=$('.mas');mas.addEventListener('focusout',e=>{if(e.relatedTarget&&!mas.contains(e.relatedTarget))mas.open=false});mas.addEventListener('keydown',e=>{if(e.key==='Escape'&&mas.open){e.preventDefault();e.stopPropagation();mas.open=false;$('summary',mas).focus()}});
  $$('#menu a').forEach(a=>a.addEventListener('click',()=>{try{$('#menu').hidePopover()}catch{}}));
  // En el sitio publicado el video se reproduce en la misma página; en otro lugar, el enlace abre YouTube.
  if(/(^|\.)tengasepresente\.com$/.test(location.hostname))$$('.ver').forEach(a=>a.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();
    const f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+a.dataset.v+'?autoplay=1';f.title=a.getAttribute('aria-label');f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';
    const d=document.createElement('div');d.className='ver';d.append(f);a.replaceWith(d);f.focus()});
  $$('.ver img').forEach(i=>{const x=()=>i.remove();if(i.complete&&!i.naturalWidth)x();else i.onerror=x});
  const elige=(g,b)=>$$('button',g).forEach(o=>o.setAttribute('aria-pressed',o===b));
  const palabras=t=>plano(t).split(/\s+/).filter(Boolean),cuenta=n=>n===1?'1 resultado':n+' resultados';
  // Biblioteca de GitHub
  const b=$('#b');
  if(b){
    const t=$('#bt');
    const ver=()=>{const p=palabras(b.value);let n=0;
      $$('.tem').forEach(s=>{let k=0;const h=plano($('h3',s).textContent);$$('li',s).forEach(l=>{const x=h+' '+plano(l.textContent),ok=(!t.value||t.value===s.dataset.i)&&p.every(w=>x.includes(w));l.hidden=!ok;k+=ok});s.hidden=!k;n+=k});
      $('#bn').textContent=!p.length&&!t.value?'':n?cuenta(n):'Nada con esas palabras. Prueba con una más corta o con todos los temas.'};
    b.value=par.get('q')||'';t.value=par.get('tema')||'';b.oninput=ver;t.onchange=ver;ver();
    if(b.value||t.value)$('#biblioteca').scrollIntoView();
  }
  // Buscador general
  const q=$('#q');
  if(q){
    let sec='';const g=$('.filtro');
    const ver=()=>{const p=palabras(q.value);let n=0;$$('.fila').forEach(f=>{const t=plano(f.dataset.t),ok=(!sec||f.dataset.s===sec)&&p.every(x=>t.includes(x))&&(p.length||sec||!('solo'in f.dataset));f.hidden=!ok;n+=!!ok});
      $('.edis').hidden=!!(p.length||sec);$('#qn').textContent=!p.length&&!sec?'':n?cuenta(n):'Nada con esas palabras. Prueba con una más corta.'};
    q.value=par.get('q')||'';q.oninput=ver;$$('button',g).forEach(x=>x.onclick=()=>{sec=x.dataset.s;elige(g,x);ver()});ver();
  }
  // Historial por fecha
  const hm=$('#hm');
  if(hm){
    let sec=par.get('s')||'';const g=$('.filtro');
    const ver=()=>{let n=0;$$('.hdia').forEach(d=>{const m=!hm.value||d.dataset.m===hm.value;let k=0;$$('.fila',d).forEach(f=>{const ok=m&&(!sec||f.dataset.s===sec);f.hidden=!ok;k+=ok});d.hidden=!k;n+=k});$('#hn').textContent=n?(n===1?'1 publicación':n+' publicaciones'):'No hay publicaciones de esa sección en ese mes.'};
    const ini=$$('button',g).find(x=>x.dataset.s===sec);if(ini)elige(g,ini);else sec='';
    $$('button',g).forEach(x=>x.onclick=()=>{sec=x.dataset.s;elige(g,x);ver()});hm.onchange=ver;ver();
  }
  // Estante de lecturas: un libro sale del estante, gira y se abre.
  const rep=$('.repisa');
  if(rep){
    const D=JSON.parse($('#l-datos').textContent),L=$$('.libro',rep),quieto=matchMedia('(prefers-reduced-motion:reduce)').matches,ul=$('ul',rep);let sel=null;
    const vis=()=>L.filter(l=>!l.hidden),ancho=l=>parseFloat(l.style.getPropertyValue('--g'));
    // Calcula dónde quedará el libro al terminar la animación, para llevar el estante hasta ahí.
    const centra=()=>{const W=parseFloat(getComputedStyle($('.frente',sel)).width),a=sel.classList.contains('abierto')?W*2+24:W+34;let x=parseFloat(getComputedStyle(ul).paddingLeft);for(const l of vis()){if(l===sel)break;x+=ancho(l)+3}rep.scrollTo({left:x+a/2-rep.clientWidth/2,behavior:quieto?'auto':'smooth'})};
    const abrir=o=>{sel.classList.toggle('abierto',o);$('.pagina',sel).inert=!o;$('#l-abre').textContent=o?'Cerrar el libro':'Abrir el libro';centra();if(o)rep.scrollIntoView({block:'nearest',behavior:quieto?'auto':'smooth'})};
    const elegir=l=>{if(sel&&sel!==l){sel.classList.remove('sal','abierto');$('.pagina',sel).inert=true}sel=l;l.classList.add('sal');const d=D[l.dataset.n];$('#l-meta').textContent=d.meta;$('#l-tit').textContent=d.titulo;$('#l-aut').textContent=d.autor;$('#l-txt').textContent=d.texto;$('#l-ir').href=d.url;$('#l-ir').textContent=d.pdf?'Abrir el PDF':'Leer en el sitio original';abrir(false)};
    const paso=n=>{const v=vis();elegir(v[(v.indexOf(sel)+n+v.length)%v.length])};
    const entra=()=>{vis().forEach((l,i)=>l.style.setProperty('--i',Math.min(i,22)));rep.classList.remove('entra');void rep.offsetWidth;rep.classList.add('entra');setTimeout(()=>rep.classList.remove('entra'),1300)};
    L.forEach(l=>{$('.lomo',l).onclick=()=>elegir(l);$('.frente',l).onclick=()=>sel===l&&abrir(!l.classList.contains('abierto'))});
    $('#l-ant').onclick=()=>paso(-1);$('#l-sig').onclick=()=>paso(1);$('#l-abre').onclick=()=>abrir(!sel.classList.contains('abierto'));
    $('.estante').onkeydown=e=>{if(e.target.closest('.filtro'))return;if(e.key==='ArrowRight'){e.preventDefault();paso(1)}if(e.key==='ArrowLeft'){e.preventDefault();paso(-1)}if(e.key==='Escape')abrir(false)};
    const g=$('.estante .filtro');$$('button',g).forEach(b=>b.onclick=()=>{elige(g,b);L.forEach(l=>l.hidden=!!b.dataset.k&&l.dataset.k!==b.dataset.k);entra();const v=vis();elegir(b.dataset.k?v[Math.floor(v.length/2)]:v[0])});
    let t;addEventListener('resize',()=>{clearTimeout(t);t=setTimeout(()=>sel?.isConnected&&centra(),200)});
    elegir(L[Math.min(6,L.length-1)]);entra();
  }
  // Carrusel de la portada: una pieza a la vista, avanza solo y vuelve a empezar. Se detiene con el mouse encima, con el teclado, fuera de pantalla o con el botón.
  const pis=$('.pista');
  if(pis&&$$('.lam',pis).length>1){
    const car=$('.carro'),lams=$$('.lam',pis),n=lams.length,lin=$('.linea-p i'),cuenta=$('.cuenta'),alto=$('.alto');
    // Cada noticia queda a la vista lo que toma leer su titular: 240 palabras por minuto y un segundo para ubicarse.
    const pausa=()=>{const t=$('h2',lams[Math.round(lugar())%n]).textContent.trim().split(/\s+/).length;return Math.min(6000,Math.max(3000,1000+t*250))};
    let auto=!QUIETO.matches,encima=false,visible=true,reloj,quieto,cuadro=0;
    // Copia de la primera al final, para que la vuelta siga hacia el mismo lado.
    const copia=lams[0].cloneNode(true);copia.inert=true;copia.setAttribute('aria-hidden','true');pis.append(copia);
    const ancho=()=>pis.clientWidth+20,lugar=()=>pis.scrollLeft/ancho();
    // El paso dura 0,45 s. El ajuste del navegador se suelta mientras tanto.
    const suelta=()=>{cancelAnimationFrame(cuadro);cuadro=0;pis.style.scrollSnapType=''};
    const ir=(i,suave=true)=>{suelta();const a=pis.scrollLeft,b=i*ancho();if(!suave||QUIETO.matches){pis.scrollTo({left:b,behavior:'instant'});return}
      pis.style.scrollSnapType='none';let t0;const va=t=>{t0??=t;const k=Math.min(1,(t-t0)/450);pis.scrollLeft=a+(b-a)*(1-(1-k)**3);if(k<1)cuadro=requestAnimationFrame(va);else suelta()};cuadro=requestAnimationFrame(va)};
    ['pointerdown','wheel'].forEach(e=>pis.addEventListener(e,()=>{if(cuadro)suelta()},{passive:true}));
    const pinta=()=>{const x=lugar();lin.style.width=100/n+'%';lin.style.transform=`translateX(${(x>n-1?(n-1)*Math.max(0,n-x):x)*100}%)`;cuenta.textContent=`${Math.round(x)%n+1} de ${n}`};
    const cerca=()=>{const i=Math.round(lugar());[i-1,i+1].forEach(k=>{const m=$('img',lams[(k+n)%n]);if(m)m.loading='eager'})};
    const mover=d=>{let i=Math.round(lugar());if(d>0&&i>=n){ir(0,false);i=0}if(d<0&&i<1){ir(n,false);i=n}const s=$('img',pis.children[i+d]);if(s)s.loading='eager';ir(i+d)};
    const espera=()=>{clearTimeout(reloj);if(auto)reloj=setTimeout(()=>{if(!pis.isConnected)return;if(visible&&!encima&&!document.hidden&&!car.matches(':has(:focus-visible)'))mover(1);espera()},pausa())};
    const boton=()=>{alto.classList.toggle('sigue',!auto);alto.setAttribute('aria-label',auto?'Detener el avance automático':'Reanudar el avance automático')};
    $$('.flecha[data-d]',car).forEach(b=>b.onclick=()=>{mover(+b.dataset.d);espera()});
    alto.onclick=()=>{auto=!auto;boton();espera()};
    car.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')encima=true});
    car.addEventListener('pointerleave',()=>{encima=false;espera()});
    pis.addEventListener('scroll',()=>{pinta();espera();clearTimeout(quieto);quieto=setTimeout(()=>{if(lugar()>n-.05)ir(0,false);cerca()},140)},{passive:true});
    if('IntersectionObserver'in window)new IntersectionObserver(e=>{visible=e.at(-1).isIntersecting;if(visible){cerca();espera()}},{threshold:.4}).observe(pis);
    boton();pinta();espera();
  }
  // Las piezas suben cuando entran en pantalla. Lo que ya se ve al abrir no se esconde.
  vigia?.disconnect();
  if('IntersectionObserver'in window&&!QUIETO.matches){
    document.documentElement.classList.add('mov');
    vigia=new IntersectionObserver(es=>{let i=0;es.forEach(e=>{if(!e.isIntersecting)return;const o=e.target;vigia.unobserve(o);o.style.setProperty('--d',Math.min(i++,5)*.09+'s');o.classList.add('visto');setTimeout(()=>{o.classList.remove('por-ver','visto');o.style.removeProperty('--d')},1900)})},{rootMargin:'0px 0px -7% 0px'});
    $$('.gran,.otros article,.breves,.enc,.nota,.corto,.guia h2,.guia li,.minuto .in,.carro,.invita,.asoma,.leyg .ley,.hitos,.caja,.publico,.video,.repo,.dia>h2').forEach(o=>{if(o.getBoundingClientRect().top>innerHeight&&!o.parentElement.closest('.por-ver')){o.classList.add('por-ver');vigia.observe(o)}});
  }
  // La foto de la tarjeta se convierte en la foto del artículo.
  $$('.nota a,.lam a').forEach(a=>a.addEventListener('click',()=>{const f=$('.ilu',a);if(f)f.style.viewTransitionName='foto'}));
  // Leyes por país
  if($('.ley.larga[data-p]')){const g=$('.filtro');$$('button',g).forEach(x=>x.onclick=()=>{elige(g,x);$$('.ley.larga').forEach(l=>l.hidden=!!x.dataset.p&&l.dataset.p!==x.dataset.p)})}
}
iniciar();
