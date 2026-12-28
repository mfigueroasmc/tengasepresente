// Comportamiento de las páginas. Todo se puede leer sin JavaScript.
function iniciar(){
  const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
  const pista=$('.pista');
  if(pista){
    const mover=d=>{const li=$('li',pista),paso=li.offsetWidth+parseFloat(getComputedStyle(pista).columnGap||0),fin=pista.scrollLeft+pista.clientWidth>=pista.scrollWidth-4;
      const suave=matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth';
      pista.scrollTo({left:d>0&&fin?0:pista.scrollLeft+d*paso,behavior:suave})};
    $('#ant').onclick=()=>mover(-1);$('#sig').onclick=()=>mover(1);
    pista.onkeydown=e=>{if(e.key==='ArrowRight'){e.preventDefault();mover(1)}if(e.key==='ArrowLeft'){e.preventDefault();mover(-1)}};
  }
  $$('.copia').forEach(c=>{const b=$('button',c);b.onclick=async()=>{try{await navigator.clipboard.writeText($('pre',c).textContent);b.textContent='Copiado'}catch{b.textContent='Selecciona el texto y cópialo a mano'}setTimeout(()=>b.textContent='Copiar texto',2500)}});
  // En el sitio publicado el video se reproduce en la misma página; en otro lugar, el enlace abre YouTube.
  if(/(^|\.)tengasepresente\.com$/.test(location.hostname))$$('.ver').forEach(a=>a.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();
    const f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+a.dataset.v+'?autoplay=1';f.title=a.getAttribute('aria-label');f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';
    const d=document.createElement('div');d.className='ver';d.append(f);a.replaceWith(d);f.focus()});
  $$('.ver img').forEach(i=>{const x=()=>i.remove();if(i.complete&&!i.naturalWidth)x();else i.onerror=x});
  const b=$('#b');
  if(b){
    const plano=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),t=$('#bt');
    const ver=()=>{const p=plano(b.value).split(/\s+/).filter(Boolean);let n=0;
      $$('.tem').forEach(s=>{let k=0;const h=plano($('h3',s).textContent);$$('li',s).forEach(l=>{const x=h+' '+plano(l.textContent),ok=(!t.value||t.value===s.dataset.i)&&p.every(w=>x.includes(w));l.hidden=!ok;k+=ok});s.hidden=!k;n+=k});
      $('#bn').textContent=!p.length&&!t.value?'':n?(n===1?'1 resultado':n+' resultados'):'Nada con esas palabras. Prueba con una más corta o con todos los temas.'};
    b.oninput=ver;t.onchange=ver;ver();
  }
  const q=$('#q');
  if(q){
    const plano=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();let sec='';
    const ver=()=>{const p=plano(q.value).split(/\s+/).filter(Boolean);let n=0;$$('.fila').forEach(f=>{const t=plano(f.dataset.t);const ok=(!sec||f.dataset.s===sec)&&p.every(x=>t.includes(x));f.hidden=!ok;n+=ok});$('#nada').hidden=n>0};
    q.oninput=ver;$$('.busca button').forEach(b=>b.onclick=()=>{sec=b.dataset.s;$$('.busca button').forEach(o=>o.setAttribute('aria-pressed',o===b));ver()});ver();
  }
}
iniciar();
