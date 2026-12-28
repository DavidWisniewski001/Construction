import { readFileSync as r, writeFileSync as w } from "node:fs";
// Joins src/ and vendor/ into one self-contained index.html
const src = (f) => r(new URL(`src/${f}`, import.meta.url), "utf8");
const kit = (f) => r(new URL(`vendor/anatomy/${f}`, import.meta.url), "utf8");
const fonts = [["Barlow", 400, "barlow-latin-400"], ["Barlow", 600, "barlow-latin-600"], ["Barlow Semi Condensed", 600, "barlow-semi-condensed-latin-600"], ["Barlow Semi Condensed", 700, "barlow-semi-condensed-latin-700"]]
  .map(([n, w, f]) => `@font-face{font-family:"${n}";font-weight:${w};font-display:swap;src:url(data:font/woff2;base64,${r(new URL(`vendor/barlow/${f}-normal.woff2`, import.meta.url)).toString("base64")}) format("woff2")}`).join("\n");
const wrap = (code, need, give) => `const { ${give.join(", ")} } = (({ ${need.join(", ")} }) => {\n${code.replace(/^import .*$/gm, "").replace(/^import \{[\s\S]*?\} from .*$/gm, "").replace(/^export /gm, "")}\nreturn { ${give.join(", ")} };\n})({ ${need.join(", ")} });`;
const names = (c) => [...c.matchAll(/^export (?:const|function) (\w+)/gm)].map((m) => m[1]).filter((n) => n !== "ISO_CSS");
const imports = (c) => [...c.matchAll(/^import \{([\s\S]*?)\} from/gm)].flatMap((m) => m[1].split(",").map((x) => x.trim()).filter(Boolean));
let iso = kit("iso-kit.mjs"); iso = iso.slice(0, iso.indexOf("export const ISO_CSS")).replace(/export function pageHtml[\s\S]*?\n}\n/, "");
const lathe = kit("lathe.mjs"), tube = kit("tube.mjs");
const taken = new Set(names(iso)), nl = names(lathe).filter((n) => !taken.has(n)), used = new Set(["add3","cross3","cut","dot3","fadeOf","lerp3","mul3","pathLength","pointAlong","resample","scaleOf","tangentAlong","unit3",...imports(tube), "viewOf", "lightOf", "toneOf", "sub3", "len3", "disc", "frameAlong", "fillet"]);
const js = [wrap(iso, [], names(iso)), wrap(lathe, imports(lathe), nl.filter((n) => used.has(n))), "const G = { add3, cross3, cut, dot3, fadeOf, frameAlong, len3, lerp3, mul3, pathLength, pointAlong, resample, scaleOf, sub3, tangentAlong, unit3, viewOf };", wrap(tube, imports(tube).concat("G"), ["tubePieces", "tubeSvg"])].join("\n");
let html = src("page.html");
const put = (k, v) => { html = html.split(k).join(v); };
put("/*FONTS*/", fonts); put("/*KIT_CSS*/", kit("iso.css")); put("/*KIT_JS*/", "// Anatomy drawing kit: camera, solids, turned parts, tubes\n" + js);
put("/*MODELS*/", src("model.js")); put("/*DRAW*/", src("draw.js")); put("/*FIGURES*/", src("figures.js")); put("/*STRINGS*/", src("strings.js")); put("/*APP*/", src("app.js"));
w(new URL("index.html", import.meta.url), html); console.log(html.length);
