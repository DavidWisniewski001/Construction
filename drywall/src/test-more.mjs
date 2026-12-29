import {readFileSync} from 'node:fs';
const src='const EPS=1e-9;'+readFileSync(new URL('model-more.js',import.meta.url),'utf8');
const names=['gable','float','sand','round','arch','dome','soffit','cement','garage','basement','trowel','veneer','paper','pop','patch','leak'];
const M=new Function(src+';return{'+names.map(n=>n+':'+n+'Model')+'}')();
let n=0,bad=0;const eq=(a,b,m,t=1e-6)=>{n++;const ok=typeof b==='number'?Math.abs(a-b)<=t:JSON.stringify(a)===JSON.stringify(b);if(!ok){bad++;console.log('FAIL',m,a,b)}};
/* every combination of every control, taken from the ranges on the page */
const R=(a,b,s=1,k=1)=>{const o=[];for(let x=a;x<=b+1e-9;x+=s)o.push(x*k);return o};
const G={gable:{A:R(8,16),B:R(4,44,2),p:R(3,14)},float:{d:R(0,16,1,1/64),how:['fixed','float'],glue:['no','yes']},sand:{h:R(-8,8,1,1/64),grit:[80,120,150,220],mud:['all','light'],tool:['pole','vac','wet','power']},
round:{ang:R(90,160,5),len:R(2,16),eps:R(0,16,1,1/64)},arch:{w:R(24,72,2),rise:[1,.5,.3],kind:['flex','half']},dome:{D:R(12,60),f:R(1,4,.5),s:[16,24],pos:['on','mid']},
soffit:{cab:R(12,24,2),ext:R(0,14),drop:R(8,24),L:R(4,16),light:['none','cans'],dir:['perp','par']},cement:{board:['cement','fiber','dens','green'],barrier:['yes','no'],s:[16,24],where:['wall','ceil'],sp:R(4,16),gap:R(0,8,1,1/16)},
garage:{type:['att','det'],g:R(1,10),above:['no','yes'],H:R(8,12),L:R(12,30,2)},basement:{wet:['no','yes'],sys:['stud','furr'],ins:['none','foam','batt'],gap:R(0,8,1,.25),vb:['no','yes']},
trowel:{kind:['swirl','stipple','trowel'],wait:R(0,30),t:R(2,12,1,1/64),area:R(50,400,10)},veneer:{sys:['one','two'],base:['blue','gray'],stop:['whole','cut','feather'],area:R(100,600,20)},
paper:{cover:['thin','reg','heavy'],coats:[1,2,3],sand:['yes','no'],prep:['bare','paint','size'],stain:['none','sealed','open']},pop:{len:R(8,20,1,1/8),t:[.375,.5,.625],shr:R(0,8,.5),now:['rest','push','fixed']},
patch:{d:R(1,160,1,.25),s:[16,24],how:['fill','mesh','bevel','strips','frame']},leak:{leak:['on','off'],dry:['no','yes'],shape:['flat','bow'],mold:R(0,20),seal:['none','latex','oil']}};
for(const k of names){const ks=Object.keys(G[k]);const go=(i,o)=>{if(i===ks.length){const r=M[k](o);n++;for(const[a,v]of Object.entries(r))if(v===undefined||(typeof v==='number'&&(!Number.isFinite(v)||v<-1e-9))){if(bad++<8)console.log('BAD',k,a,v,JSON.stringify(o))}return}for(const v of G[k][ks[i]])go(i+1,{...o,[ks[i]]:v})};go(0,{})}
/* the books' numbers */
let o=M.gable({A:14,B:18,p:8});eq(o.C,45,'C');eq(o.top,78,'top edge');eq(o.ang,33.690068,'angle',1e-5);eq(o.peak,122,'peak');
o=M.gable({A:8,B:4,p:3});eq(o.reach,false,'low gable');eq(o.area,8*4/12+4*1/1*1,'triangle area');
eq(M.float({d:1/8,how:'float',glue:'no'}).bend,Math.atan(1/56)*180/Math.PI,'F53: 7 in.');eq(M.float({d:1/8,how:'fixed',glue:'no'}).open,1/8,'opens');
eq(M.sand({h:1/16,grit:120,mud:'all',tool:'pole'}).state,'ok','F89 limit');eq(M.sand({h:5/64,grit:120,mud:'all',tool:'pole'}).state,'widen','F89 over');eq(M.sand({h:-5/64,grit:120,mud:'all',tool:'pole'}).state,'fill','F89 recess');eq(M.sand({h:0,grit:120,mud:'light',tool:'pole'}).state,'soft','F87 light');eq(M.sand({h:0,grit:150,mud:'light',tool:'vac'}).dust,5,'B80 95%');
eq([M.round({ang:120,len:5,eps:.1}).round,M.round({ang:115,len:5,eps:.1}).round,M.round({ang:140,len:4,eps:.1}).round],[true,false,false],'F94 rule');eq(M.round({ang:150,len:8,eps:.125}).wander,.25,'wander');
o=M.arch({w:48,rise:1,kind:'flex'});eq([o.R,o.state],[24,'wet'],'half circle');eq(o.arc,24*Math.PI,'arc');eq(M.arch({w:64,rise:1,kind:'flex'}).state,'dry','F97 32 in.');eq(M.arch({w:36,rise:1,kind:'flex'}).state,'tight','tight');
eq([M.dome({D:36,f:2.5,s:16,pos:'on'}).cut,M.dome({D:36,f:2.5,s:16,pos:'mid'}).cut,M.dome({D:12,f:2.5,s:16,pos:'mid'}).cut],[3,2,0],'joists');
o=M.soffit({cab:12,ext:2,drop:12,L:10,light:'none',dir:'par'});eq([o.w,o.block,o.bars],[14,12.5,9],'B118');eq(o.area,65/3,'sheet');eq(M.soffit({cab:12,ext:8,drop:12,L:10,light:'cans',dir:'par'}).state,'ok','B118 8 in.');
eq(M.cement({board:'cement',barrier:'yes',s:16,where:'wall',sp:8,gap:.25}).ok,true,'B59');eq(M.cement({board:'cement',barrier:'yes',s:16,where:'ceil',sp:8,gap:.25}).faults,['screws'],'B59 ceiling');eq(M.cement({board:'dens',barrier:'no',s:16,where:'wall',sp:8,gap:.25}).ok,true,'B58 Dens');
eq([M.garage({type:'det',g:2,above:'no',H:8,L:20}).need,M.garage({type:'det',g:3,above:'no',H:8,L:20}).need],[true,false],'R302.6 less than 3 ft');eq([M.garage({type:'att',g:3,above:'no',H:9,L:20}).up,M.garage({type:'att',g:3,above:'no',H:10,L:20}).up],[false,true],'F57 9 ft');
eq(M.basement({wet:'no',sys:'stud',ins:'none',gap:.5,vb:'no'}).state,'ok','B123');eq(M.basement({wet:'no',sys:'furr',ins:'foam',gap:0,vb:'no'}).state,'furr','B122');
eq(M.trowel({kind:'swirl',wait:10,t:1/8,area:100}).gal,7.792,'gallons',1e-3);eq(M.veneer({sys:'two',base:'blue',stop:'whole',area:100}).hi,1/8+3/32,'B93');
eq(M.pop({len:1.25,t:.5,shr:3,now:'rest'}).gap,.0225,'gap');eq(M.patch({d:8,s:16,how:'strips'}).strip,14,'F113 +6');eq(M.patch({d:36,s:16,how:'frame'}).piece,35.75,'F116/B146');eq(M.leak({leak:'off',dry:'yes',shape:'flat',mold:10,seal:'oil'}).state,'mold','EPA 10 sq ft');eq(M.leak({leak:'off',dry:'yes',shape:'flat',mold:9,seal:'oil'}).state,'ok','EPA under 10');
console.log(n+' checks, '+bad+' failed');process.exit(bad?1:0);
