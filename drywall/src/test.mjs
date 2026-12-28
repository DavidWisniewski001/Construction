import {readFileSync} from 'node:fs';
const src=process.argv[2]?readFileSync(process.argv[2],'utf8').match(/\/\* Models:[\s\S]*?(?=\/\* END MODELS \*\/)/)[0]:readFileSync(new URL('model.js',import.meta.url),'utf8');
const M=new Function(src+';return{seamModel,roomModel,houseTotal,ceilingModel,jointModel,coatModel,curveModel,BOARDS,screwModel,finishModel,soundModel,WALLS}')();
let n=0,bad=0;const eq=(a,b,m,t=1e-6)=>{n++;const ok=typeof b==='number'?Math.abs(a-b)<=t:JSON.stringify(a)===JSON.stringify(b);if(!ok){bad++;console.log('FAIL',m,a,b)}};
let o=M.seamModel({L:20,H:8,len:16,wid:48,lay:'stagger'});
eq(o.nButt,2,'p11 right: butts');eq(o.order,[{len:16,n:2},{len:8,n:1}],'p12 order');eq(o.fromCentre,6,'6ft off centre');eq(o.waste,0,'waste');eq(o.aligned,false,'stag');
o=M.seamModel({L:20,H:8,len:10,wid:48,lay:'stack'});eq([o.nButt,o.aligned,o.fromCentre,o.sheets],[2,true,0,4],'p11 poor');
o=M.seamModel({L:20,H:8,len:10,wid:48,lay:'half'});eq([o.nButt,o.aligned,o.fromCentre,o.area],[3,false,0,160],'p11 too many');
eq(M.seamModel({L:12,H:8,len:12,wid:48,lay:'stagger'}).tapFt,12,'p12 horiz');eq(M.seamModel({L:12,H:8,len:12,wid:48,lay:'upright'}).tapFt,16,'p12 vert');
eq(M.seamModel({L:12,H:9,len:12,wid:48,lay:'stagger'}).tapFt,24,'p9 48in two seams');eq(M.seamModel({L:12,H:9,len:12,wid:54,lay:'stagger'}).tapFt,12,'p9 54in one seam');
o=M.roomModel({L:184,W:136,span:'W'});eq(o.order,[{len:16,n:4},{len:12,n:7},{len:10,n:1}],'p14 room');eq(o.area,632,'area');
eq(M.roomModel({L:184,W:136,span:'L'}).ceil,{len:16,n:3},'p15 three 16s');
eq(M.houseTotal(),9128,'p15 house');eq(1984*3.5+112*10+700,8764,'p18 rough');
eq(M.roomModel({L:144,W:144,span:'W'}).premix,5,'p35: 5 gal tapes 12x12',1.1);
eq(M.ceilingModel({board:'r12',s:24,dir:'perp',tex:'no'}).ok,true,'half 24');eq(M.ceilingModel({board:'r12',s:24,dir:'perp',tex:'yes'}).limit,16,'textured');eq(M.ceilingModel({board:'r58',s:24,dir:'par',tex:'no'}).limit,16,'parallel');
eq(M.ceilingModel({board:'hs12',s:24,dir:'perp',tex:'yes'}).ok,true,'p9 hs');eq(M.ceilingModel({board:'mr12',s:16,dir:'perp',tex:'no'}).ok,false,'p5 MR');
eq(M.ceilingModel({board:'r12',s:16,dir:'perp',tex:'no'}).gap,12,'p48');eq(M.ceilingModel({board:'r12',s:24,dir:'perp',tex:'no'}).gap,10,'p48');eq(M.ceilingModel({board:'fr58',s:16,dir:'perp',tex:'no'}).gap,8,'p105');
eq(M.ceilingModel({board:'r12',s:16,dir:'perp',tex:'no'}).screws/48*1000,1000,'p38 ~1000 per 1000',60);
eq(M.jointModel({b:3/16,r:1/8,W:8}).crown,1/16,'p67 first coat');eq(M.jointModel({b:5/64,r:0,W:12}).state,'crown','12');eq(M.jointModel({b:5/64,r:0,W:18}).state,'ok','p77 three knives');eq(M.jointModel({b:6/64,r:0,W:24}).state,'ok','p77 four knives');
const D={T:65,kind:'drying',set:3.5,dry:24,h:8};o=M.coatModel(D);eq(o.starts,[8,32,56],'p61 Mon Tue Wed');eq(o.sandDay,4,'sand');eq(o.labour,24,'p62');
eq(M.coatModel({...D,T:50}).okay,[false,false,false],'p36 55F');eq(M.coatModel({...D,T:50,kind:'setting'}).okay,[true,true,false],'p37/79');
eq(M.coatModel({...D,kind:'setting'}).sandDay,4,'no gain at 8h');eq(M.coatModel({...D,kind:'setting',h:2}).sandDay,3,'gain at 2h');
for(const[side,wet,r,s]of[['in','dry',32,9],['in','wet',20,9],['out','dry',32,9],['out','wet',15,6]]){o=M.curveModel({R:r,s,side,wet,kind:'flex'});eq([o.ok,o.lim,o.studMax],[true,r,s],'p8 '+side+wet)}
eq(M.curveModel({R:60,s:9,side:'out',wet:'dry',kind:'reg'}).ok,true,'p4');eq(M.curveModel({R:35,s:9,side:'out',wet:'wet',kind:'reg'}).ok,false,'p4');
// Black & Decker, Working with Drywall
for(const[t,w,m]of[[3/8,1,3/4],[1/2,9/8,7/8],[5/8,5/4,1]]){const i={t1:t,t2:0,len:2,cable:2,plate:'no'};eq(M.screwModel({...i,frame:'wood'}).min,w,'BD47 wood');eq(M.screwModel({...i,frame:'steel'}).min,m,'BD47 steel')}
eq(M.screwModel({t1:1/2,t2:5/8,frame:'wood',len:2,cable:2,plate:'no'}).min,2,'BD47 two layers');
eq(M.screwModel({t1:1/2,t2:0,frame:'wood',len:5/4,cable:5/4,plate:'no'}).state,'ok','BD36 1 1/4');eq(M.screwModel({t1:1/2,t2:0,frame:'wood',len:5/4,cable:9/8,plate:'no'}).state,'plate','BD36');eq(M.screwModel({t1:1/2,t2:0,frame:'wood',len:2,cable:9/8,plate:'no'}).state,'hit','hit');
const FB={use:'flat',light:'normal',L:54,H:8,coats:2,cover:400};eq(M.finishModel(FB).level,4,'BD63');eq(M.finishModel({...FB,light:'harsh'}).level,5,'BD63');eq(M.finishModel({...FB,use:'heavy'}).level,3,'BD63');eq(M.finishModel(FB).paint,2.16,'BD98');
const SW={plain:35,one:38,both:40,ins:39,stag:50,board:50,chan:52,steel:40,steel2:48};for(const w in SW)eq(M.soundModel({wall:w,gap:0,src:75}).stc,SW[w],'BD125 '+w,1e-9);
eq(M.soundModel({wall:'plain',gap:9.5,src:75}).stc,30,'BD125 uncaulked',.05);eq(M.soundModel({wall:'chan',gap:9.5,src:75}).stc,31.6,'leaky channel wall',.05);
// range sweep
const fin=(o,m)=>{for(const[k,v]of Object.entries(o)){n++;if(typeof v==='number'&&!Number.isFinite(v)||(typeof v==='number'&&v<-1e-6&&k!=='crown')){bad++;console.log('RANGE',m,k,v)}}};
for(let L=8;L<=24;L++)for(const H of[8,9])for(let len=8;len<=16;len+=2)for(const wid of[48,54])for(const lay of['stagger','half','stack','upright']){const i={L,H,len,wid,lay},o=M.seamModel(i);fin(o,JSON.stringify(i));const a=o.pieces.reduce((s,p)=>s+p.w*p.h,0);n++;if(Math.abs(a-L*H)>1e-6||o.pieces.some(p=>p.w<=0||p.w>16.001)){bad++;console.log('AREA',i)}}
for(let L=96;L<=192;L+=4)for(let W=96;W<=192;W+=4)for(const span of['W','L'])fin(M.roomModel({L,W,span}),'room');
for(const board in M.BOARDS)for(const s of[12,16,24])for(const dir of['perp','par'])for(const tex of['no','yes'])fin(M.ceilingModel({board,s,dir,tex}),'ceil');
for(let b=0;b<=12;b++)for(let r=0;r<=8;r++)for(let W=6;W<=36;W+=2)fin(M.jointModel({b:b/64,r:r/64,W}),'joint');
for(let T=35;T<=95;T+=5)for(const kind of['drying','setting'])for(let set=.5;set<=6;set+=.5)for(let dry=12;dry<=72;dry+=6)for(let h=1;h<=8;h++){const o=M.coatModel({T,kind,set,dry,h});fin(o,'coat');n++;if(o.starts[2]+dry>24*11||o.starts[1]<o.starts[0]+o.wait-1e-9){bad++;console.log('coat',T,kind,set,dry,h,o.starts)}}
for(let R=10;R<=72;R++)for(let s=4;s<=16;s++)for(const side of['in','out'])for(const wet of['dry','wet'])for(const kind of['flex','reg'])fin(M.curveModel({R,s,side,wet,kind}),'curve');
for(const t1 of[3/8,1/2,5/8])for(const t2 of[0,1/2,5/8])for(const frame of['wood','steel'])for(const plate of['no','yes'])for(let l=6;l<=20;l++)for(let c=4;c<=18;c++){const o=M.screwModel({t1,t2,frame,plate,len:l/8,cable:c/8});fin(o,'screw')}
for(const use of['attic','tile','heavy','flat','gloss'])for(const light of['normal','harsh'])for(let L=8;L<=80;L+=6)for(const H of[8,9,10])for(const coats of[1,2,3])for(let cover=200;cover<=450;cover+=50)fin(M.finishModel({use,light,L,H,coats,cover}),'finish');
for(const wall in M.WALLS)for(let gap=0;gap<=20;gap+=.5)for(let src=50;src<=100;src+=5)fin(M.soundModel({wall,gap,src}),'sound');
console.log(n+' checks, '+bad+' failed');process.exit(bad?1:0);
