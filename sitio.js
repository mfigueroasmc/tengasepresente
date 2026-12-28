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
  const q=$('#q');
  if(q){
    const plano=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();let sec='';
    const ver=()=>{const p=plano(q.value).split(/\s+/).filter(Boolean);let n=0;$$('.fila').forEach(f=>{const t=plano(f.dataset.t);const ok=(!sec||f.dataset.s===sec)&&p.every(x=>t.includes(x));f.hidden=!ok;n+=ok});$('#nada').hidden=n>0};
    q.oninput=ver;$$('.busca button').forEach(b=>b.onclick=()=>{sec=b.dataset.s;$$('.busca button').forEach(o=>o.setAttribute('aria-pressed',o===b));ver()});ver();
  }
}
iniciar();
