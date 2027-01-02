/* NoScope Valorant Crosshairs - (c) 2026 Ismail Robin (Revenger). All rights reserved. Not for copying, reuse or rebranding. See LICENSE. */
{
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,still=false;
const $=i=>document.getElementById(i),$$=s=>[...document.querySelectorAll(s)],root=document.documentElement;
let opened,openNow;opened=new Promise(f=>openNow=f);const calmed=()=>new Promise(f=>requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(f,30))));
const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
const ico=n=>`<svg aria-hidden="true"><use href="#i-${n}"/></svg>`,num=n=>n.toLocaleString('en-US');

/* ---------- code format ---------- */
const COL=['FFFFFF','00FF00','7FFF00','DFFF00','FFFF00','00FFFF','FF00FF','FF0000'];
const CN=['White','Green','Yellow green','Green yellow','Yellow','Cyan','Pink','Red','Custom'];
const DEF={c:0,u:'FFFFFFFF',h:1,t:1,o:.5,d:0,b:0,z:2,a:1,f:1,s:1,m:0,
 '0b':1,'0t':2,'0l':6,'0v':6,'0g':0,'0o':3,'0a':.8,'0m':0,'0s':1,'0f':1,'0e':1,
 '1b':1,'1t':2,'1l':2,'1v':2,'1g':0,'1o':10,'1a':.35,'1m':1,'1s':1,'1f':1,'1e':1};
const KEYS=Object.keys(DEF);
/* head = profile keys before P, tail = ADS and sniper sections; both are kept word for word */
function parse(str){
  const q=String(str).replace(/\s+/g,'').replace(/;+$/,'').split(';');if(q[0]!=='0')return null;
  const P={...DEF},head=[],tail=[];let sec='';
  for(let i=1;i<q.length;){
    if(/^[PAS]$/.test(q[i])){sec=q[i++];if(sec!=='P')tail.push(sec);continue}
    const k=q[i],v=q[i+1];if(v===undefined||!/^[0-9a-z]{1,2}$/.test(k))return null;
    if(sec==='P'){if(!(k in DEF))return null;
      if(k==='u'){if(!/^[0-9a-f]{6}([0-9a-f]{2})?$/i.test(v))return null;P.u=v.toUpperCase().padEnd(8,'F')}
      else{const n=Number(v);if(v===''||!(n>=0&&n<=100))return null;P[k]=n}}
    else if(!/^[\w.]+$/.test(v))return null;else(sec?tail:head).push(k,v);
    i+=2}
  return P.c>8?null:{P,head:head.join(';'),tail:tail.join(';')};
}
function build({P,head,tail}){
  const out=[];
  for(const k of KEYS){
    if((k==='u'||k==='b')&&P.c!==8||(k==='t'||k==='o')&&!P.h||(k==='z'||k==='a')&&!P.d)continue;
    if(/^[01][^b]$/.test(k)&&!P[k[0]+'b']||k[1]==='v'&&!P[k[0]+'g'])continue;
    const v=k==='b'?1:P[k];if(v!==DEF[k]||k==='u')out.push(k,typeof v==='number'?+v.toFixed(3):v)}
  return['0',head,out.length?'P;'+out.join(';'):tail?'P':'',tail].filter(Boolean).join(';');
}
/* a custom colour is c;8 with u and b;1, each in the place the game itself writes it */
function tidy(c){const q=c.trim().replace(/;+$/,'').split(';'),i=q.indexOf('P');if(i<0)return c.trim();let j=i+1;const L=[];while(j<q.length&&q[j]!=='A'&&q[j]!=='S'){L.push([q[j],q[j+1]]);j+=2}
  if(!L.some(x=>x[0]==='c'&&+x[1]===8))return c.trim();if(!L.some(x=>x[0]==='b'))L.push(['b','1']);L.sort((a,b)=>KEYS.indexOf(a[0])-KEYS.indexOf(b[0]));return[...q.slice(0,i+1),...L.flat(),...q.slice(j)].join(';')}
/* codes with separate ADS settings keep them, but aim in the same colour */
function tint(p){if(!/(^|;)p;0(;|$)/.test(p.head)&&!/^A(;|$)/.test(p.tail))return;
  const q=p.tail?p.tail.split(';'):[],o={A:[],S:null};let k='A';for(let i=0;i<q.length;){if(q[i]==='A'||q[i]==='S'){k=q[i++];o[k]??=[];continue}o[k].push([q[i],q[i+1]]);i+=2}
  const a=o.A.filter(x=>!/^[cub]$/.test(x[0])),P=p.P;if(P.c)a.push(['c',P.c]);if(P.c===8)a.push(['u',P.u],['b',1]);a.sort((x,y)=>KEYS.indexOf(x[0])-KEYS.indexOf(y[0]));
  p.tail=[...(a.length?['A',...a.flat()]:[]),...(o.S?['S',...o.S.flat()]:[])].join(';')}
const HN={FF7F66:'Coral','40E0D0':'Turquoise',FFF44F:'Lemon',E0B0FF:'Lavender',FF66E5:'Orchid','6699FF':'Cornflower',B2FF00:'Chartreuse',FFA07A:'Salmon','8AC7FF':'Sky',C6FF4D:'Lime',FF5FB8:'Hot pink',B388FF:'Violet',FFD84D:'Gold','4DD2FF':'Azure','00FFA8':'Spring green',FF8FB0:'Rose',FFC9A3:'Peach',B8FFE9:'Seafoam',FFF1A8:'Cream',FF99FF:'Soft pink','7DF9FF':'Ice blue','9DFF8A':'Mint',FFD1F0:'Pale pink',FFB347:'Orange',C9A7FF:'Lilac','7FFFD4':'Aqua','000000':'Black',FFFFFF:'White'};
const cn=P=>P.c===8?HN[P.u.slice(0,6)]||'Custom':CN[P.c];
const hex=P=>'#'+(P.c===8?P.u.slice(0,6):COL[P.c]);

/* ---------- drawing, in whole game pixels from the screen centre ---------- */
function parts(P,err=0){
  const arms=n=>{if(!P[n+'b'])return[];
    const t=P[n+'t'],l=P[n+'l'],v=P[n+'g']?P[n+'v']:l,a=P[n+'a'],s=-Math.ceil(t/2),o=P[n+'o']+(P[n+'f']?(P.m?0:4)+err*7*P[n+'e']:0),e=t%2;
    return[[-o-e-l,s,l,t,a],[o,s,l,t,a],[s,-o-e-v,t,v,a],[s,o,t,v,a]].filter(r=>r[2]>0&&r[3]>0)};
  const r=[...arms('1'),...arms('0')];if(P.d)r.push([-Math.ceil(P.z/2),-Math.ceil(P.z/2),P.z,P.z,P.a]);return r;
}
/* the game paints each part with its own outline, one after another: outer, inner (sides, then uprights), dot */
function draw(x,cx,cy,P,k,err=0){
  const col=hex(P);
  for(const r of parts(P,err)){
    const X=cx+Math.round(r[0]*k),Y=cy+Math.round(r[1]*k),W=k%1?Math.max(1,Math.round(r[2]*k)):r[2]*k,H=k%1?Math.max(1,Math.round(r[3]*k)):r[3]*k,T=P.t*k;
    if(P.h&&T&&P.o){x.fillStyle='#000';x.globalAlpha=P.o;x.beginPath();x.rect(X-T,Y-T,W+2*T,T);x.rect(X-T,Y+H,W+2*T,T);x.rect(X-T,Y,T,H);x.rect(X+W,Y,T,H);x.fill()}
    x.fillStyle=col;x.globalAlpha=r[4];x.fillRect(X,Y,W,H)}
  x.globalAlpha=1;
}
const reach=P=>{let m=1;for(const r of parts(P))m=Math.max(m,-r[0],-r[1],r[0]+r[2],r[1]+r[3]);return m+(P.h&&P.o?P.t:0)};
/* pictures are centred by what can be seen: lines with an odd width sit half a pixel off the game's own centre */
const mid=(R,o)=>{const B=R.filter(b=>b[2]*b[3]>0&&(b[4]>.03||o));if(!B.length)return[0,0];return[0,1].map(i=>-(Math.min(...B.map(b=>b[i]))+Math.max(...B.map(b=>b[i]+b[i+2])))/2)};
function thumb(P,s,max=4,exact){
  const c=mk('canvas'),d=2;c.width=c.height=s*d;c.style.cssText=`width:${s}px;height:${s}px`;c.setAttribute('aria-hidden','true');
  const k=exact?exact*d:Math.max(1,Math.min(max*d,Math.floor(s*.92/reach(P)))),[x,y]=mid(parts(P),P.h&&P.t&&P.o);draw(c.getContext('2d'),s+Math.round(x*k),s+Math.round(y*k),P,k);return c}

function icon(P,max){
  const s=88,d=2,c=mk('canvas'),o=P.h&&P.o?P.t:0,B=parts(P);c.width=c.height=s*d;c.style.cssText=`width:${s}px;height:${s}px`;c.setAttribute('aria-hidden','true');
  const x0=Math.min(...B.map(b=>b[0]))-o,x1=Math.max(...B.map(b=>b[0]+b[2]))+o,y0=Math.min(...B.map(b=>b[1]))-o,y1=Math.max(...B.map(b=>b[1]+b[3]))+o,k=Math.min(max*d,Math.floor(s*d*.86/Math.max(x1-x0,y1-y0)));
  draw(c.getContext('2d'),Math.round(s-(x0+x1)*k/2),Math.round(s-(y0+y1)*k/2),P,k);return c}

/* a crosshair as nine fixed bars, so one can slide into the next */
function bars(P){
  const none=[0,0,0,0,0],arms=n=>{if(!P[n+'b']||!P[n+'t'])return[none,none,none,none];const t=P[n+'t'],l=P[n+'l'],v=P[n+'g']?P[n+'v']:l,a=P[n+'a'],s=-Math.ceil(t/2),o=P[n+'o']+(P[n+'f']&&!P.m?4:0),e=t%2;
    return[l?[-o-e-l,s,l,t,a]:[-o,s,0,t,a],l?[o,s,l,t,a]:[o,s,0,t,a],v?[s,-o-e-v,t,v,a]:[s,-o,t,0,a],v?[s,o,t,v,a]:[s,o,t,0,a]]};
  const h=hex(P),z=P.d?P.z:0,q=-Math.ceil(z/2);
  const B=[...arms('1'),...arms('0'),[q,q,z,z,z?P.a:0]];return{m:mid(B,P.h&&P.t&&P.o),r:B,c:[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),t:P.h?P.t:0,o:P.h?P.o:0}}
const mix=(a,b,t)=>a+(b-a)*t;
function Morph(cv,fit){ // fit(w,h) gives the pixel size of one game pixel
  let from=null,to=null,t=1,dur=1,last=0,raf=0;
  const now=()=>{const e=1-(1-t)**3;return!from||t>=1?to:{m:from.m.map((v,i)=>mix(v,to.m[i],e)),r:to.r.map((b,i)=>b.map((v,j)=>mix(from.r[i][j],v,e))),c:to.c.map((v,i)=>mix(from.c[i],v,e)),t:mix(from.t,to.t,e),o:mix(from.o,to.o,e)}};
  const paint=()=>{const d=Math.min(3,devicePixelRatio||1),w=cv.clientWidth,h=cv.clientHeight;if(!w||!to)return;const W=Math.round(w*d),H=Math.round(h*d);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
    const x=cv.getContext('2d'),S=now(),k=Math.max(1,Math.round(fit(w,h)*d)),cx=Math.round(W/2+S.m[0]*k),cy=Math.round(H/2+S.m[1]*k),col=`rgb(${S.c.map(Math.round)})`;x.clearRect(0,0,W,H);
    for(const b of S.r){if(b[2]*b[3]<.05||!b[4]&&!S.o)continue;const X=cx+Math.round(b[0]*k),Y=cy+Math.round(b[1]*k),w=Math.round(b[2]*k),h=Math.round(b[3]*k),T=Math.round(S.t*k);
      if(T&&S.o>.01){x.fillStyle='#000';x.globalAlpha=S.o;x.beginPath();x.rect(X-T,Y-T,w+2*T,T);x.rect(X-T,Y+h,w+2*T,T);x.rect(X-T,Y,T,h);x.rect(X+w,Y,T,h);x.fill()}
      x.fillStyle=col;x.globalAlpha=b[4];x.fillRect(X,Y,w,h)}x.globalAlpha=1};
  const tick=n=>{t=Math.min(1,t+(n-last)/dur);last=n;paint();if(t<1)raf=requestAnimationFrame(tick)};
  new ResizeObserver(paint).observe(cv);
  return{set(P,ms=420){from=to&&now();to=bars(P);cancelAnimationFrame(raf);if(!from||still||!ms){t=1;paint()}else{t=0;dur=ms;last=performance.now();raf=requestAnimationFrame(tick)}}}}

/* ---------- describing a crosshair ---------- */
const KN={cross:'Cross',plus:'Plus',dot:'Dot',both:'Cross and dot',box:'Box',layer:'Layered',art:'Novelty'};
function kind(P){
  const v=n=>P[n+'b']&&P[n+'t']>0&&(P[n+'a']>0||P.h&&P.o>0)&&(P[n+'l']>0||P[n+'g']&&P[n+'v']>0),i=v('0');
  if(v('1'))return'layer';if(!i)return'dot';if(P.d)return'both';
  if(P['0t']>P['0l']&&P['0o']>0)return'box';return P['0o']===0&&(!P['0f']||P.m)?'plus':'cross'}
const lookKey=P=>hex(P)+(P.h?P.t+'/'+P.o:'')+JSON.stringify(parts(P));

const R=a=>a[Math.floor(Math.random()*a.length)];

/* ---------- state ---------- */
const START='0;P;c;5;h;0;0l;4;0o;2;0a;1;0f;0;1b;0';
let LOOKS=[],hl='red',wall='dark',code=START,cur=parse(START),past=[],rcode='',hist=[];
const store=()=>{try{localStorage.setItem('headlevel',JSON.stringify({wall,hl,code,base}))}catch{}};
let tt;const toast=m=>{const t=$('toast');t.textContent=m;void t.offsetWidth;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),1600)};
async function copy(text){
  let ok=true;try{await navigator.clipboard.writeText(text)}catch{const a=mk('textarea');a.value=text;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();try{ok=document.execCommand('copy')}catch{ok=false}a.remove()}
  toast(ok?'Code copied':'Copy was blocked. Select the code and copy it by hand');return ok}
/* small motions, all skipped for people who ask for less movement */
const anim=(e,k,o)=>{if(calm&&!o.keep)k=Array.isArray(k)?k.map(({transform,...f})=>f):k;if(e?.animate&&!(Array.isArray(k)&&k.every(f=>!Object.keys(f).some(x=>x!=='offset'))))return e.animate(k,{easing:'cubic-bezier(.3,.7,.2,1)',...o})};
const WAIT=2000,turn1=(b,ms=WAIT)=>anim(b.querySelector('svg'),[{transform:'rotate(0)'},{transform:`rotate(${ms>1500?1080:360}deg)`}],{duration:ms,easing:'cubic-bezier(.45,.05,.35,1)',keep:1});
/* old words fade away, new ones fade in */
const fade=(els,set,ms=420)=>{const k=els[0];if(still)return set();clearTimeout(k.ft);const a=k.out||(k.out=els.map(e=>e.animate({opacity:0},{duration:160,fill:'forwards',easing:'ease'})));k.ft=setTimeout(()=>{set();a.forEach(x=>x.cancel());k.out=null;(k.fa||[]).forEach(x=>x.cancel());k.fa=els.map((e,i)=>anim(e,{opacity:[0,1]},{duration:ms,delay:i*50,fill:'backwards',easing:'ease'}))},165)};
const say1=(e,t)=>{if(e.textContent===t)return;e.textContent=t;anim(e,{opacity:[.15,1]},{duration:380,easing:'ease'})};
const done=(b,t)=>{if(b.dataset.w)return;b.dataset.w=1;const w=b.offsetWidth,o=[...b.childNodes];b.style.minWidth=w+'px';b.replaceChildren('Copied');anim(b,[{transform:'scale(.95)'},{transform:'none'}],{duration:220});setTimeout(()=>{b.replaceChildren(...o);b.style.minWidth='';delete b.dataset.w},1300)};
const skel=n=>Array.from({length:n},()=>{const d=mk('div','t');d.append(mk('span','p'),mk('b','','x'),mk('small','','x'));return d});
function seg(el,items,get,set){el.setAttribute('role','group');el.innerHTML=items.map(([v,n])=>`<button type="button" data-v="${v}">${n}</button>`).join('');
  const show=()=>{for(const b of el.children)b.setAttribute('aria-pressed',b.dataset.v===String(get()))};el.onclick=e=>{const v=e.target.dataset.v;if(v!==undefined){set(v);show()}};show();return show}
const wallShow=$$('.walls').map(el=>{el.setAttribute('aria-label','Wall behind the crosshair');return seg(el,[['dark','Dark'],['sand','Sand'],['snow','Snow'],['foliage','Foliage']],()=>wall,v=>setWall(v))});
function setWall(v){wall=v;root.dataset.wall=v;wallShow.forEach(f=>f());store();if(!RG)return;if(still||$('v-builder').hidden)return RG.wall(v);rm.classList.add('sw');clearTimeout(swt);swt=setTimeout(()=>{RG.wall(wall);requestAnimationFrame(()=>requestAnimationFrame(()=>rm.classList.remove('sw')))},240)}
let swt;

/* ---------- tiles and the detail sheet ---------- */
function tile(o,max=4){ // o: {P,c,name,sub,look}
  const d=mk('div','t'),b=mk('button','o'),p=mk('span','p'),i=mk('button','ic');p.append(thumb(o.P,96,max));b.append(p,mk('b','',o.name),mk('small','',o.sub));b.onclick=()=>openIt(o);
  i.innerHTML=ico('copy');i.setAttribute('aria-label','Copy code for '+o.name);i.onclick=(async()=>{if(await copy(o.c)){i.innerHTML=ico('ok');setTimeout(()=>i.innerHTML=ico('copy'),1200)}});
  d.append(b,i);return d}
const lookTile=l=>{const m=l.rows[0],n=l.names.length;return{P:l.P,c:m.c,name:l.name,sub:n>1?(l.names.includes(l.name)?`and ${num(n-1)} more`:`${l.names[0]} +${num(n-1)}`):l.name===l.title?sig(l):l.title,look:l}};
/* opening one loads a copy: the library entry itself never changes */
let base=null,from='';
function openIt(o){base={c:tidy(o.c),n:o.name,s:KN[o.look?o.look.k:kind(o.P)]+', '+cn(o.P).toLowerCase()};who(o.look);load(o.c);baseUI();if(here()!=='builder'){from=view0;goTo('builder')}}
function baseUI(){const e=base&&code!==base.c;$('bn').textContent=base?base.n:'Builder';$('bs').textContent=base?(e?'Your version. The original is safe.':base.s):'Start fresh or open one from the library.';$('reset').textContent=base?'Original':'Reset';$('reset').disabled=code===(base?base.c:START)}
function who(l){const W=$('who'),L=l?l.rows.flatMap(r=>r.n.map(n=>[n,r.d?.[n],r.c])):[];W.hidden=L.length<2;if(L.length<2)return;W.open=false;W.querySelector('summary').textContent=`Listed under ${num(L.length)} names`;const D=W.querySelector('div');D.replaceChildren();
  const add=(a,z)=>{for(const[n,d,c]of L.slice(a,z)){const l=mk('div'),t=mk('span','',n);if(d)t.append(mk('em','',d));const k=mk('button','ic');k.innerHTML=ico('copy');k.setAttribute('aria-label','Copy the code listed under '+n);k.onclick=()=>copy(c);l.append(t,k);D.append(l)}};
  add(0,30);if(L.length>30){const m=mk('button','b',`Show all ${num(L.length)}`);m.onclick=()=>{m.remove();add(30)};D.append(m)}}

/* ---------- library ---------- */
const TN={'':'Everyone',p:'Pro players',s:'Streamers',n:'NoScope set',c:'Community',f:'Novelty'},ZN={'':'Any',s:'Small, up to 12 px',m:'Medium, up to 24 px',l:'Large'};
const F={q:'',t:'',k:'',c:'',z:'',o:''};let view=[],shown=0;
const size=r=>r*2<=12?'s':r*2<=24?'m':'l';
const okRow=(r,skip)=>(skip==='t'||!F.t||r.t===F.t)&&(!HIT||HIT.has(r));
const okLook=(l,skip)=>(skip==='k'||!F.k||l.k===F.k)&&(F.c===''||l.P.c===+F.c)&&(skip==='z'||!F.z||l.z===F.z)&&(!F.o||(F.o==='y')===!!(l.P.h&&l.P.o>0));
function opts(id,key,items){const el=$(id);el.onclick=e=>{const b=e.target.closest('[data-v]');if(b){F[key]=F[key]===b.dataset.v?'':b.dataset.v;lib()}};el.innerHTML=items.map(([v,n])=>`<button type="button" class="opt" data-v="${v}">${n}<span></span></button>`).join('')}
opts('f-t','t',Object.entries(TN));opts('f-k','k',[['','All shapes'],...Object.entries(KN)]);opts('f-z','z',Object.entries(ZN));opts('f-o','o',[['','Any'],['y','With outline'],['n','No outline']]);
$('f-c').innerHTML=COL.map((c,i)=>`<button type="button" data-v="${i}" style="--c:#${c}" title="${CN[i]}" aria-label="${CN[i]}"></button>`).join('')+'<button type="button" data-v="8" title="Custom" aria-label="Custom colour" style="--c:linear-gradient(135deg,#ff99ff 50%,#7df9ff 50%)"></button>';
$('f-c').onclick=e=>{const v=e.target.dataset.v;if(v!==undefined){F.c=F.c===v?'':v;lib()}};
function lib(){
  const g=$('grp').checked,so=$('sort').value;
  const hit=LOOKS.filter(l=>okLook(l)).map(l=>[l,l.rows.filter(r=>okRow(r))]).filter(x=>x[1].length);
  const nameOf=(l,r)=>HIT&&HIT.get(r).n||(HIT||F.t?r.n[0]:0)||l.name,best=(a,b)=>HIT?HIT.get(b).s-HIT.get(a).s:0;
  view=g?hit.map(([l,rs])=>{if(!HIT&&!F.t)return lookTile(l);
      const m=[...rs].sort(best)[0],h=HIT&&HIT.get(m),nm=nameOf(l,m),c=new Set(rs.flatMap(x=>x.n)).size;return{P:l.P,c:m.c,name:h&&!h.n?l.name:nm,sub:h&&!h.n?sig(l):c>1?`and ${num(c-1)} more`:l.title,look:l,pop:l.names.length,s:h?h.s:0}})
    :hit.flatMap(([l,rs])=>rs.map(r=>({P:l.P,c:r.c,name:nameOf(l,r),sub:l.title===nameOf(l,r)?sig(l):l.title,look:l,pop:r.n.length,s:HIT?HIT.get(r).s:0})));
  const pop=v=>(v.pop??v.look.names.length)*(v.look.dim?.1:1)-(v.look.dim?1:0);
  view.sort(so==='pop'?(a,b)=>(b.s||0)-(a.s||0)||pop(b)-pop(a):so==='az'?(a,b)=>a.name.localeCompare(b.name,'en',{sensitivity:'base'}):(a,b)=>(so==='small'?1:-1)*(a.look.r-b.look.r));
  const codes=hit.reduce((a,x)=>a+x[1].length,0);const pl=player();say1($('cnt'),pl?pl.n+' crosshairs':`${num(codes)} ${codes===1?'crosshair':'crosshairs'}`);sync();$('gl').textContent=codes?`Group codes that look the same (${num(hit.length)} ${hit.length===1?'look':'looks'})`:'Group codes that look the same';
  $('lg').replaceChildren();shown=0;more();$('none').hidden=view.length>0;
  const cnt=(id,f)=>{for(const b of $(id).children){const v=b.dataset.v;b.setAttribute('aria-pressed',F[f]===v);const s=b.querySelector('span');if(s&&f!=='o'&&f!=='z')s.textContent=num(LOOKS.reduce((a,l)=>a+(okLook(l,f)&&(f!=='k'||!v||l.k===v)?l.rows.filter(r=>okRow(r,f)&&(f!=='t'||!v||r.t===v)).length:0),0))}};
  cnt('f-t','t');cnt('f-k','k');cnt('f-z','z');cnt('f-o','o');for(const b of $('f-c').children)b.setAttribute('aria-pressed',F.c===b.dataset.v);
  const n=['t','k','c','z','o'].filter(k=>F[k]!=='').length;$('fc').textContent=n?' '+n:'';$('clr').disabled=!n&&!F.q;refs();$('did').hidden=!FIX;if(FIX)$('did').replaceChildren(`Nothing for ${F.q}. Showing `,mk('b','',FIX),'.')}
function more(){$('lg').append(...view.slice(shown,shown+72).map((o,i)=>{const e=tile(o);e.style.setProperty('--i',i);return e}));shown=Math.min(view.length,shown+72);$('more').hidden=shown>=view.length}
$('mb').onclick=more;const io=new IntersectionObserver(e=>{if(e[0].isIntersecting&&view.length)more()},{rootMargin:'500px'});io.observe($('more'));
let qt;const setQ=v=>{F.q=low(v);ask1();lib()};
$('q').oninput=e=>{clearTimeout(qt);const v=e.target.value;qt=setTimeout(()=>setQ(v),70)};$('q').onkeydown=e=>{if(e.key==='Enter')e.target.blur()};
$('sort').onchange=$('grp').onchange=lib;
const clear=()=>{for(const k in F)F[k]='';$('q').value='';ask1();lib()};$('clr').onclick=$('clr2').onclick=clear;
$('hf').onsubmit=e=>{e.preventDefault();goFind($('hq').value)};
$('fbtn').onclick=()=>$('fbtn').setAttribute('aria-expanded',document.querySelector('.side').classList.toggle('open'));

/* ---------- home ---------- */
const make=o=>build({P:{...DEF,f:0,'0f':0,'0a':1,'1b':0,h:0,...o},head:'',tail:''}),dotOf=o=>({'0b':0,d:1,...o});
/* ---------- search ----------
   Every look carries plain words (shape, size, line, gap, outline, colour); every code carries names and who it is listed under.
   Each typed word must match one of them. Whole words beat beginnings, names beat descriptions, and a typo falls back to the nearest word. */
const FAM=P=>{const h=hex(P),[r,g,b]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m;if(M<.16)return['black'];if(d<.12)return[M>.8?'white':'grey'];
  const H=(M===r?((g-b)/d+6)%6:M===g?(b-r)/d+2:(r-g)/d+4)*60,L=(M+m)/2;return H<14||H>=346?(L>.72?['pink']:['red']):H<42?['orange']:H<70?['yellow']:H<82?['lime','green']:H<158?['green']:H<176?['mint','green','cyan']:H<192?['cyan','blue']:H<250?['blue']:H<288?['purple']:['pink']};
const cap=t=>t[0].toUpperCase()+t.slice(1),TW={p:['pro','player'],s:['streamer','player'],n:['noscope','ours'],c:['community'],f:['fun','novelty']};
const sig=l=>l.k==='dot'?l.P.z+' px'+(l.P.h&&l.P.o?', outlined':''):[+(+l.P['0a']).toFixed(2),l.P['0l']+(l.P['0g']&&l.P['0v']!==l.P['0l']?'/'+l.P['0v']:''),l.P['0t'],l.P['0o']].join('-');
function describe(l){
  const P=l.P,k=l.k,r=l.r,i=/^(cross|plus|both)$/.test(k),out=!!(P.h&&P.o>0),fam=FAM(P),col=cn(P)==='Custom'?fam[0]:cn(P).toLowerCase();
  const sz=k==='dot'?(P.z<=2?'small':P.z>=5?'big':P.z===4?'medium':''):k==='art'?'':r<=(k==='plus'?3:5)?'small':r>=(k==='plus'?7:10)?'big':'medium',ln=i?(P['0t']<2?'thin':P['0t']>=4?'thick':''):'';
  const w=new Set([...{cross:['cross'],plus:['plus'],dot:['dot'],both:['cross','dot'],box:['circle','box'],layer:['layered'],art:['fun','novelty']}[k],...fam,...cn(P).toLowerCase().split(' ')]);
  if(sz)w.add(sz);if(ln)w.add(ln);if(out)w.add('outlined');else w.add('plain');if(i&&k!=='plus'){if(P['0o']<=1)w.add('tight');if(P['0o']>=4)w.add('open')}if(P['0f']||P['0m'])w.add('moving');if(P['0a']<.8&&P['0b']&&k!=='dot')w.add('faded');w.delete('custom');
  l.dim=.2126*parseInt(hex(P).slice(1,3),16)+.7152*parseInt(hex(P).slice(3,5),16)+.0722*parseInt(hex(P).slice(5),16)<34;l.w=w;const nm={cross:'cross',plus:'plus',dot:'dot',both:'cross with dot',box:'open circle',layer:'layered crosshair',art:'novelty'}[k];
  l.title=cap([sz==='medium'?'':sz,ln,out?'outlined':'',col,nm].filter(Boolean).join(' '))}
const SYN={};for(const[k,v]of Object.entries({small:'mini tiny little short smol',big:'large huge long',medium:'mid normal',plus:'+ pluss',dot:'dots dotted point .',cross:'crosses',circle:'round ring circles',box:'square',outlined:'outline outlines border bordered',plain:'nooutline clean',thin:'slim fine',thick:'fat bold',moving:'dynamic movement',faded:'transparent',open:'wide',tight:'close',layered:'outer double',purple:'violet',grey:'gray',pro:'pros',streamer:'streamers',fun:'funny cool',noscope:'ns'}))for(const x of v.split(' '))SYN[x]=k;
const STOP=new Set('crosshair crosshairs code codes the a an with and for of in valorant px'.split(' ')),ATT=new Set(Object.keys(SYN).map(k=>SYN[k]).concat('white','green','red','yellow','blue','pink','cyan','black','orange','lime','mint','community','player','novelty'));
let HIT=null,NAMES=new Map(),FIX='',TOK=[];
const words=q=>q.toLowerCase().replace(/[,/]+/g,' ').split(/\s+/).filter(x=>x&&!STOP.has(x)).map(x=>SYN[x]||x);
const near=(a,b)=>{const m=a.length>6?2:1;if(Math.abs(a.length-b.length)>m)return 9;let p=[...Array(b.length+1).keys()],pp;for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++){c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])c[j]=Math.min(c[j],pp[j-2]+1)}pp=p;p=c}return p[b.length]<=m?p[b.length]:9};
/* how well one typed word fits one code: [points, matching name] */
function fit1(l,r,t){
  let s=0,n='';const at=ATT.has(t);
  if(l.w.has(t))s=t==='dot'&&l.k!=='dot'?75:90;else if(TW[r.t].includes(t))s=60;else if(!at&&t.length>1)for(const w of l.w)if(w.startsWith(t)){s=38;break}
  if(t===sig(l))s=95;
  for(let i=0;i<r.n.length;i++){let x=r.l[i],q=x===t?120:x.split(/[^\p{L}\p{N}]+/u).includes(t)?70:x.startsWith(t)?(at?30:66):t.length>2&&x.includes(t)?(at?18:34):0;if(q)q+=(r.t==='p'?4:r.t==='s'?2:0)+Math.min(3,NAMES.get(x)?.c/3||0);if(q>s){s=q;n=r.n[i]}}
  return[s,n]}
function match(tok){const M=new Map();for(const l of LOOKS)for(const r of l.rows){let s=0,n='',ok=1;for(const t of tok){const[a,b]=fit1(l,r,t);if(!a){ok=0;break}s+=a;if(b)n=b}if(ok)M.set(r,{s,n})}return M}
function ask1(){
  FIX='';HIT=null;const p=F.q.startsWith('0;')&&parse(F.q);TOK=p?[]:words(F.q);
  if(p){const k=lookKey(p.P);HIT=new Map();for(const l of LOOKS)if(lookKey(l.P)===k)for(const r of l.rows)HIT.set(r,{s:1,n:''});return}
  if(!TOK.length||!LOOKS.length)return;
  const full=F.q.replace(/\s+/g,' ');HIT=match(TOK);if(TOK.length>1)for(const l of LOOKS)for(const r of l.rows){const i=r.l.findIndex(x=>x.startsWith(full));if(i>=0)HIT.set(r,{s:400,n:r.n[i]})}
  if(HIT.size)return;
  const drop=T=>{if(T.length<2)return;const ppl=T.filter(t=>!ATT.has(t)),L=[...(ppl.length&&ppl.length<T.length?[ppl]:[]),...T.map((_,i)=>T.filter((_,j)=>j!==T.length-1-i))];for(const t of L){const m=match(t);if(m.size){HIT=m;TOK=t;FIX=t.map(x=>NAMES.get(x)?.n||x).join(' ');return true}}};
  const voc=[...ATT,...new Set(LOOKS.flatMap(l=>[...l.w])),...NAMES.keys()],fx=TOK.map(t=>{if(match([t]).size||t.length<3)return t;let b=t,d=9;for(const v of voc){const e=near(t,v);if(e<d){d=e;b=v}}return b});
  if(fx.join()!==TOK.join()){const m=match(fx);if(m.size){HIT=m;TOK=fx;FIX=fx.map(t=>NAMES.get(t)?.n||t).join(' ');return}}drop(fx)}
const low=v=>(v=v.trim()).startsWith('0;')?v:v.toLowerCase();
/* ways to narrow what is on screen, with live counts */
const SZ=['small','big'],SH=[['plus'],['dot'],['cross'],['circle'],['layered'],['fun']],CO=[['white','fff'],['green','0f0'],['cyan','0ff'],['blue','4dd2ff'],['yellow','ff0'],['pink','f9f'],['purple','b388ff'],['red','f00'],['orange','ffb347']];
function people(q,n){q=q.trim().toLowerCase();if(q.length<1||ATT.has(q)||SYN[q])return[];return[...NAMES.entries()].filter(([k])=>k.startsWith(q)||q.length>2&&k.includes(q)).sort((a,b)=>(b[0]===q)-(a[0]===q)||b[0].startsWith(q)-a[0].startsWith(q)||(a[1].t==='c')-(b[1].t==='c')||('psfcn'.indexOf(a[1].t)-'psfcn'.indexOf(b[1].t))||b[1].c-a[1].c).slice(0,n).map(x=>x[1])}
function narrow(){
  const have=new Set(TOK),cnt=w=>{let n=0;for(const l of LOOKS)if(l.w.has(w)&&okLook(l))for(const r of l.rows)if(okRow(r))n++;return n},out=[];
  if(HIT&&[...HIT.values()].slice(0,400).every(h=>h.n))return out;
  const on=w=>have.has(w),add=(w,c)=>{const n=on(w)?-1:cnt(w);if(n)out.push([w,n,c])};
  TOK.filter(t=>ATT.has(t)).forEach(t=>out.push([t,-1]));const base=out.length;
  if(!SH.some(x=>on(x[0])))SH.slice(0,TOK.length?6:4).forEach(x=>add(x[0]));
  if(!SZ.some(on))SZ.forEach(x=>add(x));['thin','outlined','plain'].forEach(x=>{if(!on(x)&&!(x==='thin'&&on('dot')&&!on('cross'))&&!(x==='plain'&&on('outlined'))&&!(x==='outlined'&&on('plain')))add(x)});
  if(!CO.some(x=>on(x[0])))CO.forEach(x=>add(x[0],x[1]));
  const T=HIT?HIT.size:1e9;return out.filter((x,i)=>i<base||x[1]<T).slice(0,18)}
function refs(){
  const go=t=>{$('q').value=t;setQ(t)},box=$('ref'),L=[];
  for(const p of people(F.q,8)){if(p.n.toLowerCase()===F.q)continue;const b=mk('button','',p.n);b.append(mk('small','',num(p.c)));b.onclick=()=>go(p.n);L.push(b)}
  for(const[w,n,c]of narrow()){const b=mk('button');if(c){const i=mk('i');i.style.setProperty('--c','#'+c);b.append(i)}b.append(cap(w));if(n>0)b.append(mk('small','',num(n)));b.setAttribute('aria-pressed',n<0);b.onclick=()=>go(n<0?TOK.filter(t=>t!==w).join(' '):[...(TOK.length&&!HIT?.size?[]:TOK),w].sort((a,b)=>rank(a)-rank(b)).join(' '));L.push(b)}
  const was=box.textContent;box.replaceChildren(...L);if(was!==box.textContent)anim(box,{opacity:[.15,1]},{duration:380,easing:'ease'});box.hidden=!L.length;box.scrollLeft=0}
const rank=t=>SZ.includes(t)||t==='medium'?0:/^(thin|thick)$/.test(t)?1:/^(outlined|plain|tight|open|moving|faded)$/.test(t)?2:SH.some(x=>x[0]===t)?4:3;
/* front page: searches first, then people, then crosshairs */
const PHR=['small','big','thin','outlined','green','cyan','white','pink'];
function suggest(){const v=$('hq').value.trim(),b=$('sug');if(!LOOKS.length){b.hidden=true;return}
  const out=[],line=t=>{const n=match(words(t)).size;if(!n)return;const e=mk('button','w1');e.type='button';e.innerHTML='<svg viewBox="0 0 18 18" aria-hidden="true"><use href="#i-find"/></svg>';e.append(mk('b','',t.split(' ').map(cap).join(' ')),mk('small','',num(n)));e.onclick=()=>goFind(t);out.push(e)};
  if(!v)['small plus','big plus','outlined dot','thin cross','circle'].forEach(line);
  else{const q=words(v),last=q[q.length-1]||'',at=ATT.has(last)?last:last.length>1&&[...ATT].filter(a=>a.startsWith(last)).sort((a,b)=>rank(b)-rank(a))[0],P=people(v,4);
    if(at){const base=[...new Set([...q.slice(0,-1),at])].filter(t=>ATT.has(t)).sort((a,b)=>rank(a)-rank(b)),sh=base.some(t=>rank(t)===4);line(base.join(' '));
      for(const w of sh?PHR:['plus','dot','cross']){if(out.length>5-Math.min(2,P.length))break;const r0=rank(w);if(base.includes(w)||w==='thin'&&base.includes('dot')||r0<4&&base.some(t=>rank(t)===r0))continue;line([...base,w].sort((a,b)=>rank(a)-rank(b)).join(' '))}}
    if(P.length){if(out.length)out.push(mk('hr'));for(const p of P){const e=mk('button'),t=mk('span'),d=mk('div');e.type='button';t.append(thumb(p.P,48,2));d.append(mk('b','',p.n),mk('small','',`${{p:'Pro Player',s:'Streamer or Player',f:'Novelty',c:'Community',n:'NoScope'}[p.t]} · ${p.c} ${p.c===1?'Code':'Codes'}`));e.append(t,d);e.onclick=()=>goFind(p.n);out.push(e)}}
    if(!out.length){F.q=v.toLowerCase();ask1();if(HIT?.size&&FIX)line(FIX);F.q='';ask1();if(!out.length)out.push(mk('p','','Nothing found. Try plus, dot, a colour or a player.'))}}
  b.replaceChildren(...out);b.hidden=!out.length}
let st;$('hq').oninput=()=>{clearTimeout(st);st=setTimeout(suggest,60)};$('hq').onfocus=suggest;
document.addEventListener('pointerdown',e=>{if(!$('hf').contains(e.target))$('sug').hidden=true});
$('hf').onkeydown=e=>{const b=$('sug');if(e.key==='Escape')b.hidden=true;if(b.hidden||!/^Arrow(Up|Down)$/.test(e.key))return;e.preventDefault();const L=[$('hq'),...b.querySelectorAll('button')],i=L.indexOf(document.activeElement);L[(i+(e.key==='ArrowDown'?1:-1)+L.length)%L.length].focus()};
const goFind=v=>{clear();F.q=low(v);$('q').value=v.trim();$('sug').hidden=true;clearTimeout(st);ask1();lib();goTo('library')};
{const box=$('chips'),ALL=['TenZ','aspas','Demon1','yay','Derke','Chronicle','Boaster','f0rsakeN','ScreaM','cNed','Alfajer','Asuna','s0m','something','ZmjjKK','zekken','Less','Sacy','Jinggg','nAts','Cryocells','MaKo'],ROOM=21; // letters that fit on one line
  const on=[],free=t=>!on.includes(t),len=()=>on.join('').length,any=a=>a[Math.floor(Math.random()*a.length)];let k=0;
  while(on.length<4)on.push(any(ALL.filter(t=>free(t)&&len()+t.length+(3-on.length)*3<=ROOM)));
  box.append(...on.map(t=>{const b=mk('button');b.type='button';b.append(mk('span','',t));b.onclick=()=>goFind(b.textContent);return b}));
  if(!still)setInterval(()=>{if(document.hidden||view0!=='home'||$('sp')||box.matches(':hover,:focus-within')||!box.offsetWidth)return;
    const i=k++%4,b=box.children[i],s=b.firstChild,t=any(ALL.filter(t=>free(t)&&len()-on[i].length+t.length<=ROOM)),w=b.offsetWidth;if(!t)return;on[i]=t;
    s.animate({opacity:[1,0]},{duration:240,fill:'forwards',easing:'ease'}).finished.then(a=>{s.textContent=t;a.cancel();b.animate({width:[w+'px',b.offsetWidth+'px']},{duration:420,easing:'cubic-bezier(.2,.75,.2,1)'});s.animate({opacity:[0,1]},{duration:480,easing:'ease'})},()=>{})},5000)}


/* ---------- builder ---------- */
const sl=(k,n,max,st=1,min=0)=>`<label class="row" for="k${k}">${n}<input type="range" id="k${k}" data-k="${k}" min="${min}" max="${max}" step="${st}"><output></output></label>`;
const sw=(k,n)=>`<label class="tick" for="k${k}"><input type="checkbox" id="k${k}" data-k="${k}">${n}</label>`;
const lines=(n,len,off)=>sw(n+'b','Show')+`<div data-if="${n}b">`+sl(n+'l','Length',len)+sw(n+'g','Separate vertical length')+`<div data-if="${n}g">`+sl(n+'v','Vertical length',len)+'</div>'+sl(n+'t','Thickness',10)+sl(n+'o','Offset',off)+sl(n+'a','Opacity',1,.05)+sw(n+'m','Movement error')+sw(n+'f','Firing error')+'</div>';
const set=(t,b,o)=>`<details class="set"${o?' open':''}><summary>${t}</summary><div>${b}</div></details>`;
$('sets').innerHTML=set('Colour',`<div class="cs" id="cs">${COL.map((c,i)=>`<button type="button" data-c="${i}" style="--c:#${c}" title="${CN[i]}" aria-label="${CN[i]}"></button>`).join('')}</div><div class="hex"><button type="button" id="cp" aria-expanded="false" aria-controls="pk"><i></i>Custom colour<svg viewBox="0 0 12 8" aria-hidden="true"><path d="m1.5 1.5 4.5 4.5 4.5-4.5"/></svg></button><input class="f" id="hx" maxlength="9" spellcheck="false" autocomplete="off" autocapitalize="characters" aria-label="Colour as a hex value"></div><div class="pk" id="pk"><div><div class="sv" id="sv" tabindex="0" role="slider" aria-label="Shade" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50"><i></i></div><div class="hu"><input type="range" id="hu" min="0" max="359.9" step=".1" aria-label="Hue"><button type="button" class="ic2" id="ey" hidden title="Pick from the screen" aria-label="Pick a colour from the screen"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M11.5 5.5 14.5 8.5M13 4l1-1a2.1 2.1 0 0 1 3 3l-1 1zM12.2 6.2 4.5 13.9 3.5 16.5 6.1 15.5 13.8 7.8"/></svg></button></div><div class="cs tn" id="tn">${['FF99FF','FF5FB8','B388FF','4DD2FF','00FFA8','C6FF4D','FFD84D','FFB347'].map(c=>`<button type="button" data-h="${c}" style="--c:#${c}" title="${HN[c]}" aria-label="${HN[c]}"></button>`).join('')}</div></div></div>`,1)
 +set('Inner lines',lines('0',20,20),1)+set('Center dot',sw('d','Show')+'<div data-if="d">'+sl('z','Thickness',6,1,1)+sl('a','Opacity',1,.05)+'</div>',1)
 +set('Outlines',sw('h','Show')+'<div data-if="h">'+sl('t','Thickness',6,1,1)+sl('o','Opacity',1,.05)+'</div>',1)+set('Outer lines',lines('1',10,40))
 +set('Import a code','<form class="paste" id="pf"><input class="f" id="incode" placeholder="0;P;c;5;h;0" aria-label="Paste a crosshair code" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="b">Load</button></form><p class="err" id="perr" role="alert"></p>');
const inputs=$$('[data-k]');let before=null;
const HS={h:0,s:0,v:1},rgb=({h,s,v})=>[5,3,1].map(n=>{const k=(n+h/60)%6;return Math.round(255*(v-v*s*Math.max(0,Math.min(k,4-k,1)))).toString(16).padStart(2,'0')}).join('').toUpperCase();
const hsv=c=>{const[r,g,b]=[0,2,4].map(i=>parseInt(c.slice(i,i+2),16)/255),v=Math.max(r,g,b),d=v-Math.min(r,g,b);return{h:d?60*(v===r?((g-b)/d+6)%6:v===g?(b-r)/d+2:(r-g)/d+4):HS.h,s:v?d/v:HS.s,v}};
function load(c,push=true){const p=parse(c);if(!p)return false;if(push&&c!==code)past.push(code);if(past.length>80)past.shift();cur=p;code=tidy(c);paint();store();return true}
const edit=(k,v)=>{cur.P[k]=v;if(k==='c')tint(cur);code=build(cur);paint()},custom=v=>{cur.P.c=8;cur.P.u=v.toUpperCase()+'FF';tint(cur);code=build(cur);paint()};
const commit=()=>{if(before!==null&&before!==code){past.push(before);$('undo').disabled=false}before=null;store()};
const typed=v=>{v=v.replace(/[^0-9a-f]/gi,'');return/^(.{6}|.{8})$/.test(v)?v.slice(0,6):''};
$('sets').addEventListener('input',e=>{const t=e.target,k=t.dataset.k;if(!k&&!/^(hu|hx)$/.test(t.id))return;before??=code;if(k)edit(k,t.type==='checkbox'?+t.checked:+t.value);else if(t.id==='hu'){HS.h=+t.value;if(!HS.s||!HS.v){HS.s=HS.s||1;HS.v=HS.v||1}custom(rgb(HS))}else if(typed(t.value))custom(typed(t.value))});
/* a short or broken value never stays on show: the field always says what the code holds */
$('hx').addEventListener('change',e=>{const v=e.target.value.replace(/[^0-9a-f]/gi,'');if(v.length===3){before??=code;custom([...v].map(x=>x+x).join(''))}e.target.value=hex(cur.P)});$('hx').onkeydown=e=>{if(e.key==='Enter')e.target.blur()};$('hx').onfocus=e=>e.target.select();
$('sets').addEventListener('change',commit);
/* the colour panel: a field for shade, a strip for hue */
{const f=$('sv'),pick=e=>{const b=f.getBoundingClientRect();HS.s=Math.min(1,Math.max(0,(e.clientX-b.left)/b.width));HS.v=1-Math.min(1,Math.max(0,(e.clientY-b.top)/b.height));custom(rgb(HS))};let on=false;
  f.onpointerdown=e=>{if(e.button)return;e.preventDefault();f.focus({preventScroll:true});f.setPointerCapture(e.pointerId);on=true;before??=code;pick(e)};f.onpointermove=e=>{if(on)pick(e)};f.onpointerup=f.onpointercancel=()=>{if(on){on=false;commit()}};
  f.onkeydown=e=>{const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];if(!d)return;e.preventDefault();const n=e.shiftKey?.1:.02;before??=code;HS.s=Math.min(1,Math.max(0,HS.s+d[0]*n));HS.v=Math.min(1,Math.max(0,HS.v+d[1]*n));custom(rgb(HS));commit()};
  $('cp').onclick=()=>{const o=$('pk').classList.toggle('on');$('cp').setAttribute('aria-expanded',o);$('pk').inert=!o};$('pk').inert=true;
  $('tn').onclick=e=>{const c=e.target.dataset.h;if(c){before??=code;custom(c);commit()}};
  if(window.EyeDropper){$('ey').hidden=false;$('ey').onclick=async()=>{try{const c=(await new EyeDropper().open()).sRGBHex,n=c.match(/^rgb/)?c.match(/\d+/g).slice(0,3).map(x=>(+x).toString(16).padStart(2,'0')).join(''):typed(c);if(n){before??=code;custom(n);commit()}}catch{}}}}
$('cs').onclick=e=>{const c=e.target.dataset.c;if(c!==undefined){past.push(code);edit('c',+c);store()}};
$('undo').onclick=()=>{if(past.length)load(past.pop(),false)};$('reset').onclick=()=>load(base?base.c:START);$('bk').onclick=()=>{back=true;goTo(from||'library')};for(const k of['pointerdown','pointerup','click'])$('bk').addEventListener(k,e=>e.stopPropagation());$('bcopy').onclick=async()=>{if(await copy(code))done($('bcopy'))};
$('pf').onsubmit=e=>{e.preventDefault();$('perr').textContent=load($('incode').value)?(base=null,who(),baseUI(),''):'That is not a full crosshair code. Copy it again from the first 0 to the end.'};
function paint(){baseUI();const P=cur.P,h=hex(P);$('code').textContent=code;$('undo').disabled=!past.length;$('tail').hidden=!cur.tail;
  for(const i of inputs){const v=P[i.dataset.k];if(i.type==='checkbox')i.checked=!!v;else{i.value=v;i.style.setProperty('--p',(i.value-i.min)/(i.max-i.min)*100+'%');i.nextElementSibling.textContent=+(+v).toFixed(2)}}
  for(const d of $$('[data-if]'))d.hidden=!P[d.dataset.if];for(const b of $('cs').children)b.setAttribute('aria-pressed',+b.dataset.c===P.c);
  const n=h.slice(1);if(rgb(HS)!==n)Object.assign(HS,hsv(n));const y=$('pk').style;y.setProperty('--h','#'+rgb({h:HS.h,s:1,v:1}));y.setProperty('--x',HS.s*100+'%');y.setProperty('--y0',(1-HS.v)*100+'%');y.setProperty('--n',h);$('cp').style.setProperty('--n',h);$('hu').value=HS.h;$('sv').setAttribute('aria-valuetext',h);
  for(const b of $('tn').children)b.setAttribute('aria-pressed',P.c===8&&b.dataset.h===n);if(document.activeElement!==$('hx')||typed($('hx').value)!==n)$('hx').value=h;room()}

/* ---------- the range: loads its 3D parts the first time it is opened ---------- */
let zoom=2,dist='far',moving='',err=0,shots=0,hits=0,raf=0,ring=0,RG=null,asked=false,inView=false;
const rm=$('room'),HLC={red:'#ff3b46',purple:'#c44dff',yellow:'#fff02a'},hover=matchMedia('(hover:hover) and (pointer:fine)').matches;
seg($('zoom'),[[1,'1x'],[2,'2x'],[4,'4x']],()=>zoom,v=>{zoom=+v;rm.style.setProperty('--z',v);RG?.zoom(zoom);room()});
seg($('dist'),[['near','8 m'],['mid','14 m'],['far','25 m']],()=>dist,v=>{dist=v;RG?.dist(v)});
seg($('mv'),[['','Still'],['y','Strafing']],()=>moving,v=>{moving=v;RG?.move(!!v)});
rm.style.setProperty('--z',zoom);
$('hl').innerHTML=Object.keys(HLC).map(v=>`<button type="button" data-v="${v}" style="--c:${HLC[v]}" title="${v}" aria-label="${v} bot outline"></button>`).join('');
function setHL(v){hl=v;for(const b of $('hl').children)b.setAttribute('aria-pressed',b.dataset.v===v);RG?.hl(HLC[v]);store()}
$('hl').onclick=e=>{if(e.target.dataset.v)setHL(e.target.dataset.v)};
const script=u=>new Promise((y,n)=>{const e=document.createElement('script');e.src=u;e.onload=y;e.onerror=n;document.head.append(e)});
async function range(){
  if(RG){RG.on(inView);return}if(asked)return;asked=true;$('score').textContent='Loading the range';rm.classList.add('ld0');
  try{await script('/three.min.js');await script('/range.js');
    RG=NSRange($('g3'),{mark:document.querySelector('#ns path').getAttribute('d')});RG.zoom(zoom);RG.dist(dist);RG.move(!!moving);RG.wall(wall);RG.hl(HLC[hl]);RG.size(rm.clientWidth,rm.clientHeight);RG.on(inView);$('score').textContent='Hit the head';requestAnimationFrame(()=>rm.classList.remove('ld0'))}
  catch{RG=null;rm.classList.remove('ld0');$('g3').hidden=true;$('score').textContent='3D is off here';tip('','This browser could not start 3D, so this is a still picture')}}
/* one game pixel is one screen pixel at 1x */
const px1=()=>zoom;
function room(){cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{
  const c=$('rc'),d=Math.max(1,Math.round(devicePixelRatio||1)),w=rm.clientWidth,h=rm.clientHeight;if(!w)return;
  if(c.width!==w*d||c.height!==h*d){c.width=w*d;c.height=h*d}
  const x=c.getContext('2d'),X=Math.round(w*d/2),Y=Math.round(h*d/2);x.clearRect(0,0,c.width,c.height);
  if(ring&&err>0){x.strokeStyle='#f6f600';x.globalAlpha=err;x.lineWidth=2.5*d;x.beginPath();x.arc(X,Y,(1-err)*52*d+12*d,0,7);x.stroke();x.globalAlpha=1}
  draw(x,X,Y,cur.P,px1()*d,err);if(err>0){err=Math.max(0,err-.06);room()}else ring=0})}
function fire(){
  err=1;ring=0;if(!RG)return room();
  const hit=RG.shoot();shots++;if(!locked()&&!free)$('hint').classList.add('off');
  if(hit==='head'){hits++;ring=1;const b=$('boom');b.classList.remove('on');void b.offsetWidth;b.classList.add('on')}
  $('score').textContent=hits?`${hits} ${hits===1?'headshot':'headshots'} in ${shots} ${shots===1?'shot':'shots'}`:hit==='body'?'Body shot. Go higher':'Missed. Aim for the head';room()}
/* touch and mouse: drag looks, a tap shoots. A mouse click also locks the pointer, like in a match */
let dn=null,free=false,inside=false,pushx=0,pushy=0,edge=0;const TURN=.45,locked=()=>document.pointerLockElement===rm;
const tip=(b,t)=>{const h=$('hint'),x=mk('span');if(b)x.append(mk('b','',b),t&&' ');x.append(t);if(h.textContent===x.textContent)return;h.classList.remove('off');h.replaceChildren(x);anim(x,{opacity:[0,1]},{duration:320,easing:'ease'})};
const idle=()=>hover?tip('Click to enter',''):tip('','Drag to look, tap to shoot'),leave=()=>{free=inside=false;idle()};
/* mouse: a click goes in, then moving aims and the left button fires. If the browser will not hold the pointer, moving over the range still aims and its edges keep turning */
const goFree=()=>{if(free)return;free=true;if(hover)tip('Esc','to exit')};
function enter(){if(!RG)return;if(!rm.requestPointerLock)return goFree();try{let p;try{p=rm.requestPointerLock({unadjustedMovement:true})}catch{p=rm.requestPointerLock()}
  p?.catch?.(e=>{if(e?.name==='NotSupportedError'){const q=rm.requestPointerLock();q?.catch?.(goFree)}else if(!locked())goFree()})}catch{goFree()}setTimeout(()=>{if(!locked())goFree()},700)}
function push(){edge=0;if(!free||!inside||locked()||!(pushx||pushy))return;RG?.turn(pushx*14,pushy*9,1);edge=requestAnimationFrame(push)}
rm.onpointerdown=e=>{if(e.button)return;if(e.pointerType==='mouse'){e.preventDefault();rm.classList.add('ms');rm.focus({preventScroll:true});if(locked()||free)fire();else enter();return}dn=[e.clientX,e.clientY,0];try{rm.setPointerCapture(e.pointerId)}catch{}};
rm.onpointermove=e=>{if(!RG)return;if(e.pointerType==='mouse'){if(locked()){RG.turn(e.movementX,e.movementY,TURN);return}if(!free)return;inside=true;RG.turn(e.movementX,e.movementY,TURN);const b=rm.getBoundingClientRect(),q=(p,a)=>p<.07*a?-1:p>.93*a?1:0;pushx=q(e.clientX-b.left,b.width);pushy=q(e.clientY-b.top,b.height);if((pushx||pushy)&&!edge)edge=requestAnimationFrame(push);return}
  if(!dn)return;const dx=e.clientX-dn[0],dy=e.clientY-dn[1];dn=[e.clientX,e.clientY,dn[2]+Math.abs(dx)+Math.abs(dy)];if(dn[2]>6)RG.look(dx,dy)};
rm.onpointerup=()=>{const t=dn;dn=null;if(t&&t[2]<=10)fire()};
rm.onpointercancel=()=>dn=null;rm.onpointerleave=()=>{inside=false};
/* iOS turns a tap or a hold into its magnifier and Copy menu unless the touch itself is taken over. Pointer events still arrive, so aiming and shooting carry on */
const free1=e=>!!e.target.closest?.('button,a'),take=e=>{if(!free1(e)&&e.cancelable)e.preventDefault()};
for(const k of['touchstart','touchmove','touchend'])rm.addEventListener(k,take,{passive:false});
for(const k of['contextmenu','selectstart','dragstart','gesturestart','dblclick'])rm.addEventListener(k,e=>e.preventDefault());
rm.addEventListener('pointerdown',()=>{const q=getSelection();if(q&&!q.isCollapsed)q.removeAllRanges()});
document.addEventListener('pointerlockerror',goFree);document.addEventListener('keydown',e=>{if(e.key==='Tab')rm.classList.remove('ms')});
document.addEventListener('pointerlockchange',()=>{const l=locked();rm.classList.toggle('lock',l);if(l){free=false;tip('Esc','to exit')}else if(!free)idle()});
/* where the browser does not lend the mouse, Esc still has to let go */
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&free)leave()});
idle();
rm.onkeydown=e=>{const k={ArrowLeft:[-14,0],ArrowRight:[14,0],ArrowUp:[0,-14],ArrowDown:[0,14]}[e.key];if(k){e.preventDefault();RG?.look(...k)}else if(e.key===' '||e.key==='Enter'){e.preventDefault();fire()}};
const rmo=new IntersectionObserver(e=>{inView=e[0].isIntersecting;if(inView)range();else{RG?.on(false);if(free)leave()}});rmo.observe(rm);
document.addEventListener('visibilitychange',()=>RG?.on(inView&&!document.hidden));
const ro=new ResizeObserver(()=>{RG?.size(rm.clientWidth,rm.clientHeight);room()});ro.observe(rm);

/* ---------- random ---------- */
/* Our own deck: sizes that are proven to work, each in colours that stay readable. A design is dealt once, then not again until the deck is used up. */
const INK=[{c:0},{c:1},{c:5},{c:4},{c:6},...['7DF9FF','9DFF8A','FF99FF','C9A7FF','7FFFD4','FFB347','8AC7FF','C6FF4D','FF5FB8','B388FF','FFD84D','4DD2FF','00FFA8'].map(u=>({c:8,u:u+'FF'}))];
const DECK=[];{const T=[];
  for(const[t,l,o]of[[2,2,2],[2,3,1],[2,3,2],[2,4,1],[2,4,2],[2,4,3],[2,3,3],[2,5,2],[2,5,3],[1,3,2],[1,4,2],[1,5,2],[1,4,3]])for(const h of o<2?[0]:[0,.6,1])T.push(['cross',{'0t':t,'0l':l,'0o':o},h,l>2?'spray':'tap']);
  for(const l of[2,3,4,5])T.push(['plus',{'0t':2,'0l':l,'0o':0},0,'tap']);
  for(const z of[2,3,4])for(const h of z<3?[.6,1]:[0,.6,1])T.push(['dot',dotOf({z}),h,'tap']);
  for(const[t,l,o]of[[2,2,3],[2,3,3],[2,4,3],[2,3,4],[1,3,3],[1,4,3]])for(const h of[0,.6,1])T.push(['both',{d:1,z:t<2?1:2,'0t':t,'0l':l,'0o':o},h,l>2?'spray':'tap']);
  T.forEach(([k,o,h,use],t)=>INK.forEach((ink,i)=>DECK.push({k,o:{...o,...ink,h:h?1:0,o:h||.5},t,i,use,h})))}
let turn=0,libSeen=new Set(),POOL=null;const tag=t=>{let h=7;for(let i=0;i<t.length;i++)h=h*31+t.charCodeAt(i)|0;return h};
let seen=new Set(),use='any',want='any',rn='',last=[];const shown1=new Set();
try{seen=new Set(JSON.parse(localStorage.getItem('ns-dealt')||'[]'));const o=JSON.parse(localStorage.getItem('ns-lib')||'{}');turn=o.t||0;libSeen=new Set(o.s||[])}catch{}
const keepLib=()=>{try{localStorage.setItem('ns-lib',JSON.stringify({t:turn,s:[...libSeen]}))}catch{}};
/* library designs worth showing here: small, still, solid, listed under somebody, and not already in our deck */
function pool(){
  const ours=new Set(DECK.map(d=>lookKey(parse(make(d.o)).P)));
  return LOOKS.filter(l=>/^(cross|plus|dot|both)$/.test(l.k)&&l.r<=8&&l.r>=1.5&&!l.dim&&l.names.length&&!(l.P['0b']&&(l.P['0f']&&!l.P.m||l.P['0a']<.9))&&!(l.P.d&&l.P.a<.9)&&!(l.P['0b']&&l.P['0t']>3)&&!(l.P['0g']&&Math.abs(l.P['0v']-l.P['0l'])>2)&&(l.k==='dot'||l.P['0l']>=2)&&!(l.k!=='dot'&&l.P.h&&l.P['0o']<2)&&!(l.P.h&&l.P.t>1)&&!ours.has(lookKey(l.P))).map(l=>({l,h:tag(lookKey(l.P))}))}
function fromLib(shape,u,col){
  if(!LOOKS.length)return null;POOL=POOL||pool();
  const ok=({l})=>{const P=l.P,long=P['0b']&&P['0l']>2;return(shape==='any'||l.k===shape)&&(!col||hex(P)===col)&&(u==='any'||(u==='snow'?P.h&&P.o>=.8:u==='tap'?l.k==='dot'||l.k==='plus'||!long:long&&l.k!=='plus'))};
  const all=POOL.filter(ok);if(!all.length)return null;let L=all.filter(x=>!libSeen.has(x.h));if(!L.length){all.forEach(x=>libSeen.delete(x.h));L=all}
  for(const f of[x=>shape!=='any'||x.l.k!==last[0]?.k,x=>!!col||!last.slice(0,3).some(d=>hex({...DEF,...d.o})===hex(x.l.P))]){const a=L.filter(f);if(a.length)L=a}
  const{l,h}=R(L);libSeen.add(h);last=[{k:l.k,i:-1,t:-1,o:l.P},...last].slice(0,12);
  const row=l.rows.find(r=>r.n.length),n=row.n[0],m=l.names.length-1;
  return{c:row.c,n,look:l,w:`From the library. ${l.title}. `+(m?`${num(m)} more ${m>1?'players are':'player is'} listed with it.`:l.k==='dot'?'Hides very little.':l.k==='plus'?'Easy to centre.':l.k==='both'?'Dot and lines together.':'Leaves the head visible.'),s:'Library'}}
function deal(shape,u,ink,keep){
  let tint=null;if(ink===-1){tint=parse(rcode).P;ink=undefined}
  if(!DECK.some(d=>(shape==='any'||d.k===shape)&&(u==='any'||(u==='snow'?d.h===1:d.use===u))))u='any';
  const ok=(d,i)=>(shape==='any'||d.k===shape)&&(u==='any'||(u==='snow'?d.h===1:d.use===u))&&(ink===undefined||d.i===ink),fresh=()=>DECK.map((d,i)=>[d,i]).filter(([d,i])=>ok(d)&&!seen.has(i)&&!shown1.has(i));
  let L=fresh();if(!L.length){DECK.forEach((d,i)=>{if(ok(d)){seen.delete(i);shown1.delete(i)}});L=fresh()}
  const far=f=>{const a=L.filter(f);if(a.length)L=a};
  /* not the shape, colour or size that just came up */
  if(ink===undefined)far(([d])=>!last.slice(0,6).some(x=>x.i===d.i));far(([d])=>!last.slice(0,8).some(x=>x.t===d.t));if(shape==='any'){far(([d])=>last[0]?.k!==d.k);const k=R([...new Set(L.map(x=>x[0].k))]);far(([d])=>d.k===k)}
  let[d,i]=R(L);if(tint)d={...d,o:{...d.o,c:tint.c,u:tint.u}};last=[d,...last].slice(0,12);if(keep){seen.add(i);try{localStorage.setItem('ns-dealt',JSON.stringify([...seen]))}catch{}}else shown1.add(i);return say(d)}
const hue=P=>({'Ice blue':'Ice','Soft pink':'Blush','Hot pink':'Candy','Spring green':'Jade',Orange:'Amber'})[cn(P)]||cn(P);
function say(d,word){
  const c=make(d.o),P=parse(c).P,k=d.k,g=P['0o'],t1=P['0t']<2;
  const v={dot:P.z<3?'Pin':P.z<4?'Bead':'Stud',plus:P['0l']<3?'Stub':P['0l']<4?'Plus':'Blade',cross:t1?'Wire':g>2?'Gate':P['0l']<3?'Stitch':g<2?'Clamp':'Frame',both:t1?'Scope':'Lock'}[k];
  const one={dot:'Hides very little. Made for single taps.',plus:'No gap, so it is easy to centre far away.',cross:t1?'One pixel thin, precise on far angles.':g>2?'An open middle that frames the head.':g>1?'A small gap keeps the head visible.':'Tight around the head, quick to line up.',both:'The dot marks the spot, the lines guide you.'}[k];
  const f=FAM(P)[0],two=P.h?'The outline holds up on pale walls.':{white:'White suits most walls, less so snow.',yellow:'Bright even in dark corners.',orange:'Bright even in dark corners.',pink:'Rarely blends into a wall.',purple:'Rarely blends into a wall.'}[f]||(/green|lime|mint/.test(f)?'Easy to see, a little less on plants.':'Stands out on sand and stone.');
  return{c,n:hue(P)+' '+(word||v).toLowerCase(),w:one+' '+two,s:{dot:'Single shots',plus:'Long range',cross:t1?'Far angles':'All-round',both:'Versatile'}[k]}}
seg($('ru'),[['any','Anything'],['tap','Taps'],['spray','Sprays'],['snow','Bright maps']],()=>use,v=>{use=v;roll()});
seg($('rk'),[['any','Any'],['cross','Cross'],['plus','Plus'],['dot','Dot'],['both','Cross and dot']],()=>want,v=>{want=v;roll()});
const BM=Morph($('bigc'),(w,h)=>Math.floor(Math.min(w,h)/26));
let rlook;function showR(o,fast){rcode=o.c;rlook=o.look;const P=parse(o.c).P;rn=o.n;BM.set(P,fast?420:760);
  fade([$('rname'),$('rwhy'),$('rcode'),$('real')],()=>{$('real').replaceChildren(thumb(P,60,1,1));$('rcode').textContent=o.c;$('rname').textContent=o.n;fitName();$('rwhy').textContent=o.w})}
function fitName(){const e=$('rname'),w=e.clientWidth;if(!w)return;e.style.fontSize='';const n=e.scrollWidth;if(n>w)e.style.fontSize=Math.max(17,Math.floor(34*w/n*10)/10)+'px'}
new ResizeObserver(fitName).observe($('rname'));
const INKOF=()=>last.find(d=>make(d.o)===rcode)?.i??INK.findIndex(k=>hex({...DEF,...k})===hex(parse(rcode).P));
function roll(){const lk=$('lock').checked&&rcode;let o=turn%4===3?fromLib(want,use,lk?hex(parse(rcode).P):''):null;
  if(o)turn++;else{o=deal(want,use,lk?INKOF():undefined,true);if(turn%4<3)turn++}keepLib();showR(o);
  hist=[o,...hist].slice(0,12);$('hist').replaceChildren(...hist.map(o=>{const b=mk('button');b.append(thumb(parse(o.c).P,56,2));b.setAttribute('aria-label','Show '+o.n+' again');b.onclick=()=>showR(o,1);return b}));[...$('hist').children].forEach((e,i)=>anim(e,i?[{transform:'translateX(-72px)'},{transform:'none'}]:{opacity:[0,1]},{duration:i?420:520,delay:i?0:180,fill:'backwards'}))}
$('roll').onclick=()=>{turn1($('roll'),900);roll()};$('rcopy').onclick=async()=>{if(await copy(rcode))done($('rcopy'))};$('redit').onclick=()=>openIt({P:parse(rcode).P,c:rcode,name:rn,look:rlook});
function sheet(){$('sheet').replaceChildren(...['cross','dot','both','plus','cross','dot','cross','both','plus','cross','dot','cross','both','plus','cross','dot'].map((k,i)=>{const o=i%4===3&&fromLib(k,'any','')||deal(k,'any'),P=parse(o.c).P,e=tile({P,c:o.c,name:o.n,sub:o.s,look:o.look});e.style.setProperty('--i',i);return e}))}
/* ---------- turning over ----------
   Clock time is UTC, so everybody sees the same front page: new picks every four hours from midnight, a fresh random deck at midnight. */
let SHIFT=0,told=0;const NEXT=/^\/reset\/*$/i.test(location.pathname);
const tell=async post=>{told=Date.now();for(let i=0;i<(post?2:1);i++)try{const r=await fetch('/api/turn',post?{method:'POST'}:{});if(!r.ok)throw 0;const{n}=await r.json();if(Number.isInteger(n)){SHIFT=n;return}}catch{}};
if(/^\/sync\/*$/i.test(location.pathname))fetch('/api/sync',{method:'POST',keepalive:true}).catch(()=>{});
const PERIOD=144e5,HALF=432e5,DAY=864e5;let OFF=0;const now=()=>Date.now()+OFF,slot=()=>Math.floor(now()/PERIOD)+SHIFT;
const setTime=r=>{const d=Date.parse(r.headers.get('date')||''),a=+r.headers.get('age')||0;if(d){const o=d+a*1000-Date.now();if(Math.abs(o)>45e3)OFF=o}};
const dice=n=>()=>{n=n+0x6D2B79F5|0;let t=Math.imul(n^n>>>15,1|n);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const mixUp=(a,f)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(f()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
/* Twelve that differ in colour and in size. Every set is plain dots, plusses and crosses among named ones.
   Three sets in a row share no design and no name: the deck is cut in three, and the words are walked through in order. */
const ORDER='cross dot plus both cross plus dot cross both plus dot cross'.split(' '),WORDS={
  dot:'Pin Bead Speck Ember Pixel Pearl Seed Spark Opal Comet Stud Berry Drop Moon Bulb Grain Star'.split(' '),
  plus:'Blade Crane Bolt Pivot Petal Nail Kite Rivet Stub Mast Hinge Thorn Arrow Sword Axle'.split(' '),
  cross:'Frame Talon Gate Hawk Lens Clamp Arch Portal Wire Falcon Ridge Stitch Lamp Drone Fence Signal Raven Grid Tower'.split(' '),
  both:'Scope Radar Orbit Lock Buoy Target Planet Pulse Vault Crown Iris Flare Sonar Wheel Eye'.split(' ')};
function goodPick(n){
  const g=n%3,D=mixUp(DECK.map((d,i)=>[d,i]),dice(Math.imul(n,2654435761))).filter(([d])=>(d.i+d.t)%3===g),ink=new Set(),tp=new Set(),had={},out=[];
  for(let q=0;q<12;q++){const k=ORDER[(q+n*5)%12],c=had[k]=(had[k]??-1)+1,plain=!c&&k!=='both',free=([d])=>d.k===k&&!ink.has(d.i)&&(!plain||d.i%3===g),[d]=D.find(x=>free(x)&&!tp.has(x[0].t))||D.find(free)||D.find(([d])=>d.k===k&&!ink.has(d.i));
    ink.add(d.i);tp.add(d.t);const W=WORDS[k],per=k==='cross'?3:2;out.push(say(d,plain?k:W[(n*per+c-(k==='both'?0:1))%W.length]))}
  return out}
/* everybody in the world gets the set of this turn */
const goodSet=()=>goodTiles(goodPick(slot()));
try{localStorage.removeItem('ns-good')}catch{}
function goodTiles(L){
  return L.map((o,i)=>{const e=tile({P:parse(o.c).P,c:o.c,name:o.n,sub:o.s},4);e.style.setProperty('--i',i);return e})}
/* dim the old ones, then bring the new ones in */
const swap=(id,put)=>{const g=$(id);if(still||!g.children.length)return put();if(g.classList.contains('ld'))return;g.classList.add('ld');setTimeout(()=>{g.classList.remove('ld');put()},WAIT)};
const good=f=>$('good').replaceChildren(...f());
$('goodb').onclick=()=>clear();
let ROWS=[],at=slot();
/* Sixteen pros, a new mix every 12 hours, the same for everybody. Only codes listed under a pro, only clean ones,
   no look twice, and nobody from the two sets before. */
const CLEAN=(l,h=hex(l.P),n=i=>parseInt(h.slice(i,i+2),16))=>/^(cross|plus|dot|both)$/.test(l.k)&&l.r<=9&&l.r>=1.5&&.2126*n(1)+.7152*n(3)+.0722*n(5)>70&&!(l.P['0b']&&(l.P['0a']<.8||l.P['0t']>3||l.P['0f']&&!l.P.m))&&!(l.P.d&&l.P.a<.8)&&!(l.P.h&&l.P.o&&(l.P.t>1||l.k==='plus'||l.k!=='dot'&&l.P['0o']<(l.k==='both'?3:2)))&&!(l.k==='both'&&(l.P['0o']<2||l.P.z>3));
const TEAM=new Set('heat frz jzz murizzz rglmeister nozwerr daveeys jawgemo foxy9 carpe sylvan skrossi ayrin bazzi lightningfast lmemore garnets anthem reita suggest borkum jessievash dubstep boo turko brave wolfen cender twisten molsi qw1 mojj biank rin yuicaw yuchen mimi t3xture meteor buzz rb crws foxz laz dep crow tennn fns marved sayf khalil mazin koldamenta trexx sheydos xeta ban intro bang runi jakee bcj c0m boostio valyn klaus mazino tacolilla melser hoody fit1nho avova keloqz zeek monyet invy haodong whzy'.split(' '));
const TURNS='cross dot plus cross both cross plus dot cross plus cross both dot cross plus cross'.split(' ');let PROS;
function proList(){const by=new Map();
  for(const l of LOOKS)if(CLEAN(l))for(const r of l.rows)if(r.t==='p')for(const n of r.n){const e=NAMES.get(n.toLowerCase()),d=r.d?.[n];if(e.t==='p'&&!/^(kyedae|tarik|shroud|wtcn|myth|pokimane|timthetatman|iitztimmy|nadeshot|summit1g|ninja|disguised toast|tenz fan|prosettings|valorant|jasonr|flexinja|kanpeki|mendo|curry|0recoil|dantedeu5|sirmaza|kicks|inspire|veqaj|al0rante|tex)$/i.test(n)&&(d||e.c>1||TEAM.has(n.toLowerCase())))(by.get(e.n)||by.set(e.n,[]).get(e.n)).push({l,r,n:e.n,d})}
  return[...by].sort((a,b)=>a[0]<b[0]?-1:1).map(x=>x[1])}
function proPick(t){PROS=PROS||proList();
  const f=dice(Math.imul(t,2654435761)+5),L=mixUp(PROS.filter((_,i)=>i%3===(t%3+3)%3),f),used=new Set(),look=new Set(),word=new Set(),ink={},out=[];
  for(const k of mixUp(TURNS,f)){const all=L.flatMap(a=>used.has(a[0].n)?[]:a.filter(o=>!look.has(o.l)&&!word.has(o.l.title))),o=all.find(o=>o.l.k===k&&(ink[hex(o.l.P)]||0)<4)||all.find(o=>(ink[hex(o.l.P)]||0)<4&&o.l.k!==out.at(-1)?.l.k)||all[0];if(!o)break;
    used.add(o.n);look.add(o.l);word.add(o.l.title);ink[hex(o.l.P)]=(ink[hex(o.l.P)]||0)+1;out.push(o)}
  return out}
const pros=()=>ROWS.length?proPick(Math.floor(now()/HALF)).map(({l,r,n,d},i)=>{const e=tile({P:l.P,c:r.c,name:n,sub:d||l.title,look:l},5);e.style.setProperty('--i',i);return e}):[];
function newDay(){const d=String(Math.floor(now()/DAY));let was=d;try{was=localStorage.getItem('ns-day');localStorage.setItem('ns-day',d)}catch{}
  if(was===d)return;seen=new Set();libSeen=new Set();shown1.clear();turn=0;keepLib();try{localStorage.removeItem('ns-dealt')}catch{}}
/* the countdown: only the digits that change roll over */
const T6=$('tm');T6.innerHTML='<i></i><i></i><s>:</s><i></i><i></i><s>:</s><i></i><i></i>';const CELLS=[...T6.querySelectorAll('i')];
const digit=(c,v)=>{if(c.dataset.v===v)return;const o=c.firstChild,n=mk('b','',v);c.dataset.v=v;if(!o||still||!c.offsetWidth)return c.replaceChildren(n);while(c.children.length>1)c.firstChild.remove();const p=c.firstChild;c.append(n);
  anim(p,[{transform:'none',opacity:1},{transform:'translateY(-85%)',opacity:0}],{duration:420,fill:'forwards'});anim(n,[{transform:'translateY(85%)',opacity:0},{transform:'none',opacity:1}],{duration:420});setTimeout(()=>p.remove(),430)};
let minute=-1,today=-1,half=Math.floor(now()/HALF);
function clock(){
  const l=Math.ceil((PERIOD-now()%PERIOD)/1e3)%14400,p=[l/3600,l/60%60,l%60].map(x=>String(Math.floor(x)).padStart(2,'0')).join('');CELLS.forEach((c,i)=>digit(c,p[i]));
  if(minute!==Math.floor(l/60)){minute=Math.floor(l/60);T6.setAttribute('aria-label',`${Math.floor(minute/60)} hours ${minute%60} minutes`)}
  if(today!==(today=Math.floor(now()/DAY)))newDay();
  if(slot()!==at){at=slot();swap('good',()=>good(goodSet))}
  if(half!==(half=Math.floor(now()/HALF)))swap('feat',()=>$('feat').replaceChildren(...pros()))}
(function beat(){setTimeout(()=>{if(!document.hidden){clock();if(view0==='home'&&Date.now()-told>12e4)tell()}beat()},1000-now()%1000+8)})();document.addEventListener('visibilitychange',()=>{if(!document.hidden)clock()});
$('sheetb').onclick=()=>{if($('sheet').classList.contains('ld'))return;turn1($('sheetb'));swap('sheet',sheet)};

/* ---------- guide and saved ---------- */
/* four answers, one crosshair */
const G={a:'mix',b:'red',c:'no',d:'m'},FM=Morph($('fitc'),(w,h)=>Math.max(4,Math.floor(Math.min(w,h)/24)));let fit=null;
function fitted(){
  const col=G.c==='bright'?(G.b==='purple'?[1,'Green']:[5,'Cyan']):G.c==='dark'?(G.b==='yellow'?[5,'Cyan']:[4,'Yellow']):G.c==='plants'?(G.b==='purple'?[0,'White']:[6,'Pink']):G.b==='yellow'?[5,'Cyan']:[1,'Green'];
  const z={s:0,m:1,l:2}[G.d],o={c:col[0],h:G.c==='bright'?1:0,o:1};let n,w;
  if(G.a==='tap'){Object.assign(o,dotOf({z:2+z}));n='dot';w='Shows the exact spot and hides little.'}
  else if(G.a==='spray'){Object.assign(o,{'0l':3+z,'0o':2,'0t':2});n='cross';w='Open middle, with lines for the spray.'}
  else{Object.assign(o,{'0l':2+z,'0o':3,'0t':2,d:1,z:2});n='cross and dot';w='Dot for the first bullet, lines after.'}
  const c=make(o);fit={c,P:parse(c).P,name:col[1]+' '+n};FM.set(fit.P,420);const why=w+' '+(G.c==='bright'?`${col[1]} with an outline for pale walls.`:G.c==='dark'?`${col[1]} is bright in dark corners.`:G.c==='plants'?`${col[1]} stands out from plants.`:`${col[1]} is clear of a ${G.b} outline.`);fade([$('fitn'),$('fitw')],()=>{$('fitn').textContent=fit.name;$('fitw').textContent=why})}
const ask=(id,k,items)=>seg($(id),items,()=>G[k],v=>{G[k]=v;fitted()});
ask('g1','a',[['tap','Single taps'],['spray','Sprays'],['mix','Bit of both']]);ask('g2','b',[['red','Red'],['purple','Purple'],['yellow','Yellow']]);ask('g3q','c',[['no','I do not'],['bright','Bright walls'],['dark','Dark corners'],['plants','Plants']]);ask('g4','d',[['s','Small'],['m','Medium'],['l','Large']]);fitted();
$('fitcopy').onclick=async()=>{if(await copy(fit.c))done($('fitcopy'))};$('fitopen').onclick=()=>openIt(fit);
/* each setting at three values */
const B={c:5,'0l':4,'0o':2,'0t':2};
$('setx').append(...[['Length','Longer lines are easier to find, but they cover more of the target. 3 or 4 is a safe start.',[2,4,7].map(v=>[v,{...B,'0l':v}])],
 ['Thickness','2 sits evenly on the pixel grid. 1 is finer but sits one pixel off centre.',[1,2,4].map(v=>[v,{...B,'0t':v}])],
 ['Offset','The gap from the centre. 0 makes a plus. 2 or 3 leaves the head visible.',[0,2,4].map(v=>[v,{...B,'0o':v}])],
 ['Outlines','A dark border around every part. Turn it on if pale walls swallow your crosshair.',[['Off',B],['Half',{...B,h:1,o:.5}],['Full',{...B,h:1,o:1}]]],
 ['Center dot','Marks the exact spot. On its own it hides the least. With lines it helps you find the centre.',[['Off',{...B,'0o':3}],['With lines',{...B,'0o':3,d:1}],['Alone',dotOf({c:5,z:3})]]],
 ['Firing error','Lines move apart while you shoot. Good for learning to stop and reset, distracting later.',[['Off',B],['On',{...B,'0f':1}],['Very wide',{...B,'0f':1,'0o':5}]].slice(0,2)]].map(([n,t,v])=>{
  const d=mk('div'),g=mk('div','cmp');g.style.gridTemplateColumns=`repeat(${v.length},minmax(0,1fr))`;for(const[l,o]of v){const c=make(o),b=mk('button');b.append(thumb(parse(c).P,84,4,4),mk('span','',String(l)));b.setAttribute('aria-label',`${n} ${l}, open in builder`);b.onclick=()=>openIt({P:parse(c).P,c,name:`${n}: ${l}`});g.append(b)}
  d.append(g,mk('h3','',n),mk('p','',t));return d}));
{const cs=[['White',{c:0}],['Green',{c:1}],['Cyan',{c:5}],['Yellow',{c:4}],['Pink',{c:6}],['Red',{c:7}],['White, outlined',{c:0,h:1,o:1}]],W=$('wl');W.append(mk('span','h',''),...cs.map(c=>mk('span','h',c[0])));
 for(const[n,b]of[['Dark','#2c2d30'],['Sand','#c39a63'],['Snow','#ccdae3'],['Foliage','#4f6f42']]){W.append(mk('span','r',n));for(const[k,o]of cs){const d=mk('span');d.style.background=b;d.title=k+' on '+n.toLowerCase();d.append(thumb(parse(make({...B,...o})).P,48,3,3));W.append(d)}}}
{const u=20,X=260,Y=205,P=parse('0;P;o;1;d;1;0l;4;0o;3;0a;1;0f;0;1b;0').P;let s='';
for(const r of parts(P))s+=`<rect x="${X+r[0]*u-10}" y="${Y+r[1]*u-10}" width="${r[2]*u+20}" height="${r[3]*u+20}" fill="#0c0c0d"/><rect x="${X+r[0]*u}" y="${Y+r[1]*u}" width="${r[2]*u}" height="${r[3]*u}" fill="#f0efec"/>`;
const L=(d,x,y,t,a='start')=>`<path d="${d}" fill="none" stroke="#8f8f8e" stroke-width="1.5"/><text x="${x}" y="${y}" text-anchor="${a}">${t}</text>`;
$('anat').innerHTML=s+L('M320 160v-14M320 153h80M400 160v-14',360,136,'Length','middle')+L('M106 185h-14M99 185v40M106 225h-14',84,210,'Thickness','end')+L('M294 205h12M300 205v60M294 265h12M300 254l28 12',334,272,'Offset')+L('M240 185L186 112',180,104,'Center dot','end')+L('M286 330L334 342',340,347,'Outline')}
/* ---------- views ---------- */
const V=$$('.v').map(v=>v.id.slice(2));
let view0='home',back=false;const ypos={},PATHS=true;
const here=()=>{const p=(PATHS&&location.pathname!=='/'?location.pathname:location.hash).slice(1);return V.includes(p)?p:p.startsWith('player/')?'library':'home'};
/* the address follows the search: one player on show is /player/name */
function sync(){if(!PATHS||view0!=='library'||!LOOKS.length)return;const p=player(),u=p?'/player/'+p.s:'/library';if(location.pathname!==u)history.replaceState(null,'',u);named('library')}
function fromPath(){if(!PATHS||!LOOKS.length||!location.pathname.startsWith('/player/'))return;const p=byName(location.pathname.slice(8));if(p&&player()!==p){for(const k in F)F[k]='';F.q=p.n.toLowerCase();$('q').value=p.n;ask1();lib();return true}}
function named(){}
const goTo=id=>{if(!PATHS){location.hash=id;return}if(here()===id&&id===view0){if(id==='library'&&location.pathname!=='/library')clear();return scrollTo({top:0,behavior:'smooth'})}history.pushState(null,'',id==='home'?'/':'/'+id);turnTo()};
const NAMES0={"library": "Library", "builder": "Builder", "random": "Random", "guide": "Guide"},TITLE="NoScope Valorant Crosshairs";
named=id=>{if(location.pathname.startsWith('/player/')&&!LOOKS.length)return;const p=id==='library'&&player();document.title=p?p.n+' Crosshair Code | '+TITLE:NAMES0[id]?NAMES0[id]+' | '+TITLE:TITLE;document.querySelector('link[rel=canonical]').href=location.origin+(id==='home'?'/':p?'/player/'+p.s:'/'+id)};
function route(first){const id=here();named(id);if(first!==true)ypos[view0]=lastY;for(const v of V)$('v-'+v).hidden=v!==id;for(const a of $$('header nav a'))a.getAttribute('href').slice(1)===id?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');
  $('bk').hidden=!(id==='builder'&&from);if(first!==true)scrollTo(0,back?ypos[id]||0:0);back=false;view0=id;lastY=scrollY;shade();sync();if(id==='builder')opened.then(()=>view0==='builder'&&room());}
let lastY=0;const HERO=document.querySelector('.hero'),shade=()=>root.classList.toggle('low',view0==='home'&&scrollY<HERO.offsetHeight-40);addEventListener('scroll',()=>{lastY=scrollY;shade()},{passive:true});
const page=document.querySelector('main');let rt,ra;
const turnTo=()=>{if(still)return route();clearTimeout(rt);ra?.cancel();ra=page.animate({opacity:0},{duration:150,fill:'forwards',easing:'ease'});rt=setTimeout(()=>{route();ra.cancel();ra=page.animate({opacity:[0,1]},{duration:420,easing:'ease'})},155)};
addEventListener('popstate',()=>{back=true;fromPath();turnTo()});history.scrollRestoration='manual';
/* old links with a hash still open the right page, and the hash goes away */
/* an address that is not a page (404.html is this same file): the opening plays and it is the home page */
{const p=location.pathname.slice(1).replace(/\/+$/,'').toLowerCase(),d=document.documentElement.dataset.player;if(d&&p==='player/'+d){if(location.pathname!=='/'+p)history.replaceState(null,'','/'+p)}else if(location.pathname!=='/'+p||p&&!V.includes(p))history.replaceState(null,'','/'+(V.includes(p)&&p!=='home'?p:'')+(p?location.hash:''))}
if(location.hash){const h=location.hash.slice(1);history.replaceState(null,'',V.includes(h)&&h!=='home'?'/'+h:location.pathname)}
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="/"]');if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target)return;const id=a.getAttribute('href').slice(1)||'home';if(V.includes(id)){e.preventDefault();goTo(id)}});
anim(page,{opacity:[0,1]},{duration:500,easing:'ease'});
document.addEventListener('click',e=>{const g=e.target.closest('[data-go],[data-shape]');if(g){clear();if(g.dataset.go)F.t=g.dataset.go;else F.k=g.dataset.shape;lib()}});

/* ---------- opening ---------- */
const SPL=$('sp').cloneNode(true);let phase=0;
/* a phone browser may load the page before it shows it, or slide it up first: wait for that, or the start is missed */
const onScreen=async()=>{
  if(document.readyState!=='complete')await Promise.race([new Promise(f=>addEventListener('load',f,{once:true})),new Promise(f=>setTimeout(f,2500))]);
  while(document.visibilityState!=='visible')await new Promise(f=>document.addEventListener('visibilitychange',f,{once:true}));
  await new Promise(f=>setTimeout(f,300));await calmed()};
const PACE=.66; // 1 was the first speed
async function splash(work,load){
  let e=$('sp');const again=!!work;if(again){if(e)return;e=SPL.cloneNode(true);document.body.append(e)}if(!e)return;
  const q=s=>e.querySelector(s),k=q('.k'),m=q('svg'),out='cubic-bezier(.2,.75,.2,1)',io='cubic-bezier(.65,0,.2,1)',mv=(n,f,d,t,z=out)=>n.animate(f,{duration:d*PACE,delay:t*PACE,easing:z,fill:'both'});let gone=false;
  root.classList.add('opening');e.style.animation='none';m.style.transform='translate(3.309em,-.96em) scale(1)';
  if(again)mv(q('.sk'),[{opacity:0},{opacity:1}],220,0,'ease');else await onScreen();
  phase=1;
  /* first the mark, with nothing else going on; the heavy work is done while it stands still */
  const b=again?240:60,from=['-86px,44px','14px,-86px','96px,-34px','86px,52px'];
  await Promise.all([...m.children].map((p,i)=>(mv(p,[{opacity:0},{opacity:1}],620,b+i*130,'ease'),mv(p,[{transform:`translate(${from[i]})`},{transform:'translate(0px,0px)'}],980,b+i*130,'cubic-bezier(.2,.7,.2,1)').finished))).catch(()=>0);await new Promise(f=>setTimeout(f,120*PACE));
  if(again)try{work()}catch{}else await load?.();await calmed();
  const t=60;
  mv(m,[{transform:'translate(3.309em,-.96em) scale(1)'},{transform:'translate(0,0) scale(.4762)'}],540,t+110,io);
  mv(q('.s'),[{clipPath:'inset(0 -1em 100% -1em)'},{clipPath:'inset(0 -1em 0 -1em)'}],250,t+500,'cubic-bezier(.5,0,.2,1)');
  const w=[...e.querySelectorAll('.x i')].map((i,n)=>mv(i,[{transform:'translateX(calc(-100% - 1.5em))'},{transform:'translateX(0)'}],820,t+720+n*80,'cubic-bezier(.35,.05,.15,1)'));
  w[1].finished.then(()=>setTimeout(land,170*PACE),()=>end(1));
  function land(){ // measured now, so a turned phone or a late font still lands right
    if(gone)return;const a=k.getBoundingClientRect(),h=document.querySelector('.logo svg').getBoundingClientRect(),z=h.width/(3.801*parseFloat(getComputedStyle(k).fontSize));
    mv(k,[{transform:'none'},{transform:`translate(${h.left-a.left}px,${h.top-a.top}px) scale(${z})`}],560,0,io).finished.then(()=>end(),()=>{});mv(q('.sk'),[{opacity:1},{opacity:0}],460,90,'ease')}
  function end(quick){if(gone)return;gone=true;root.classList.remove('opening');e.style.pointerEvents='none';e.style.animation='none';mv(e,[{opacity:1},{opacity:0}],quick?260:120,0,'ease');setTimeout(()=>e.remove(),(quick?270:130)*PACE+10);openNow()}}

/* the logo goes home the way the site opens */
document.addEventListener('click',e=>{if(!e.target.closest?.('.logo')||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();e.stopPropagation();if($('sp'))return;
  splash(()=>{back=false;if(view0!=='home'){if(PATHS){history.pushState(null,'','/');route()}else location.hash='home'}scrollTo(0,0)})},true);

/* ---------- pull down to reload ----------
   From the top of any page. The crosshair closes as you pull; let go once it is yellow. */
{const e=$('pull'),A=[...e.querySelectorAll('rect')],DIR=[[0,-1],[0,1],[-1,0],[1,0]],GO=66,HOLD=60;let on=0,y0=0,x0=0,d=0,busy=false;
  const at=(v,soft)=>{const k=Math.min(1,v/GO),g=9-7*k,t=soft?'.34s cubic-bezier(.2,.75,.2,1)':'0s';page.style.transition='transform '+t;page.style.transform=v?`translateY(${v}px)`:'';
    e.style.transition=`transform ${t},opacity ${soft?'.25s':'0s'},color .15s`;e.style.transform=`translateY(${v/2}px)`;e.style.opacity=Math.max(0,Math.min(1,(v-10)/26));e.classList.toggle('ok',v>=GO||busy);A.forEach((r,i)=>r.setAttribute('transform',`translate(${DIR[i][0]*g} ${DIR[i][1]*g})`))};
  const rest=()=>{at(0,1);setTimeout(()=>{if(!on&&!busy)page.style.transition=''},360)},nap=n=>new Promise(f=>setTimeout(f,n));
  async function again(){busy=true;e.classList.add('go');at(HOLD,1);await nap(750);
    location.reload()}
  addEventListener('touchstart',t=>{const n=t.target.closest?.('#room,.sv,input,select,textarea,[contenteditable]'),f=document.activeElement;on=!busy&&!$('sp')&&t.touches.length===1&&scrollY<=0&&!n&&!f?.matches?.('input:not([type=range]):not([type=checkbox]):not([type=color]),select,textarea')?1:0;y0=t.touches[0].clientY;x0=t.touches[0].clientX;d=0},{passive:true});
  addEventListener('touchmove',t=>{if(!on)return;const y=t.touches[0].clientY-y0,x=t.touches[0].clientX-x0;if(t.touches.length>1){on=0;return rest()}
    if(on===1){if(y<=0||Math.abs(x)>y||scrollY>0){on=0;return}on=2}
    if(t.cancelable)t.preventDefault();d=Math.max(0,130*(1-Math.exp(-y/210)));at(d)},{passive:false});
  addEventListener('touchend',()=>{const was=on;on=0;if(was===2)d>=GO?again():rest()});addEventListener('touchcancel',()=>{if(on===2)rest();on=0})}

/* ---------- start ---------- */
const PLAYERS=new Map(),slug=n=>n.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const player=()=>F.t||F.k||F.c!==''||F.z||F.o!==''?null:PLAYERS.get(F.q);
function people2(rows){const m=new Map();for(const r of rows)if(r.t==='p'||r.t==='s')for(const n of r.n){const k=n.toLowerCase(),e=m.get(k)||m.set(k,{n,s:slug(n),c:0,p:0}).get(k);e.c++;if(r.t==='p')e.p=1}
  for(const[k,e]of[...m].sort((a,b)=>b[1].c-a[1].c||(a[0]<b[0]?-1:1)))if(e.c>2&&e.p&&e.s)PLAYERS.set(k,e);
  if(!$('plist').children.length)$('plist').append(...[...PLAYERS.values()].slice(0,24).map(e=>{const a=mk('a','',e.n);a.href=PATHS?'/player/'+e.s:'#library';a.dataset.p=e.s;return a}))}
const byName=s=>[...PLAYERS.values()].find(e=>e.s===s);
document.addEventListener('click',e=>{const a=e.target.closest?.('[data-p]');if(!a||a===root||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const p=byName(a.dataset.p);if(p){e.preventDefault();goFind(p.n)}});
function ready(rows){
  people2(rows);
  const m=new Map();
  for(const r of rows){const p=parse(r.c);if(!p)continue;const k=lookKey(p.P);let l=m.get(k);if(!l)m.set(k,l={P:p.P,rows:[]});l.rows.push(r)}
  for(const l of m.values()){l.r=reach(l.P);l.z=size(l.r);l.k=l.rows.some(r=>r.t==='f')?'art':kind(l.P);l.names=[...new Set(l.rows.flatMap(r=>r.n))];for(const r of l.rows){r.l=r.n.map(n=>n.toLowerCase());for(const n of r.n){const k=n.toLowerCase(),e=NAMES.get(k);if(e){e.c++;if('psfc'.indexOf(r.t)<'psfc'.indexOf(e.t))e.t=r.t}else NAMES.set(k,{n,c:1,t:r.t,P:l.P})}}describe(l);l.name=l.k!=='art'&&l.names.length>=5?l.title:l.names[0]||l.title}
  LOOKS=[...m.values()];const n1=$('n1'),T=rows.length;if(still)n1.textContent=num(T);else{const t0=performance.now(),f=n=>{const k=Math.min(1,(n-t0)/900);n1.textContent=num(Math.round(T*(1-(1-k)**4)));if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
  ROWS=rows;PROS=null;for(const id of['feat','shapes','lg'])$(id).classList.remove('ld');$('feat').replaceChildren(...pros());
  $('shapes').append(...[['cross','0;P;h;0;0l;4;0o;2;0a;1;0f;0;1b;0'],['plus','0;P;h;0;0l;4;0o;0;0a;1;0f;0;1b;0'],['dot','0;P;h;0;d;1;z;3;0b;0;1b;0'],['both','0;P;h;0;d;1;0l;3;0o;3;0a;1;0f;0;1b;0'],['layer','0;P;h;0;0l;3;0o;1;0a;1;0f;0;1l;2;1o;7;1a;0.5;1m;0;1f;0'],['art','0;P;c;4;t;2;o;1;d;1;z;3;a;0;f;0;0t;10;0l;2;0o;2;0a;1;0f;0;1b;0']].map(([k,c])=>{const a=mk('a');a.href='/library';a.dataset.shape=k;a.append(icon(parse(c).P,k==='art'?4:6),mk('b','',KN[k]),mk('span','',num(LOOKS.reduce((a,l)=>a+(l.k===k?l.rows.length:0),0))+' codes'));return a}));
  ask1();sheet();if(!fromPath())lib();reveal()}
/* sections rise in as they are reached; only things below the fold wait */
const rio=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){e.target.classList.add('in');rio.unobserve(e.target)}},{rootMargin:'0px 0px -7% 0px'});
function reveal(){if(still)return;root.classList.add('anim');
  for(const g of ['.sec .head','.pros>.t','.shapes>a','.steps>li','.set2>div','.fit','.anat'])$$(g).forEach((e,i)=>{if(!e.classList.contains('rv')){e.classList.add('rv');e.style.setProperty('--i',e.matches('.sec .head,.anat,.fit')?0:i%8)}});
  $$('.rv:not(.in)').forEach(e=>rio.observe(e))}
const start=d=>{
  let o={};try{o=JSON.parse(localStorage.getItem('headlevel'))||{}}catch{}o={...o,...(d||{})};
  if(['dark','sand','snow','foliage'].includes(o.wall))setWall(o.wall);setHL(['red','purple','yellow'].includes(o.hl)?o.hl:'red');if(o.base&&typeof o.base.c==='string'&&parse(o.base.c))base={c:tidy(o.base.c),n:String(o.base.n),s:String(o.base.s)};if(typeof o.code==='string')load(o.code,false);
  for(const[id,n]of[['feat',16],['lg',18]]){$(id).classList.add('ld');$(id).replaceChildren(...skel(n))}
  clock();$('good').append(...goodSet());route(true);paint();roll();sheet();reveal();
  let began=false,mark;const marked=new Promise(f=>mark=f),dealt=fetch('/crosshairs.json').then(r=>{if(!r.ok)throw 0;setTime(r);return r.json()}).then(async rows=>{if(phase)await marked;if(began)await opened;ready(rows)}).catch(()=>{for(const id of['feat','lg']){$(id).classList.remove('ld');$(id).replaceChildren()}$('cnt').textContent='Library did not load';$('none').hidden=false;$('none').firstChild.textContent='Reload the page to try again'});
  const turned=Promise.race([tell(NEXT),new Promise(f=>setTimeout(f,NEXT?6000:2500))]).then(()=>{if(slot()===at)return;at=slot();began?swap('good',()=>good(goodSet)):good(goodSet)});
  splash(null,()=>{mark();return Promise.race([Promise.all([dealt,turned,document.fonts?.load?.('750 36px Archivo','VC')]),new Promise(f=>setTimeout(f,7000))]).catch(()=>0).then(()=>{began=true})}).finally(mark)};
start();
}
