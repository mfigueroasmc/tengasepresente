// Arma una vista previa navegable (para revisarla como artefacto privado antes de publicar).
// Uso, desde la raíz del repositorio: node taller/vista.mjs CARPETA_DE_SALIDA
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync,rmSync,readdirSync,statSync} from 'node:fs';
import {join,relative,resolve} from 'node:path';
const v=resolve(process.argv[2]||'../vista');
if(v===process.cwd())throw Error('La vista previa va en otra carpeta');
rmSync(v,{recursive:true,force:true});execFileSync('node',['construir.mjs',v],{stdio:'inherit'});
const ruta=`<script>
{const base=new URL('./',document.baseURI);let act=base;
const ir=async u=>{const f=new URL((u.pathname.endsWith('/')?'index.html':''),u.origin+u.pathname),r=await fetch(f);if(!r.ok)return;const d=new DOMParser().parseFromString(await r.text(),'text/html');
act=new URL(u.origin+u.pathname);window.consulta=u.search;document.title=d.title;d.querySelectorAll('body script').forEach(s=>s.remove());document.body.innerHTML=d.body.innerHTML;scrollTo(0,0);iniciar();if(u.hash)document.querySelector(u.hash)?.scrollIntoView()};
document.addEventListener('click',e=>{const a=e.target.closest?.('a[href]');if(!a)return;const h=a.getAttribute('href');if(/^(https?:|mailto:)/.test(h))return;e.preventDefault();if(h[0]==='#'){document.querySelector(h)?.scrollIntoView();return}ir(new URL(h,act))});
document.addEventListener('submit',e=>{e.preventDefault();const u=new URL(e.target.getAttribute('action'),act);u.search=new URLSearchParams(new FormData(e.target));ir(u)})}
</script>`;
const p=join(v,'index.html');
writeFileSync(p,readFileSync(p,'utf8').replace('</body>',()=>ruta+'\n</body>').replace(/<title>[^<]*<\/title>/,'<title>Téngase presente</title>\n<meta name="claude:search" content="Diario digital en español sobre inteligencia artificial: noticias con fuentes, instructivos, cursos y herramientas. Portada azul lapislázuli con guía de navegación, seguimiento de leyes por etapas, ilustraciones por tema y buscador. También: revista, blog, portal de noticias.">'));
for(const f of['robots.txt','ads.txt','sitemap.xml','404.html'])rmSync(join(v,f),{force:true});
// En la vista previa los archivos no llevan número de versión.
const todos=d=>readdirSync(d).forEach(n=>{const f=join(d,n);if(statSync(f).isDirectory())todos(f);else if(f.endsWith('.html'))writeFileSync(f,readFileSync(f,'utf8').replace(/(estilo\.css|sitio\.js|\.webp|iconos\.svg)\?v=\w+/g,'$1').replace(/<script async src="https:\/\/pagead2[^>]*><\/script>\n?/,''))});todos(v);
const l=[],r=d=>readdirSync(d).forEach(n=>{const f=join(d,n);statSync(f).isDirectory()?r(f):l.push({as:relative(v,f),path:f})});r(v);
console.log(JSON.stringify(l));
