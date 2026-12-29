/* Builds index.html, one self-contained page. Run: node build.mjs */
import {readFileSync,writeFileSync as W} from 'node:fs';
const R=(p,e)=>readFileSync(new URL(p,import.meta.url),e);
import {ISO_CSS} from './vendor/anatomy/iso-kit.mjs';
const kitScript=()=>R('vendor/anatomy/iso-kit.mjs','utf8').replace(/^export /gm,'');
const f=(p,w)=>`@font-face{font-family:"${p==='barlow'?'Barlow':'Barlow Condensed'}";font-weight:${w};font-display:swap;src:url(data:font/woff2;base64,${R(`vendor/barlow/${p}-latin-${w}-normal.woff2`).toString('base64')}) format("woff2")}`;
const css=[ISO_CSS,f('barlow',400),f('barlow',500),f('barlow',600),f('barlow-condensed',500),f('barlow-condensed',600),f('barlow-condensed',700),R('src/style.css','utf8')].join('\n');
const html=`<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Interactive drywall lesson</title>
<meta name="claude:search" content="An interactive drywall lesson with 29 problems from two drywall books, Myron Ferguson's and Black and Decker's, and a books tab with full citations. Learners change wall length, joist spacing, screw length, compound width, drying time, finish level, paint rolling, popcorn and knock-down ceiling texture, curve radius, soundproofing, archways, soffits, cement board, veneer plaster, sanding, patches and water damage and watch isometric figures, results and worked math update. Also a drywall estimating explainer and hanging and taping trainer.">
<style>${css}</style></head><body class="iso" data-theme="light">
<header class="top"><div class="in"><h1>Drywall you can test before you hang it</h1><p id="lede"></p></div></header>
<div id="tabs" role="tablist" aria-label="Parts of the lesson"></div><nav id="nav" aria-label="Problems"></nav><main id="main"></main><footer id="end"></footer>
<script type="module">
${kitScript().replace(/<\/(script)/gi,"<\\/$1")}
{
${R('src/model.js','utf8')}
${R('src/model-more.js','utf8')}
/* END MODELS */
${R('src/strings.js','utf8')}
${R('src/strings-more.js','utf8')}
${R('src/strings-code.js','utf8')}
${R('src/figs.js','utf8')}
${R('src/figs-more.js','utf8')}
${R('src/app.js','utf8')}
}
</script></body></html>`;
W(new URL('index.html',import.meta.url),html);console.log((html.length/1024|0)+' KB');
