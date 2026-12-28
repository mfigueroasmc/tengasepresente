// Comportamiento de las páginas. Todo se puede leer sin JavaScript.
function iniciar(){
  const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
  const plano=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),par=new URLSearchParams(window.consulta??location.search);
  const copiar=async(b,t,ok,mal)=>{const antes=b.textContent;try{await navigator.clipboard.writeText(t);b.textContent=ok}catch{b.textContent=mal}setTimeout(()=>b.textContent=antes,2500)};
  $$('.copia').forEach(c=>{const b=$('button',c);b.onclick=()=>copiar(b,$('pre',c).textContent,'Copiado','Selecciona el texto y cópialo a mano')});
  $$('[data-copia]').forEach(b=>b.onclick=()=>copiar(b,b.dataset.copia,'Enlace copiado','No se pudo copiar'));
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
  // Leyes por país
  if($('.ley.larga')){const g=$('.filtro');$$('button',g).forEach(x=>x.onclick=()=>{elige(g,x);$$('.ley.larga').forEach(l=>l.hidden=!!x.dataset.p&&l.dataset.p!==x.dataset.p)})}
}
iniciar();
