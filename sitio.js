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
  const q=$('#q');
  if(q){
    const plano=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();let sec='';
    const ver=()=>{const p=plano(q.value).split(/\s+/).filter(Boolean);let n=0;$$('.fila').forEach(f=>{const t=plano(f.dataset.t);const ok=(!sec||f.dataset.s===sec)&&p.every(x=>t.includes(x));f.hidden=!ok;n+=ok});$('#nada').hidden=n>0};
    q.oninput=ver;$$('.busca button').forEach(b=>b.onclick=()=>{sec=b.dataset.s;$$('.busca button').forEach(o=>o.setAttribute('aria-pressed',o===b));ver()});ver();
  }
}
iniciar();
