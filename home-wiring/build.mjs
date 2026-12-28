// Joins src/ and vendor/ into one offline page: node build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const here = new URL('.', import.meta.url).pathname, read = (f, enc = 'utf8') => readFileSync(here + f, enc);
const kit = (f) => read('vendor/anatomy/' + f);
const strip = (f) => kit(f).replace(/^export (const|function|let|class) /gm, '$1 ').replace(/^import .*$/gm, '');
const names = (f) => [...kit(f).matchAll(/^export (?:const|function|let|class) (\w+)/gm)].map((m) => m[1]);
const core = strip('iso-kit.mjs').replace(/const ISO_CSS = `[\s\S]*?`;/, '').replace(/function pageHtml[\s\S]*?\n}\n/, '\n');
const kitJs = `const K=(()=>{${core}\nreturn {${names('iso-kit.mjs').filter((n) => n !== 'ISO_CSS' && n !== 'pageHtml').join(',')}}})();
const G=(()=>{const {cameraOf,iso,pathOf}=K;${strip('lathe.mjs')}\nreturn {${names('lathe.mjs').join(',')}}})();`;
const isoCss = kit('iso.css').split('.iso-figure{')[0].replace(/\.iso\[data-theme="light"\]/g, '.iso').replace(/^\.iso\{[\s\S]*?\n\}\n/, '');
const font = ([family, file, weight, style = 'normal']) => `@font-face{font-family:"${family}";font-weight:${weight};font-style:${style};font-display:swap;src:url(data:font/woff2;base64,${read(`vendor/barlow/${file}.woff2`, 'base64')}) format("woff2")}`;
const fonts = [['Barlow', 'barlow-latin-400-normal', 400], ['Barlow', 'barlow-latin-400-italic', 400, 'italic'], ['Barlow', 'barlow-latin-500-normal', 500], ['Barlow', 'barlow-latin-600-normal', 600], ['Barlow Semi Condensed', 'barlow-semi-condensed-latin-600-normal', 600], ['Barlow Semi Condensed', 'barlow-semi-condensed-latin-700-normal', 700]].map(font).join('\n');
let page = read('src/page.html');
const put = (key, value) => { if (!page.includes(`/*${key}*/`)) throw new Error('no slot for ' + key); page = page.replace(`/*${key}*/`, () => value); };
put('FONTS', fonts); put('ISO', isoCss); put('KIT', kitJs);
for (const f of ['model', 'figs', 'strings', 'house', 'app']) put(f.toUpperCase(), read(`src/${f}.js`));
writeFileSync(here + 'index.html', page); console.log('index.html', Math.round(page.length / 1024) + ' KB');
