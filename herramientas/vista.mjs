// Arma una vista previa navegable (para revisarla como artefacto privado antes de publicar).
// Uso, desde la raíz del repositorio: node herramientas/vista.mjs CARPETA_DE_SALIDA
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync,rmSync,readdirSync,statSync} from 'node:fs';
import {join,relative,resolve} from 'node:path';
const v=resolve(process.argv[2]||'../vista');
if(v===process.cwd())throw Error('La vista previa va en otra carpeta');
rmSync(v,{recursive:true,force:true});execFileSync('node',['construir.mjs',v],{stdio:'inherit'});
const ruta=`<script>
{const base=new URL('./',document.baseURI);let act=base;
const ir=async u=>{const f=new URL(u.pathname.endsWith('/')?'index.html':'',u),r=await fetch(f);if(!r.ok)return;const d=new DOMParser().parseFromString(await r.text(),'text/html');
act=u;document.documentElement.className=d.documentElement.className;document.title=d.title;d.querySelectorAll('body script').forEach(s=>s.remove());document.body.innerHTML=d.body.innerHTML;scrollTo(0,0);iniciar()};
document.addEventListener('click',e=>{const a=e.target.closest?.('a[href]');if(!a)return;const h=a.getAttribute('href');if(/^(https?:|mailto:)/.test(h))return;if(h[0]==='#'){e.preventDefault();document.querySelector(h)?.scrollIntoView();return}e.preventDefault();ir(new URL(h,act))})}
</script>`;
const p=join(v,'index.html');
writeFileSync(p,readFileSync(p,'utf8').replace('</body>',()=>ruta+'\n</body>').replace(/<title>[^<]*<\/title>/,'<title>Téngase presente</title>\n<meta name="claude:search" content="Diario digital en español sobre inteligencia artificial: noticias con fuentes, instructivos, cursos y herramientas. Portada ilustrada de cordillera, mar y sol que cambia de color cada día, con resumen en un minuto, archivo y buscador. También: revista, blog, portal de noticias.">'));
for(const f of['robots.txt','sitemap.xml','404.html'])rmSync(join(v,f),{force:true});
// En la vista previa los archivos no llevan número de versión.
const todos=d=>readdirSync(d).forEach(n=>{const f=join(d,n);if(statSync(f).isDirectory())todos(f);else if(f.endsWith('.html'))writeFileSync(f,readFileSync(f,'utf8').replace(/(estilo\.css|sitio\.js)\?v=\w+/g,'$1'))});todos(v);
const l=[],r=d=>readdirSync(d).forEach(n=>{const f=join(d,n);statSync(f).isDirectory()?r(f):l.push({as:relative(v,f),path:f})});r(v);
console.log(JSON.stringify(l));
