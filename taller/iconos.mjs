// Arma iconos.svg con los dibujos nombrados en iconos.mjs. Uso, desde la raíz: npm pack lucide-static, descomprimir y
// node taller/iconos.mjs RUTA/package
import {readFileSync,writeFileSync} from 'node:fs';
import {DIBUJOS} from '../iconos.mjs';
const p=process.argv[2];
const sym=DIBUJOS.map(({n})=>`<symbol id="${n}" viewBox="0 0 24 24">${readFileSync(`${p}/icons/${n}.svg`,'utf8').replace(/<!--[\s\S]*?-->/g,'').replace(/^[\s\S]*?<svg[^>]*>|<\/svg>\s*$/g,'').replace(/\s*\n\s*/g,'').replace(/ \/>/g,'/>')}</symbol>`);
writeFileSync('iconos.svg',`<svg xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">\n<!--\nDibujos de Lucide, https://lucide.dev\n${readFileSync(`${p}/LICENSE`,'utf8').replace(/--+/g,'')}-->\n${sym.join('\n')}\n</svg>\n`);
console.log(sym.length+' dibujos');
