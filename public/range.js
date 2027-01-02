/* NoScope Valorant Crosshairs - (c) 2026 Ismail Robin (Revenger). All rights reserved. Not for copying, reuse or rebranding. See LICENSE. */
/* NoScope range: a 3D practice hall and training robot, both our own design.
   NSRange(canvas, opts) needs THREE r128 to be loaded first. */
window.NSRange=function(cv,opts){
const T=THREE,NS=opts.mark,R=new T.WebGLRenderer({canvas:cv,antialias:true,stencil:true,preserveDrawingBuffer:!!opts.keep});
R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.92;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
const S=new T.Scene(),C=new T.PerspectiveCamera(60,1,.1,90);C.rotation.order='YXZ';C.position.set(0,1.62,0);
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;

/* ---- surfaces: drawn here, no image files ---- */
const cnv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const tex=(c,rx=1,ry=1)=>{const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());return t};
const concrete=(w,h,cols,rows,bolts)=>cnv(w,h,x=>{
  x.fillStyle='#d6d6d6';x.fillRect(0,0,w,h);
  for(let i=0;i<70;i++){const X=rnd()*w,Y=rnd()*h,r=40+rnd()*200,g=x.createRadialGradient(X,Y,0,X,Y,r),d=rnd()<.5;g.addColorStop(0,d?'rgba(90,90,90,.10)':'rgba(255,255,255,.12)');g.addColorStop(1,'rgba(128,128,128,0)');x.fillStyle=g;x.fillRect(X-r,Y-r,2*r,2*r)}
  for(let i=0;i<9000;i++){x.fillStyle=rnd()<.5?'rgba(0,0,0,.07)':'rgba(255,255,255,.09)';const s=1+rnd()*2;x.fillRect(rnd()*w,rnd()*h,s,s)}
  const cw=w/cols,ch=h/rows;for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){x.fillStyle=`rgba(0,0,0,${rnd()*.09})`;x.fillRect(i*cw,j*ch,cw,ch);x.strokeStyle='rgba(20,20,20,.55)';x.lineWidth=4;x.strokeRect(i*cw,j*ch,cw,ch);x.strokeStyle='rgba(255,255,255,.22)';x.lineWidth=1.5;x.strokeRect(i*cw+4,j*ch+4,cw-8,ch-8);
    if(bolts)for(const[a,b]of[[.08,.1],[.92,.1],[.08,.9],[.92,.9]]){x.fillStyle='rgba(20,20,20,.5)';x.beginPath();x.arc((i+a)*cw,(j+b)*ch,6,0,7);x.fill()}}});
/* our mark with clear space around it, so no edge of it can show up on the other side */
const markT=c=>{const t=tex(cnv(1254,824,x=>{x.scale(2,2);x.translate(12,12);x.fillStyle=c;x.fill(new Path2D(NS))}));t.wrapS=t.wrapT=T.ClampToEdgeWrapping;return t},markG=w=>new T.PlaneBufferGeometry(w*627/603,w*412/603);
const lin=c=>new T.Color(c).convertSRGBToLinear();
const std=(c,o={})=>new T.MeshStandardMaterial(Object.assign({color:lin(c),roughness:.85,metalness:0},o,o.emissive?{emissive:lin(o.emissive)}:{}));
const wallC=concrete(1024,512,4,2,1),floorC=concrete(1024,1024,3,3,0);
const M={wall:std('#777',{map:tex(wallC,3.2,1)}),back:std('#777',{map:tex(wallC,1.25,1)}),floor:std('#555',{map:tex(floorC,2,6),roughness:.86}),ceil:std('#333'),steel:std('#1b1c1f',{roughness:.55,metalness:.5}),band:std('#17181a',{roughness:.7}),paint:std('#e9e400',{roughness:.7}),lamp:new T.MeshBasicMaterial({color:'#fffdf2'}),crate:std('#26282c',{roughness:.6,metalness:.25})};
const HALL=new T.Group();S.add(HALL);let G=HALL;
const add=(g,m,x,y,z,sh=1,p=G)=>{const e=new T.Mesh(g,m);e.position.set(x,y,z);e.receiveShadow=true;e.castShadow=sh>1;p.add(e);return e},box=(w,h,d)=>new T.BoxBufferGeometry(w,h,d);
const W=7,H=5.4,D=36;let mark;
{const f=add(new T.PlaneBufferGeometry(2*W,D+6),M.floor,0,0,-D/2+3);f.rotation.x=-Math.PI/2;const c=add(new T.PlaneBufferGeometry(2*W,D+6),M.ceil,0,H,-D/2+3);c.rotation.x=Math.PI/2;
 for(const s of[-1,1]){const w=add(new T.PlaneBufferGeometry(D+6,H),M.wall,s*W,H/2,-D/2+3);w.rotation.y=-s*Math.PI/2;
  add(box(.1,1.15,D+6),M.band,s*(W-.05),.575,-D/2+3);add(box(.12,.07,D+6),M.paint,s*(W-.05),1.18,-D/2+3);
  for(let z=0;z>-D;z-=6){add(box(.5,H,.5),M.steel,s*(W-.25),H/2,z,2);add(box(.34,.34,.06),M.paint,s*(W-.25),1.9,z+.26)}
  for(const x of[.55,.8])add(new T.CylinderBufferGeometry(.07,.07,D+6,10),M.steel,s*(W-x),H-.45-(x-.55),-D/2+3).rotation.x=Math.PI/2}
 add(new T.PlaneBufferGeometry(2*W,H),M.back,0,H/2,-D+.01);add(box(2*W,1.15,.1),M.band,0,.575,-D+.06);add(box(2*W,.07,.12),M.paint,0,1.18,-D+.06);
 for(let z=0;z>-D;z-=6){add(box(2*W,.34,.26),M.steel,0,H-.55,z);for(let x=-W+1;x<W;x+=1.75){const b=add(box(.07,.62,.07),M.steel,x,H-.28,z);b.rotation.z=.7*(Math.round((x+W)/1.75)%2?1:-1)}}
 for(let z=-3;z>-D+2;z-=6)for(const x of[-3.4,3.4]){add(box(.34,.12,3.6),M.steel,x,H-.72,z);add(box(.24,.03,3.4),M.lamp,x,H-.79,z)}
 /* floor paint: lanes, distance lines, metre marks */
 for(const x of[-2.3,2.3])add(box(.09,.006,D),M.paint,x,.004,-D/2+1);
 for(const z of[10,20,30]){add(box(4.6,.006,.09),M.paint,0,.004,-z);
  const t=tex(cnv(256,128,x=>{x.fillStyle='#e9e400';x.font='800 104px Archivo,Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(z+'',128,68)})),n=new T.Mesh(new T.PlaneBufferGeometry(1.7,.95),std('#fff',{map:t,transparent:true,roughness:.7}));n.rotation.x=-Math.PI/2;n.position.set(3.2,.008,-z+.6);n.receiveShadow=true;G.add(n)}
 /* our mark on the far wall */
 const l=new T.Mesh(markG(4.7),std('#ffffff',{map:markT('#fff'),transparent:true,roughness:.8,emissive:'#ffffff',emissiveIntensity:.34}));l.position.set(0,2.86,-D+.05);G.add(l);mark=l;
 /* cover */
 const cr=(x,z,w,h,d,r=0)=>{const g=new T.Group();g.position.set(x,0,z);g.rotation.y=r;G.add(g);add(box(w,h,d),M.crate,0,h/2,0,2,g);for(const s of[-1,1]){add(box(.05,h+.02,d+.03),M.steel,s*(w/2-.02),h/2,0,1,g)}add(box(w+.02,.05,d+.03),M.steel,0,h-.02,0,1,g);add(box(w*.5,.07,.02),M.paint,0,h*.72,d/2+.01,1,g)};
 cr(-5.1,-12,1.3,1.2,1.1,.18);cr(-4.7,-13.6,1.1,1.9,1.1,-.1);cr(5.2,-17,1.4,1.2,1.2,-.2);cr(5.1,-25,1.2,2,1.2,.1);cr(-5.2,-24,1.5,1.1,1.2,.05);cr(5.3,-8,1.1,.9,1.1,.3)}
const hemi=new T.HemisphereLight('#eef3ff','#4a463f',.62),sun=new T.DirectionalLight('#fff1da',1.15),rim=new T.DirectionalLight('#cfe0ff',.5);
sun.position.set(4,9,3);sun.target.position.set(0,0,-14);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-9,right:9,top:16,bottom:-16,near:1,far:40});sun.shadow.bias=-.0006;sun.shadow.radius=3;rim.position.set(-4,4,-20);S.add(hemi,sun,sun.target,rim);
const PL=[];for(const z of[-7,-19,-31]){const p=new T.PointLight('#fff6e4',.55,15,1.7);p.position.set(0,H-1.1,z);S.add(p);PL.push(p)}

const slab=(pts,d,b)=>{const s=new T.Shape(pts.map(p=>new T.Vector2(p[0],p[1]))),g=new T.ExtrudeBufferGeometry(s,{depth:d-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:4,curveSegments:4});g.translate(0,0,-(d-2*b)/2);return g};
const rb=(w,h,d,b)=>slab([[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]],d,b);
/* ---- the robot, our own design. It is grown from lofts: smooth tubes whose cross-section changes along
   the way, with armour plates raised on top of them ---- */
const P=(()=>{const V=(x,y,z)=>new T.Vector3(x,y,z),cr=(a,b,c,d,t)=>.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);
/* stations: [x,y,z, rx, rz, n] centre, half width, half depth, squareness (2 = ellipse, more = boxier) */
function loft(st,fwd=V(0,0,1)){
  const N=st.length-1,at=(t,k)=>{const f=Math.min(N-1e-6,Math.max(0,t*N)),i=Math.floor(f),u=f-i,g=j=>st[Math.max(0,Math.min(N,j))][k]??2.2;return cr(g(i-1),g(i),g(i+1),g(i+2),u)};
  const c=t=>V(at(t,0),at(t,1),at(t,2));
  const frame=t=>{const d=c(Math.min(1,t+.01)).sub(c(Math.max(0,t-.01))).normalize(),x=new T.Vector3().crossVectors(d,fwd).normalize().negate(),z=new T.Vector3().crossVectors(x,d).normalize();if(z.dot(fwd)<0)z.negate();return[x,z]};
  /* angle 0 looks forward, positive turns to +x */
  return(t,a,o=0)=>{const n=Math.max(1.6,at(t,5)),s=Math.sin(a),k=Math.cos(a),q=Math.pow(Math.pow(Math.abs(s),n)+Math.pow(Math.abs(k),n),-1/n),rx=Math.max(.0004,at(t,3)),rz=Math.max(.0004,at(t,4)),[x,z]=frame(t);return c(t).addScaledVector(x,(rx+o)*q*s).addScaledVector(z,(rz+o)*q*k)}}
const Q=.62,lo=(n,m)=>Math.max(m,Math.round(n*Q));
function grid(f,nu,nv,wrap){nu=lo(nu,6);nv=lo(nv,wrap?12:6);const p=[],ix=[],W=wrap?nv:nv+1;for(let i=0;i<=nu;i++)for(let j=0;j<W;j++){const v=f(i/nu,j/nv);p.push(v.x,v.y,v.z)}
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*W+j,b=i*W+(j+1)%W,c=a+W,d=b+W;ix.push(a,b,c,b,d,c)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();g.mid=Math.round(nu/2)*W+Math.round(nv/2);return g}
/* make sure faces look outward: compare with the direction away from the middle */
function out(g){g.computeBoundingBox();const c=g.boundingBox.getCenter(V(0,0,0)),p=g.attributes.position,n=g.attributes.normal;let s=0;for(let i=0;i<p.count;i++)s+=(p.getX(i)-c.x)*n.getX(i)+(p.getY(i)-c.y)*n.getY(i)+(p.getZ(i)-c.z)*n.getZ(i);if(s<0){const a=g.index.array;for(let i=0;i<a.length;i+=3){const t=a[i];a[i]=a[i+1];a[i+1]=t}g.computeVertexNormals()}return g}
const tube=(L,nu=26,nv=28)=>out(grid((u,v)=>L(u,v*6.28318),nu,nv,true));
/* a raised plate between t0..t1 and a0..a1 (degrees), with rounded corners and a soft rim */
function plate(L,t0,t1,a0,a1,h=.012,o={}){const r=o.r??5,D=Math.PI/180,nu=o.nu??22,nv=o.nv??26,sk=o.skew??0,tp=o.taper??0;
  const e=x=>{const y=Math.abs(x);return y};
  const g=grid((u,v)=>{let x=u*2-1,y=v*2-1;x=Math.sign(x)*Math.pow(Math.abs(x),.62);y=Math.sign(y)*Math.pow(Math.abs(y),.62);
    /* squircle corners */const q=Math.pow(Math.pow(Math.abs(x),r)+Math.pow(Math.abs(y),r),1/r),m=Math.max(Math.abs(x),Math.abs(y)),k=q>0?m/q:1;const X=x*k,Y=y*k,rim=1-Math.pow(Math.min(1,m),18);
    const w=1-tp*(X+1)/2,t=t0+(t1-t0)*(X+1)/2+sk*Y*(t1-t0)/2,a=(a0+a1)/2*D+(a1-a0)/2*D*Y*w;return L(t,a,h*rim+(1-rim)*-.004)},nu,nv);
  /* face outward: away from the tube's own axis */
  const mid=L((t0+t1)/2,(a0+a1)/2*D,h),ax=L((t0+t1)/2,(a0+a1)/2*D,-.03),d=mid.sub(ax),n=g.attributes.normal,i=g.mid;if(n.getX(i)*d.x+n.getY(i)*d.y+n.getZ(i)*d.z<0){const b=g.index.array;for(let j=0;j<b.length;j+=3){const s=b[j];b[j]=b[j+1];b[j+1]=s}g.computeVertexNormals()}return g}
const ring=(L,t,w,h,nv=36)=>out(grid((u,v)=>{const a=u*6.28318;return L(t+w*Math.cos(a)*.5,v*6.28318,h*(.5+.5*Math.sin(a)))},8,nv,true));
const ball=(x,y,z,r,sx=1,sy=1,sz=1)=>{const g=new T.SphereBufferGeometry(r,20,14);g.scale(sx,sy,sz);g.translate(x,y,z);return g};
const disc=(x,y,z,r,w,ax='x',seg=26)=>{const g=new T.LatheBufferGeometry([[.0001,w/2],[r*.86,w/2],[r*.97,w*.42],[r,w*.3],[r,-w*.3],[r*.97,-w*.42],[r*.86,-w/2],[.0001,-w/2]].map(p=>new T.Vector2(p[0],p[1])),seg);if(ax==='x')g.rotateZ(Math.PI/2);if(ax==='z')g.rotateX(Math.PI/2);g.translate(x,y,z);return g};
const tor=(x,y,z,r,w,ax='z')=>{const g=new T.TorusBufferGeometry(r,w,7,30);if(ax==='x')g.rotateY(Math.PI/2);if(ax==='y')g.rotateX(Math.PI/2);g.translate(x,y,z);return g};
const mx=st=>st.map(s=>[-s[0],...s.slice(1)]);


  const P=[],put=(m,g)=>P.push([m,g]),c={sh:1,limb:1,chest:1,w:'w',a:'w',leg:'w'};
  const S=c.sh,B=c.limb,CH=c.chest;
  /* ---- trunk ---- */
  const torso=loft([[0,.985,0,.112,.082,2.4],[0,1.04,.002,.104*CH,.078,2.3],[0,1.10,.004,.108*CH,.083,2.3],[0,1.18,.008,.135*CH,.098,2.4],[0,1.27,.01,.158*CH,.104*CH,2.9],[0,1.355,.004,.17*CH,.1*CH,3],[0,1.425,-.006,.146*CH,.082,2.7],[0,1.468,-.008,.075,.066,2.2],[0,1.49,-.008,.05,.05,2]]);
  put('k',tube(torso,46,44));
  for(const t of c.ribs??[.09,.155,.22,.285])put('g',ring(torso,t,.026,.007));
  {
    for(const s of[-1,1]){const f=(a,b)=>s>0?[a,b]:[-b,-a];put(c.w,plate(torso,.47,.79,...f(17,78),.02*(c.arm??1),{r:4.5,taper:-.12,skew:.12*s}));put(c.w,plate(torso,.36,.8,...f(106,176),.02,{r:4}));put(c.w,plate(torso,.31,.435,...f(9,66),.011,{r:4.5,skew:.25*s}));put('k2',plate(torso,.5,.72,...f(80,101),.01,{r:4}))}
    put('k2',plate(torso,.4,.8,-13,13,.024*(c.arm??1),{r:5,taper:-.5}));put(c.w,plate(torso,.815,.925,-62,62,.016,{r:4.5}));put('y',plate(torso,.42,.44,-7,7,.0265*(c.arm??1),{r:6,nu:8,nv:12}));
  }
  /* ---- hips ---- */
  const hip=loft([[0,1.0,0,.108,.08,2.4],[0,.955,0,.13*c.hipw||.13,.092,2.6],[0,.9,0,.14,.096,2.6],[0,.845,0,.105,.082,2.4],[0,.805,0,.045,.05,2]]);put('k',tube(hip,22,36));put(c.w,plate(hip,.1,.86,-24,24,.02,{r:4,taper:.45}));for(const s of[-1,1]){put(c.w,plate(hip,.1,.52,...(s>0?[44,118]:[-118,-44]),.022,{r:4}))}put(c.w,plate(hip,.1,.6,150,210,.018,{r:4,taper:.3}));
  /* ---- neck ---- */
  const neck=loft([[0,1.455,-.01,.056,.054,2],[0,1.5,-.008,.047,.047,2],[0,1.55,-.002,.046,.046,2]]);put('k',tube(neck,12,28));for(const t of[.25,.45,.65])put('g',ring(neck,t,.09,.006));
  /* ---- limbs ---- */
  for(const s of[-1,1]){const M=st=>s>0?st:mx(st),f=(a,b)=>s>0?[a,b]:[-b,-a],X=.212*S;
    put('g',ball(s*(X-.012),1.392,-.004,.056*B));
    const ua=loft(M([[X,1.415,-.004,.02,.02,2],[X+.006,1.40,-.004,.046*B,.047*B,2.2],[X+.018,1.33,-.004,.05*B,.052*B,2.3],[X+.032,1.235,-.004,.043*B,.046*B,2.3],[X+.042,1.165,-.002,.036*B,.038*B,2.2],[X+.045,1.14,0,.015,.015,2]]));put('k',tube(ua));
    const pad=loft(M([[X-.008,1.452,-.004,.012,.014,2.1],[X+.004,1.445,-.004,.042*B,.05*B,2.3],[X+.018,1.41,-.004,.061*B,.067*B,2.7],[X+.03,1.35,-.004,.06*B,.066*B,2.9],[X+.038,1.302,-.004,.053*B,.058*B,2.9]]));
    put(c.w,plate(pad,.02,.97,...f(-62,242),.006,{r:5,nu:30,nv:44}));put('y',plate(pad,.8,.85,...f(-40,220),.0095,{r:8,nu:8,nv:44}));
    put(c.a,plate(ua,.5,.86,...f(-20,170),.011,{r:4}));
    const ex=X+.046,wx=X+.066;put('g',disc(s*ex,1.142,.0,.036*B,.082*B));put('y',tor(s*(ex+.042*B),1.142,0,.021*B,.0032,'x'));
    const fa=loft(M([[ex,1.155,.002,.014,.014,2],[ex+.001,1.128,.008,.037*B,.04*B,2.2],[ex+.006,1.06,.024,.047*B,.05*B,2.5],[ex+.013,.97,.05,.038*B,.04*B,2.4],[wx,.905,.068,.027*B,.029*B,2.2],[wx+.001,.89,.072,.01,.01,2]]));put('k',tube(fa));put(c.a,plate(fa,.27,.83,...f(-12,196),.013*(c.arm??1),{r:4,taper:.12}));put(c.a,plate(fa,.33,.78,...f(214,330),.009,{r:4}));put('g',ring(fa,.88,.05,.006));
    /* hand: palm, four fingers a little bent, thumb */
    const hx=wx+.004,hand=loft(M([[hx,.898,.07,.018,.022,2.4],[hx+.002,.872,.077,.02,.037,3],[hx+.002,.838,.086,.019,.041,3.2],[hx,.812,.093,.012,.034,3]]));put('k',tube(hand,14,24));put(c.a,plate(hand,.18,.8,...f(48,132),.007,{r:4}));
    for(let i=0;i<4;i++){const z=.121-i*.0215,L=[.052,.059,.055,.044][i],y=.82-Math.abs(i-1)*.003;put('k2',tube(loft(M([[hx,y+.004,z,.004,.004,2],[hx,y-.004,z,.0092,.0092,2.2],[hx-.002,y-L*.5,z+.004,.0086,.0086,2.2],[hx-.013,y-L*.86,z+.007,.0076,.0076,2.2],[hx-.021,y-L*1.02,z+.007,.003,.003,2]])),12,12))}
    put('k2',tube(loft(M([[hx-.006,.873,.108,.004,.004,2],[hx-.008,.865,.116,.0108,.0108,2.2],[hx-.014,.84,.134,.0098,.0098,2.2],[hx-.02,.815,.14,.0078,.0078,2.2],[hx-.022,.803,.14,.003,.003,2]])),12,12));
    /* leg */
    const lx=.092*(c.hip??1);put('g',ball(s*(lx+.004),.872,0,.062*B));
    const th=loft(M([[lx,.9,.0,.03,.03,2],[lx+.004,.865,.002,.066*B,.073*B,2.4],[lx+.012,.77,.006,.068*B,.075*B,2.6],[lx+.018,.65,.008,.056*B,.062*B,2.6],[lx+.021,.555,.008,.046*B,.052*B,2.3],[lx+.022,.515,.006,.02,.02,2]]));put('k',tube(th,30,32));put(c.leg,plate(th,.24,.84,...f(-46,64),.016*(c.arm??1),{r:4,taper:.1}));put(c.leg,plate(th,.24,.8,...f(74,168),.013,{r:4,taper:.1}));put(c.leg,plate(th,.4,.8,...f(188,292),.009,{r:4}));
    const kx=lx+.023;put('g',disc(s*kx,.512,.004,.044*B,.094*B));put('y',tor(s*(kx+.048*B),.512,.004,.024*B,.0034,'x'));
    const kn=loft(M([[kx,.572,.048,.004,.004,2],[kx,.553,.05,.034*B,.016,3],[kx,.512,.056,.041*B,.02,3],[kx,.47,.05,.033*B,.016,3],[kx,.45,.046,.004,.004,2]]));put(c.leg,tube(kn,18,26));
    const sh=loft(M([[kx,.515,.0,.02,.02,2],[kx+.001,.478,-.002,.046*B,.052*B,2.3],[kx+.004,.4,-.012,.055*B,.066*B,2.4],[kx+.006,.29,-.012,.045*B,.055*B,2.4],[kx+.006,.17,-.006,.032*B,.037*B,2.2],[kx+.006,.115,-.002,.03*B,.034*B,2.2],[kx+.006,.085,0,.015,.015,2]]));put('k',tube(sh,32,30));put(c.leg,plate(sh,.17,.8,...f(-58,58),.017*(c.arm??1),{r:4,taper:.16}));put(c.leg,plate(sh,.22,.62,...f(104,256),.012,{r:4}));put('k2',plate(sh,.3,.66,...f(-13,13),.0195*(c.arm??1),{r:4}));put('y',plate(sh,.35,.6,...f(-4,4),.022*(c.arm??1),{r:5,nu:14,nv:8}));put('g',ring(sh,.86,.05,.006));
    /* boot */
    const ax=kx+.008,ft=loft(M([[ax,.052,-.084,.0006,.0006,2.6],[ax,.053,-.079,.026*B,.032,2.8],[ax,.054,-.068,.04*B,.046,3],[ax+.001,.058,-.02,.044*B,.054,3],[ax+.004,.05,.05,.048*B,.044,3.2],[ax+.006,.038,.115,.047*B,.032,3.2],[ax+.006,.03,.15,.036*B,.022,3],[ax+.006,.027,.163,.0006,.0006,2.4]]),V(0,1,0));put('k',tube(ft,26,30));put(c.leg,plate(ft,.42,.95,-68,68,.008,{r:4}));put('k2',tube((t,a)=>{const p=ft(t,a,.0045);p.y=Math.max(.001,Math.min(p.y,.017));return p},24,28));put('g',ball(s*ax,.098,-.004,.032*B));
  }
  /* ---- heads: all sit on the same spot, so aiming stays the same ---- */
  const skull=loft([[0,1.508,.026,.012,.014,2.2],[0,1.522,.024,.05,.058,2.4],[0,1.56,.012,.078,.088,2.5],[0,1.62,.002,.093,.105,2.5],[0,1.68,-.004,.095,.108,2.4],[0,1.73,-.008,.08,.093,2.3],[0,1.762,-.01,.05,.06,2.1],[0,1.776,-.01,.006,.008,2]]);
  {put('k',tube(skull,34,40));put(c.w,plate(skull,.6,.985,-178,178,.01,{r:9,nu:24,nv:60}));put(c.w,plate(skull,.08,.36,-70,70,.012,{r:4}));put(c.w,plate(skull,.14,.57,96,264,.009,{r:4}));put('v',plate(skull,.35,.61,-92,92,.01,{r:5,nu:22,nv:46}));put('g',disc(0,1.632,.112,.034,.022,'z'));put('v',disc(0,1.632,.121,.026,.014,'z'));put('y',tor(0,1.632,.127,.0185,.0032));put('y',ball(0,1.632,.126,.0065));const fin=loft([[0,1.7,.088,.004,.004,2],[0,1.758,.055,.006,.012,2.4],[0,1.786,0,.0065,.013,2.4],[0,1.77,-.06,.006,.012,2.4],[0,1.71,-.105,.004,.004,2]],V(0,1,0));put('y',tube(fin,24,14))}
  /* pack on the back */
  {const pk=loft([[0,1.4,-.115,.05,.02,3],[0,1.385,-.118,.082,.034,3.4],[0,1.27,-.116,.084,.038,3.4],[0,1.17,-.1,.066,.03,3.2],[0,1.155,-.098,.03,.012,3]]);put('k2',tube(pk,18,30));put('y',plate(pk,.3,.7,172,188,.004,{r:6,nu:10,nv:8}))}
  return P})().map(([m,g])=>[m,g.index?g.toNonIndexed():g,new T.Matrix4()]);
function join(list,smooth){let n=0;for(const p of list)n+=p[1].attributes.position.count;const o={position:new Float32Array(n*3),normal:new Float32Array(n*3)},sn=smooth&&new Float32Array(n*3);let k=0;
  for(const[,g0,m]of list){const g=g0.clone().applyMatrix4(m),a=g.attributes.position.array,b=g.attributes.normal.array;o.position.set(a,k);o.normal.set(b,k);
    if(smooth){const h={},key=i=>[0,1,2].map(j=>Math.round(a[i+j]*2000)).join();for(let i=0;i<a.length;i+=3){const v=h[key(i)]||(h[key(i)]=[0,0,0]);v[0]+=b[i];v[1]+=b[i+1];v[2]+=b[i+2]}for(let i=0;i<a.length;i+=3){const v=h[key(i)],l=Math.hypot(...v)||1;sn[k+i]=v[0]/l;sn[k+i+1]=v[1]/l;sn[k+i+2]=v[2]/l}}k+=a.length}
  const g=new T.BufferGeometry();for(const q in o)g.setAttribute(q,new T.BufferAttribute(o[q],3));if(sn)g.setAttribute('sn',new T.BufferAttribute(sn,3));return g}
const st={stencilWrite:true,stencilRef:1,stencilZPass:T.ReplaceStencilOp};
/* what the shiny parts reflect: a dark room with soft lights */
const env=(()=>{const E=new T.Scene(),bx=(w,h,d,x,y,z,col,k)=>{const m=new T.Mesh(new T.BoxBufferGeometry(w,h,d),new T.MeshBasicMaterial({color:lin(col).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);E.add(m)};
  bx(20,12,20,0,0,0,'#3a3f48',.5);bx(9,.2,2,0,5.4,2,'#fff',9);bx(.2,5,2,-8,1,3,'#dfe8ff',4);bx(.2,4,1.4,8,1.5,4,'#fff3d8',4);bx(6,.2,1.2,0,5,-6,'#fff',6);bx(18,.2,18,0,-5,0,'#15161a',1);const g=new T.PMREMGenerator(R),t=g.fromScene(E,.03).texture;g.dispose();return t})();
const BM={w:new T.MeshPhysicalMaterial({color:lin('#e9e8e3'),roughness:.34,clearcoat:.55,clearcoatRoughness:.22,envMap:env,envMapIntensity:.55,...st})};
for(const[k,c,m,q,e]of[['k','#1a1b1e',.1,.55,.7],['k2','#24262a',.2,.5,.7],['g','#7b8088',.85,.32,.7],['v','#07080a',.6,.06,1.5]])BM[k]=std(c,{metalness:m,roughness:q,envMap:env,envMapIntensity:e,...st});
BM.y=std('#f6f600',{emissive:'#f6f600',emissiveIntensity:.55,roughness:.5,...st});
const BG={};for(const m in BM)BG[m]=join(P.filter(p=>p[0]===m));const shell=join(P,1);
const badge=std('#fff',{map:markT('#f6f600'),transparent:true,roughness:.6,...st});
const U={col:{value:new T.Color()},res:{value:new T.Vector2(1,1)},px:{value:2.5}};
const line=new T.ShaderMaterial({uniforms:U,vertexShader:'attribute vec3 sn;uniform vec2 res;uniform float px;void main(){vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);vec3 n=normalMatrix*sn;vec2 d=normalize(n.xy+vec2(1e-5));p.xy+=d*px*2./res*p.w;gl_Position=p;}',fragmentShader:'uniform vec3 col;void main(){gl_FragColor=vec4(col,1.);}',stencilWrite:true,stencilRef:1,stencilFunc:T.NotEqualStencilFunc,toneMapped:false});
function robot(){const g=new T.Group();for(const m in BG){const e=new T.Mesh(BG[m],BM[m]);e.castShadow=e.receiveShadow=true;e.renderOrder=1;g.add(e)}
  const b=new T.Mesh(markG(.15),badge);b.scale.setScalar(.36);b.position.set(0,1.372,.139);b.renderOrder=1.5;g.add(b);const l=new T.Mesh(shell,line);l.renderOrder=2;g.add(l);S.add(g);return g}

/* ---- behaviour ---- */
const DST={near:8,mid:14,far:25};let zoom=2,dist='mid',move=false,yaw=0,pitch=0,run=0,last=0,on=false,w=1,h=1,shake=0;
const bots=[0,1,2].map(i=>({g:robot(),i,x:0,z:0,s:1,t:0,mode:'up',v:1,ph:rnd()*6}));
const place=(b,first)=>{const z=DST[dist],half=Math.min(1.9,Math.tan(C.fov*Math.PI/360)*C.aspect*z*.62);b.z=-(b.i?z+(b.i===1?4.5:7.5):z);b.x=b.i?(b.i===1?-1:1)*Math.min(4,1.5+z*.09):first?0:(rnd()*2-1)*half;b.x0=b.x};
function lens(){/* the view is the centre of a 1080p match (103 degrees wide), enlarged by zoom, so sizes match the game */
  C.aspect=w/h;C.fov=2*Math.atan(Math.tan(35.25*Math.PI/180)*h/zoom/1080)*180/Math.PI;C.updateProjectionMatrix()}
/* ---- three outdoor yards. Each is built the first time it is picked. ---- */
const yards={},wob=(x,y)=>Math.sin(x*1.7+y*.9)*.5+Math.sin(x*.63-y*1.9+1.3)*.3+Math.sin(x*3.1+y*2.7)*.2;
const wrap=(x,g,X,Y,r,w,h)=>{x.fillStyle=g;for(const a of[-w,0,w])for(const b of[-h,0,h])if(X+a+r>0&&X+a-r<w&&Y+b+r>0&&Y+b-r<h){x.save();x.translate(a,b);x.fillRect(X-r,Y-r,2*r,2*r);x.restore()}};
const blocks=(w,h,cols,rows,tones,mortar,extra)=>cnv(w,h,x=>{x.fillStyle=mortar;x.fillRect(0,0,w,h);const ch=h/rows,sh=Array.from({length:cols*rows},()=>rnd()*.13);
  for(let j=0;j<rows;j++){const cw=w/cols,o=j%2?-cw/2:0;for(let i=0;i<=cols;i++){const X=o+i*cw+2,Y=j*ch+2,a=cw-4,b=ch-4,c=tones[Math.floor(((i%cols)*7+j*13)*.61%1*tones.length+j)%tones.length];x.fillStyle=c;x.fillRect(X,Y,a,b);x.fillStyle='rgba(255,255,255,.1)';x.fillRect(X,Y,a,2);x.fillStyle='rgba(0,0,0,.12)';x.fillRect(X,Y+b-3,a,3);x.fillRect(X+a-2,Y,2,b);x.fillStyle=`rgba(0,0,0,${sh[j*cols+i%cols]})`;x.fillRect(X,Y,a,b)}}
  for(let i=0;i<14000;i++){x.fillStyle=rnd()<.5?'rgba(0,0,0,.08)':'rgba(255,255,255,.1)';const s=1+rnd()*2.4;x.fillRect(rnd()*w,rnd()*h,s,s)}
  for(let i=0;i<26;i++){const X=rnd()*w,Y=rnd()*h,r=50+rnd()*150,g=x.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,rnd()<.5?'rgba(0,0,0,.13)':'rgba(255,255,255,.12)');g.addColorStop(1,'rgba(0,0,0,0)');wrap(x,g,X,Y,r,w,h)}extra&&extra(x,w,h)});
const speck=(base,spots,n)=>cnv(1024,1024,(x,w,h)=>{x.fillStyle=base;x.fillRect(0,0,w,h);for(let i=0;i<90;i++){const X=rnd()*w,Y=rnd()*h,r=40+rnd()*170,g=x.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,spots[i%spots.length]);g.addColorStop(1,spots[i%spots.length].replace(/[\d.]+\)$/,'0)'));wrap(x,g,X,Y,r,w,h)}for(let i=0;i<n;i++){x.fillStyle=rnd()<.5?'rgba(0,0,0,.1)':'rgba(255,255,255,.12)';const s=1+rnd()*2;x.fillRect(rnd()*w,rnd()*h,s,s)}});
const metal=()=>cnv(512,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,32,0);[[0,'#8f8f8f'],[.22,'#f2f2f2'],[.45,'#d2d2d2'],[.62,'#6d6d6d'],[.8,'#7d7d7d'],[1,'#8f8f8f']].forEach(s=>g.addColorStop(...s));for(let i=0;i<16;i++){x.save();x.translate(i*32,0);x.fillStyle=g;x.fillRect(0,0,32,h);x.restore()}for(let i=0;i<60;i++){x.fillStyle=`rgba(40,30,25,${rnd()*.12})`;x.fillRect(rnd()*w,rnd()*h,2+rnd()*5,20+rnd()*90)}});
/* join small cards into one mesh; normals point outward so a clump shades like a solid */
function cards(list){const n=list.length,p=new Float32Array(n*18),nn=new Float32Array(n*18),u=new Float32Array(n*12),q=[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]],v=new T.Vector3(),e=new T.Euler();
  list.forEach((c,i)=>{e.set(c[4],c[5],c[6]);q.forEach((k,j)=>{v.set(k[0]*c[3]/2,k[1]*c[3]/2*(c[10]||1),0).applyEuler(e);p.set([v.x+c[0],v.y+c[1],v.z+c[2]],i*18+j*3);nn.set([c[7],c[8],c[9]],i*18+j*3);u.set([(k[0]+1)/2,(k[1]+1)/2],i*12+j*2)})});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(nn,3));g.setAttribute('uv',new T.BufferAttribute(u,2));return g}
/* a stone or panel surface with real relief */
const rough=(c,col,rx,ry,b=.025,o={})=>std(col,Object.assign({map:tex(c,rx,ry),bumpMap:tex(c,rx,ry),bumpScale:b,roughness:.92},o));
/* soft dark where a wall meets the ground */
const aoT=tex(cnv(8,128,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.6,'rgba(0,0,0,.2)');g.addColorStop(1,'rgba(0,0,0,.62)');x.fillStyle=g;x.fillRect(0,0,w,h)})),aoM=new T.MeshBasicMaterial({map:aoT,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
const leafTex=(tones,long)=>tex(cnv(256,256,x=>{for(let i=0;i<(long?26:46);i++){const a=rnd()*6.28,r=long?0:rnd()*88;x.save();x.translate(128+Math.cos(a)*r,(long?250:128)+Math.sin(a)*r*(long?0:1));x.rotate(long?(rnd()-.5)*1.1:rnd()*6.28);x.fillStyle=tones[i%tones.length];x.beginPath();const L=long?130+rnd()*105:34+rnd()*16,B=long?5:11+rnd()*5;x.moveTo(0,0);x.quadraticCurveTo(B,-L*.45,0,-L);x.quadraticCurveTo(-B,-L*.45,0,0);x.fill();x.restore()}}));
const leafM=(tones,long)=>std('#fff',{map:leafTex(tones,long),emissive:'#26381a',emissiveIntensity:.5,alphaTest:.45,side:T.DoubleSide,roughness:.9});
const clump=(n,rx,ry,rz,s)=>{const l=[];for(let i=0;i<n;i++){const a=rnd()*6.28,b=Math.acos(2*rnd()-1),k=.62+rnd()*.38,x=Math.sin(b)*Math.cos(a),y=Math.cos(b),z=Math.sin(b)*Math.sin(a);l.push([x*rx*k,y*ry*k,z*rz*k,s*(.7+rnd()*.7),rnd()*3,rnd()*3,rnd()*3,x*.7,Math.max(.15,y*.7+.45),z*.5+.4])}return cards(l)};
/* the horizon: sky and far shapes on a curved screen */
function horizon(sky,layers){const w=4096,h=1024,arc=4.1,r=74,H2=66,c=cnv(w,h,x=>{const g=x.createLinearGradient(0,0,0,h*.93);sky.forEach((s,i)=>g.addColorStop(i/(sky.length-1),s));x.fillStyle=g;x.fillRect(0,0,w,h);layers(x,w,h)});
  const t=tex(c);t.wrapS=t.wrapT=T.ClampToEdgeWrapping;t.repeat.x=-1;t.offset.x=1;const m=new T.Mesh(new T.CylinderBufferGeometry(r,r,H2,64,1,true,Math.PI-arc/2,arc),new T.MeshBasicMaterial({map:t,side:T.BackSide,fog:false,toneMapped:false}));m.position.y=H2/2-4.6;t.repeat.x=1;t.offset.x=0;G.add(m)}
const cloud=(x,X,Y,s,c)=>{for(let i=0;i<34;i++){const q=(rnd()+rnd()-1),a=X+q*s*4.6,b=Y-rnd()*s*.7*(1-Math.abs(q)),r=s*(.28+rnd()*.5)*(1.2-Math.abs(q)),g=x.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,c);g.addColorStop(1,c.replace(/[\d.]+\)$/,'0)'));x.fillStyle=g;x.fillRect(a-r,b-r,2*r,2*r)}};
const ridge=(x,w,h,y,amp,f,ph,fill)=>{x.fillStyle=fill;x.beginPath();x.moveTo(0,h);for(let i=0;i<=w;i+=6){const t=i/w*f+ph;x.lineTo(i,y-amp*(.5+.5*Math.sin(t*2.1))-amp*.5*Math.abs(Math.sin(t*5.3+1))-amp*.18*Math.abs(Math.sin(t*17)))}x.lineTo(w,h);x.fill()};
/* parts every yard shares: ground, walls with a coping, lane paint, the dark board with our mark */
function yard(o){const f=add(new T.PlaneBufferGeometry(2*W+.2,D+8),o.floor,0,0,-D/2+3);f.rotation.x=-Math.PI/2;const L=D+8,z0=-D/2+3;
  for(const s of[-1,1]){add(box(.5,o.h,L),o.wall,s*(W+.25),o.h/2,z0,2);add(box(.74,.22,L),o.cap,s*(W+.25),o.h+.11,z0,2);add(box(.12,.5,L),o.foot,s*(W-.03),.25,z0)}
  add(box(2*W+1,o.bh,.5),o.back,0,o.bh/2,-D-.25,2);add(box(2*W+1.3,.24,.8),o.cap,0,o.bh+.12,-D-.25,2);add(box(2*W,.5,.12),o.foot,0,.25,-D+.03);
  add(box(2*W,1.05,.14),o.low,0,.525,-D+.05);add(box(2*W,.07,.16),o.paint,0,1.08,-D+.06);
  const ao=(w,h,x,y,z,rx,ry)=>{const m=new T.Mesh(new T.PlaneBufferGeometry(w,h),aoM);m.rotation.set(rx,ry,0,'YXZ');m.position.set(x,y,z);G.add(m)};
  ao(2*W,1.6,0,.014,-D+.92,-Math.PI/2,Math.PI);ao(2*W,1.5,0,1.86,-D+.02,0,0);for(const q of[-1,1])ao(L,1.7,q*(W-.03),.85,z0,0,-q*Math.PI/2);
  /* our mark, painted on the wall like in the hall and slightly worn */
  const l=new T.Mesh(markG(4.7),std('#ffffff',{map:mark.material.map,transparent:true,roughness:.8,emissive:'#ffffff',emissiveIntensity:.34,polygonOffset:true,polygonOffsetFactor:-3}));l.receiveShadow=true;l.position.set(0,2.86,-D+.02);G.add(l);
  for(const x of[-2.3,2.3])add(box(.09,.006,D),o.paint,x,.012,-D/2+1);
  for(const z of[10,20,30]){add(box(4.6,.006,.09),o.paint,0,.012,-z);const t=tex(cnv(256,128,x=>{x.fillStyle=o.num;x.font='800 104px Archivo,Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(z+'',128,68)})),n=new T.Mesh(new T.PlaneBufferGeometry(1.7,.95),std('#fff',{map:t,transparent:true,roughness:.8}));n.rotation.x=-Math.PI/2;n.position.set(3.2,.018,-z+.6);n.receiveShadow=true;G.add(n)}}
function crate(m,e,x,z,w,h,d,r,top){const g=new T.Group();g.position.set(x,0,z);g.rotation.y=r;G.add(g);add(box(w,h,d),m,0,h/2,0,2,g);for(const s of[-1,1])for(const t of[-1,1])add(box(.09,h+.03,.09),e,s*(w/2-.02),h/2,t*(d/2-.02),2,g);for(const y of[.06,h-.05])for(const t of[-1,1])add(box(w,.1,.06),e,0,y,t*(d/2),2,g);if(top)top(g,w,h,d);return g}
/* a bank along each wall: snow, sand or earth */
function bank(m,wd,ht,sd,z1=0){for(const s of[-1,1]){const g=new T.PlaneBufferGeometry(wd,D+4,10,90);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)/wd+.5,z=p.getZ(i),e=Math.min(1,x*1.02+wob(z*.8+sd,s*3)*.17);p.setY(i,Math.max(-.04,e*e*ht*(1+wob(z*.7,s+sd)*.5)-.03))}g.computeVertexNormals();if(s<0){g.scale(-1,1,1);const a=g.index.array;for(let i=0;i<a.length;i+=3){const t=a[i];a[i]=a[i+1];a[i+1]=t}g.computeVertexNormals()}add(g,m,s*(W-wd/2),0,-D/2+1+z1)}}
const BUILD={
sand(){
  const tones=['#d6c1a0','#cbb591','#c2aa86','#d0ba98','#bda37d'],bl=blocks(1024,1024,6,10,tones,'#8f7048'),wood=blocks(512,512,1,6,['#7a5234','#6d472c','#835a3a'],'#3d2616');
  const wall=rough(bl,'#fff',7,1.15,.03),cap=std('#cbb692'),dark=std('#33231a'),wd=rough(wood,'#fff',1,1,.02),trim=std('#d5c3a3');
  yard({h:4.1,bh:4.75,wall,back:rough(wallC,'#80604a',1.25,1,.03),low:std('#3f2f25',{roughness:.8}),cap,foot:std('#7c664a'),floor:rough(blocks(1024,1024,8,8,['#c2ac8a','#b7a07d','#cab594','#ae9773'],'#81694a'),'#f2e6d2',2,6,.02),paint:std('#f4ead4'),num:'#f4ead4'});
  bank(std('#d6bd95',{map:tex(speck('#f4f4f4',['rgba(150,100,50,.12)','rgba(255,255,255,.2)'],5000),1,8)}),1.7,.42,2);
  /* arched doorways with teal doors, and buttresses between them */
  const arch=(r,h,d)=>{const s=new T.Shape();s.moveTo(-r,0);s.lineTo(-r,h);s.absarc(0,h,r,Math.PI,0,true);s.lineTo(r,0);return new T.ExtrudeBufferGeometry(s,{depth:d,bevelEnabled:false,curveSegments:16})};
  const door=std('#2c5a5c',{roughness:.7});for(const s of[-1,1])for(let i=0;i<6;i++){const z=-4.5-i*6,g=new T.Group();g.position.set(s*W,0,z);g.rotation.y=-s*Math.PI/2;G.add(g);add(arch(1.08,1.75,.12),trim,0,0,0,2,g);add(arch(.86,1.75,.14),i%2?door:dark,0,0,0,1,g);if(i%2)for(const x of[-.45,0,.45])add(box(.035,2.3,.02),dark,x,1.15,.15,1,g);add(box(.8,4.1,.8),wall,s*(W-.1),2.05,z-3,2);add(box(1,.2,1),cap,s*(W-.1),4,z-3,2)}
  /* shade cloths across the yard */
  const cloth=(z,c,y)=>{const g=new T.PlaneBufferGeometry(2*W+.4,2.5,28,6);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)/W;p.setY(i,-(1-x*x)*.62+Math.sin(p.getZ(i)*2.4+x*3)*.05)}g.computeVertexNormals();add(g,std(c,{side:T.DoubleSide,emissive:c,emissiveIntensity:.2}),0,y,z,2);for(const e of[-1.25,1.25])add(box(2*W,.03,.03),dark,0,y,z+e)};
  cloth(-9,'#a4735a',4.5);cloth(-20,'#e4d3b3',4.75);
  crate(wd,dark,-5,-12,1.3,1.2,1.1,.18);crate(wd,dark,-4.7,-13.7,1.1,1.8,1.1,-.1);crate(wd,dark,5,-17,1.4,1.2,1.2,-.2);crate(wd,dark,5,-26,1.2,1.9,1.2,.1);crate(wd,dark,-5.1,-25,1.5,1.1,1.2,.05);
  const jar=new T.LatheBufferGeometry([[.001,0],[.2,0],[.34,.25],[.36,.5],[.24,.78],[.17,.86],[.22,.95]].map(p=>new T.Vector2(...p)),22),clay=std('#96563a');for(const[x,z,k]of[[5.4,-10.2,1],[4.9,-10.9,.8],[-5.6,-19,1.1],[-5.1,-19.8,.75],[5.5,-32,1.1],[-5.5,-32,1]])add(jar,clay,x,0,z,2).scale.setScalar(k);
  /* palms: arched fronds, not flat fans */
  const ft=tex(cnv(128,512,x=>{x.strokeStyle='#7d8a48';x.lineWidth=7;x.beginPath();x.moveTo(64,512);x.lineTo(64,10);x.stroke();for(let i=0;i<66;i++){const y=500-i*7.4,k=Math.sin(Math.min(1,(i+5)/70)*Math.PI)**.6*62;for(const q of[-1,1]){x.strokeStyle=['#6d8440','#5b7434','#81964f'][(i+(q>0?1:0))%3];x.lineWidth=5.5;x.beginPath();x.moveTo(64,y);x.quadraticCurveTo(64+q*k*.55,y-16,64+q*k,y-6-k*.35);x.stroke()}}})),fm=std('#fff',{map:ft,alphaTest:.4,side:T.DoubleSide,roughness:.8}),tr=std('#75583c');
  const frond=(L,a,up)=>{const g=new T.PlaneBufferGeometry(.95,L,2,9),p=g.attributes.position;for(let i=0;i<p.count;i++){const t=p.getY(i)/L+.5,x=p.getX(i),o=Math.sin(Math.min(1,t)*1.5)*L*.8,y=up*t*L-t*t*L*.78-Math.abs(x)*.35;p.setXYZ(i,Math.cos(a)*o-Math.sin(a)*x,y,Math.sin(a)*o+Math.cos(a)*x)}g.computeVertexNormals();return g};
  const crown=new T.Group();for(let i=0;i<17;i++)crown.add(new T.Mesh(frond(2.5+rnd()*.5,i*2.4,.25+(i%4)*.24),fm));for(const[x,z,h]of[[-9.2,-21,6.4],[9.4,-29,7],[-8.6,-38.8,6.6],[6.4,-39.2,7.1],[9.6,-13,6]]){add(new T.CylinderBufferGeometry(.12,.19,h,9),tr,x,h/2,z,2);const c=crown.clone();c.position.set(x,h-.05,z);c.rotation.y=x;G.add(c)}
  horizon(['#2f7fb4','#3f8ebf','#6fb0cf','#e6e6cf'],(x,w,h)=>{for(let i=0;i<7;i++)cloud(x,rnd()*w,h*(.45+rnd()*.25),46,'rgba(255,250,238,.25)');ridge(x,w,h,h*.85,62,14,.4,'#dcc39c');
    x.fillStyle='#c39a6b';for(let i=0;i<46;i++){const X=i*92+rnd()*50,a=40+rnd()*74,b=24+rnd()*64;x.fillRect(X,h*.86-b,a,b+90);if(i%6===2){x.beginPath();x.arc(X+a/2,h*.86-b,a*.42,Math.PI,0);x.fill()}if(i%9===4){x.fillRect(X+a*.3,h*.86-b-74,17,90);x.beginPath();x.moveTo(X+a*.3-3,h*.86-b-74);x.lineTo(X+a*.3+8.5,h*.86-b-100);x.lineTo(X+a*.3+20,h*.86-b-74);x.fill()}}x.fillStyle='#b58a5a';x.fillRect(0,h*.9,w,h)})},
snow(){
  const sn=std('#f3f8fc',{map:tex(speck('#fbfbfb',['rgba(120,160,200,.14)','rgba(255,255,255,.4)'],2500),1,8),roughness:.95}),cor=metal(),st=std('#22303b',{roughness:.6,metalness:.35}),org=std('#c96a2c',{roughness:.6});
  yard({h:3.3,bh:4.75,wall:rough(cor,'#7d94a3',16,1,.03,{roughness:.6,metalness:.25}),back:rough(wallC,'#40566a',1.25,1,.03,{roughness:.75}),low:std('#1c2833',{roughness:.65}),cap:sn,foot:st,floor:rough(floorC,'#77828c',2,6,.015),paint:std('#e9c31c'),num:'#e9c31c'});
  bank(sn,2.7,.75,5);
  for(const s of[-1,1])for(let i=0;i<6;i++){const z=-3-i*6;add(box(.3,3.9,.3),st,s*(W-.12),1.95,z,2);add(box(.46,.16,.46),sn,s*(W-.12),3.98,z,2);add(box(.32,.3,.32),org,s*(W-.12),2.75,z);const c=new T.CylinderBufferGeometry(.05,.05,6,8);add(c,org,s*(W-.12),3.55,z-3).rotation.x=Math.PI/2}
  /* floodlights either side of the mark */
  for(const x of[-5.6,5.6]){add(box(.12,5.6,.12),st,x,2.8,-D+.3,2);add(box(1,.42,.2),st,x,5.4,-D+.36,2);add(box(.88,.3,.03),M.lamp,x,5.4,-D+.47)}
  const hat=(g,w,h,d)=>{const e=add(rb(w+.06,.2,d+.06,.07),sn,0,h+.07,0,2,g)},cb=std('#4b7690',{map:tex(cor,2,1),roughness:.55,metalness:.2}),co=std('#b9683a',{map:tex(cor,2,1),roughness:.55,metalness:.2});
  crate(cb,st,-4.9,-12,1.3,1.2,1.1,.18,hat);crate(co,st,-4.7,-13.7,1.1,1.8,1.1,-.1,hat);crate(co,st,4.9,-17,1.4,1.2,1.2,-.2,hat);crate(cb,st,5,-26,1.2,1.9,1.2,.1,hat);crate(cb,st,-5,-25,1.5,1.1,1.2,.05,hat);
  const pine=std('#3b5f52',{flatShading:true}),tr=std('#4b3a2e');for(const[x,z,k]of[[-9.3,-10,1],[-10.4,-17,1.25],[-9.2,-25,1.05],[-10.6,-33,1.3],[9.4,-12,1.1],[10.4,-20,1.3],[9.3,-28,1],[10.6,-36,1.25],[-6.6,-40,1.2],[-3.4,-42,1.35],[1,-41.5,1.05],[4,-42.5,1.4],[7,-40,1.15]]){const g=new T.Group();g.position.set(x,0,z);g.scale.setScalar(k);G.add(g);add(new T.CylinderBufferGeometry(.14,.2,1.4,8),tr,0,.7,0,1,g);for(let i=0;i<5;i++){const r=1.5-i*.27,y=1.5+i*.86;const a=add(new T.ConeBufferGeometry(r,1.35,11),pine,0,y,0,2,g),b=add(new T.ConeBufferGeometry(r*.66,.82,11),sn,0,y+.3,0,1,g);a.rotation.y=b.rotation.y=i}}
  horizon(['#4c88ba','#6ba0c9','#9fc4dc','#e4f0f6'],(x,w,h)=>{for(let i=0;i<9;i++)cloud(x,rnd()*w,h*(.4+rnd()*.3),60,'rgba(255,255,255,.3)');
    const peak=(y,amp,n,c1,c2,sh)=>{for(let i=0;i<n;i++){const X=(i+.5+(rnd()-.5)*.6)*w/n,A=amp*(.6+rnd()*.5),B=w/n*(.75+rnd()*.35);x.fillStyle=c1;x.beginPath();x.moveTo(X-B,h);x.lineTo(X,y-A);x.lineTo(X+B,h);x.fill();x.fillStyle=c2;x.beginPath();x.moveTo(X,y-A);const e=h-(y-A),L=k=>B*k;x.lineTo(X+L(.36),y-A+e*.36);x.lineTo(X+L(.2),y-A+e*.33);x.lineTo(X+L(.13),y-A+e*.46);x.lineTo(X+L(.02),y-A+e*.35);x.lineTo(X-L(.1),y-A+e*.5);x.lineTo(X-L(.2),y-A+e*.34);x.lineTo(X-L(.4),y-A+e*.4);x.fill();x.fillStyle=sh;x.beginPath();x.moveTo(X,y-A);x.lineTo(X+B,h);x.lineTo(X+B*.1,h);x.fill()}};
    peak(h*.83,175,12,'#a9c3d5','#eef5fa','rgba(70,105,140,.16)');peak(h*.88,105,19,'#7f9fb6','#f4f9fc','rgba(50,85,120,.2)');x.fillStyle='#e6eff5';x.fillRect(0,h*.955,w,h)})},
foliage(){
  const moss=(x,w,h)=>{for(let i=0;i<70;i++){const X=rnd()*w,Y=h-rnd()*rnd()*h*.9,r=16+rnd()*60,g=x.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,'rgba(78,112,46,.6)');g.addColorStop(1,'rgba(78,112,46,0)');x.fillStyle=g;x.fillRect(X-r,Y-r,2*r,2*r)}};
  const bl=blocks(1024,1024,6,10,['#a9ab9c','#9a9d8d','#b4b5a5','#8f9384'],'#575c4c',moss),wood=blocks(512,512,1,6,['#7a5a3a','#6d4f32','#856544'],'#3c2a19'),dark=std('#33281c'),wd=std('#fff',{map:tex(wood)}),stone=std('#b9baaa');
  const bw=cnv(1024,512,(x,w,h)=>{x.drawImage(wallC,0,0);moss(x,w,h)});
  yard({h:3.7,bh:4.75,wall:rough(bl,'#dfe0d2',7,1.1,.03),back:rough(bw,'#5b6b58',1.25,1,.03),low:std('#26332a',{roughness:.85}),cap:std('#8c8f7e'),foot:std('#565c4a'),floor:rough(blocks(1024,1024,8,8,['#9c9a88','#8f8e7b','#a7a592','#858471'],'#4a5533',(x,w,h)=>{for(let i=0;i<46;i++){const X=rnd()*w,Y=rnd()*h,r=20+rnd()*80,g=x.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,'rgba(74,98,44,.34)');g.addColorStop(1,'rgba(74,98,44,0)');wrap(x,g,X,Y,r,w,h)}}),'#e6e6da',2,6,.02),paint:std('#eeeada'),num:'#eeeada'});
  bank(std('#66763f',{map:tex(speck('#e8e8e8',['rgba(40,60,10,.25)','rgba(220,255,140,.2)'],9000),1,8)}),2.3,.4,9);
  const lf=leafM(['#5f8a45','#4f7a3a','#769f55','#426a31']),lf2=leafM(['#7c9a4b','#64853d','#91ab5e','#516f33']),gr=leafM(['#5c7a38','#4a662d','#6d8a45'],1);
  /* grass along the walls, ivy over the top, bushes, then trees behind */
  const l=[];for(let i=0;i<520;i++){const s=i%2?1:-1,x=s*(W-.15-rnd()*1.75),z=2-rnd()*(D+1);l.push([x,.3+.08*Math.abs(x)*.4,z,.5+rnd()*.35,0,rnd()*3,0,0,.9,.4])}for(let i=0;i<70;i++)l.push([(rnd()*2-1)*W,.2,-D+.35+rnd()*.3,.5+rnd()*.3,0,rnd()*1-.5,0,0,.9,.4]);add(cards(l),gr,0,0,0);
  const iv=[];for(const s of[-1,1])for(let k=0;k<11;k++){const zc=1-rnd()*(D+1),wd2=1+rnd()*1.7,dp=.8+rnd()*2.2;for(let i=0;i<46;i++){const u=rnd()*2-1,y=3.95-rnd()*dp*(1-u*u*.8);iv.push([s*(W-.08-rnd()*.14),y,zc+u*wd2,.42+rnd()*.28,(rnd()-.5)*.7,-s*(Math.PI/2)+(rnd()-.5)*.9,rnd()*6,-s*.6,.6,.35])}}
  for(const c of[-5.4,5.3])for(let i=0;i<190;i++){const u=rnd()*2-1;iv.push([c+u*1.25,4.9-rnd()*3.1*(1-u*u*.7),-D+.08+rnd()*.14,.42+rnd()*.28,(rnd()-.5)*.7,(rnd()-.5)*.9,rnd()*6,0,.55,.8])}for(let i=0;i<90;i++)iv.push([(rnd()*2-1)*W,4.9+(rnd()-.5)*.3,-D+(rnd()-.3)*.4,.42+rnd()*.3,rnd(),rnd()*3,rnd()*3,0,.8,.5]);add(cards(iv),lf,0,0,0);
  const bush=(x,z,k,m)=>{add(clump(80,.85,.62,.7,.52),m,x,.5*k,z).scale.setScalar(k)};bush(5.7,-10,1,lf2);bush(-5.8,-17.5,1.1,lf);bush(5.9,-21,.9,lf);bush(-5.7,-31,1.15,lf2);bush(5.8,-32,1.1,lf);bush(-5.9,-7.5,.8,lf2);
  crate(wd,dark,-5,-12,1.3,1.2,1.1,.18);crate(wd,dark,-4.7,-13.7,1.1,1.8,1.1,-.1);crate(wd,dark,5,-17,1.4,1.2,1.2,-.2);crate(wd,dark,5,-26,1.2,1.9,1.2,.1);crate(wd,dark,-5.1,-25,1.5,1.1,1.2,.05);
  const cg=[clump(230,2.2,1.5,2,.95),clump(230,2.5,1.7,2.1,1)],tr=std('#5a4632');[[-9.4,-8,5.4],[-10,-16,6.2],[-9.3,-24,5.6],[-10,-33,6.4],[9.5,-11,5.8],[10,-19,6.4],[9.4,-28,5.6],[10,-37,6.3],[-6.2,-40,5.7],[-2,-41.5,6.4],[2.6,-41,5.8],[6.8,-40,6.3]].forEach(([x,z,h],i)=>{add(new T.CylinderBufferGeometry(.16,.27,h,9),tr,x,h/2,z,1);const a=add(cg[i%2],i%3?lf:lf2,x,h+.3,z);a.rotation.y=i;a.scale.setScalar(.9+(i%4)*.08)});
  const col=new T.CylinderBufferGeometry(.27,.31,3.1,16);for(const s of[-1,1])for(let i=0;i<4;i++){const z=-6-i*8.5,x=s*(W-1.05);if(i===2&&s<0){add(col,stone,x,.55,z,2).scale.y=.36;continue}add(col,stone,x,1.55,z,2);add(box(.85,.2,.85),stone,x,3.2,z,2);add(box(.85,.24,.85),stone,x,.12,z,2)}
  horizon(['#3f90bd','#5aa3c8','#93c6d4','#e3eed8'],(x,w,h)=>{for(let i=0;i<8;i++)cloud(x,rnd()*w,h*(.42+rnd()*.3),52,'rgba(255,255,246,.28)');ridge(x,w,h,h*.83,80,11,.8,'#a9c6ab');ridge(x,w,h,h*.87,60,17,2.1,'#86ab7c');for(const[c,y,r]of[['#5f8c55',.93,26],['#47733f',.955,34]]){x.fillStyle=c;for(let i=0;i<w;i+=r*.8){x.beginPath();x.arc(i,h*y-rnd()*r*.6,r*(.8+rnd()*.5),0,7);x.fill()}x.fillRect(0,h*y,w,h)}})}};
const HALLS={dark:HALL},LIGHT={
 dark:{h:['#dfe9ff','#3d3d44',.62],s:['#fff1da',1.15,[4,9,3]],r:.5,p:.55,bg:'#1b1d21',f:['#646b75',24,110],e:.92},
 sand:{h:['#c9dcec','#a57f55',.5],s:['#ffe8c8',1.7,[7,8,6]],r:.12,p:0,bg:'#2f7fb4',f:['#dcc7a2',30,170],e:.82},
 snow:{h:['#c6dcf0','#8fa3b4',.58],s:['#fff0dc',1.3,[-7,7.5,7]],r:.2,p:0,bg:'#4c88ba',f:['#bfd3e0',28,150],e:.8},
 foliage:{h:['#cfe3dc','#5c6b40',.55],s:['#ffeec8',1.65,[7,8,6]],r:.15,p:0,bg:'#3f90bd',f:['#b6cdbd',30,160],e:.82}};
function setWall(v){if(!LIGHT[v])v='dark';if(!HALLS[v]){G=HALLS[v]=new T.Group();seed=11;S.add(G);BUILD[v]()}for(const k in HALLS)HALLS[k].visible=k===v;const m=LIGHT[v];
  M.wall.color.copy(lin('#646b75'));M.back.color.copy(lin('#646b75'));M.floor.color.copy(lin('#4a4e55'));M.ceil.color.copy(lin('#1b1d21'));
  hemi.color.copy(lin(m.h[0]));hemi.groundColor.copy(lin(m.h[1]));hemi.intensity=m.h[2];sun.color.copy(lin(m.s[0]));sun.intensity=m.s[1];sun.position.set(m.s[2][0],m.s[2][1],-14+m.s[2][2]+(v==='dark'?14:0));rim.intensity=m.r;PL.forEach(p=>p.intensity=m.p);R.toneMappingExposure=m.e;S.background=lin(m.bg);S.fog=new T.Fog(lin(m.f[0]),m.f[1],m.f[2]);kick()}
function step(dt){let busy=false;for(const b of bots){b.t+=dt;
    if(b.mode==='down'){const k=Math.min(1,b.t/.34);b.g.rotation.x=-1.5*k*k;b.g.position.y=-.25*k*k;busy=true;if(k>=1&&b.t>.55){place(b);b.mode='up';b.t=0;b.g.rotation.x=0;b.g.position.y=-1.95}}
    else if(b.mode==='up'){const k=Math.min(1,b.t/.32),e=1-(1-k)**3;b.g.position.y=-1.95*(1-e);if(k>=1)b.mode='stand';else busy=true}
    if(move&&b.mode!=='down'){b.ph+=dt*b.v;b.x=b.x0+Math.sin(b.ph*1.7)*1.05+Math.sin(b.ph*.63)*.35;busy=true}
    b.g.position.x=b.x;b.g.position.z=b.z;b.g.rotation.y=Math.atan2(-b.x,-b.z)}
  if(shake>0){shake=Math.max(0,shake-dt*5);busy=true}return busy}
function paint(){C.rotation.set(pitch+shake*shake*C.fov*.00042,yaw,0);R.render(S,C)}
function loop(n){run=0;const dt=Math.min(.05,(n-last)/1000);last=n;const b=step(dt);paint();if(on&&b)run=requestAnimationFrame(loop)}
function kick(){if(on&&!run){last=performance.now();run=requestAnimationFrame(loop)}}
/* a mark where a missed shot lands on the ground or a wall */
const holes=[],holeT=tex(cnv(64,64,x=>{const g=x.createRadialGradient(32,32,2,32,32,30);g.addColorStop(0,'rgba(8,8,8,1)');g.addColorStop(.3,'rgba(14,14,14,.95)');g.addColorStop(.42,'rgba(60,60,60,.5)');g.addColorStop(1,'rgba(60,60,60,0)');x.fillStyle=g;x.fillRect(0,0,64,64)})),holeG=new T.PlaneBufferGeometry(.2,.2),holeM=new T.MeshBasicMaterial({map:holeT,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4});
function hole(d){const a=[[(-D+.16)/d.z,0,0,0],[d.y<0?(.02-1.62)/d.y:1e9,-Math.PI/2,0,0],[Math.abs(d.x)>1e-4?(W-.02)/Math.abs(d.x):1e9,0,d.x>0?-Math.PI/2:Math.PI/2,0]].filter(q=>q[0]>0).sort((p,q)=>p[0]-q[0])[0];if(!a||1.62+d.y*a[0]>3.6)return;const m=holes.length<24?new T.Mesh(holeG,holeM):holes.shift();holes.push(m);m.position.set(d.x*a[0],1.62+d.y*a[0],d.z*a[0]);m.rotation.set(a[1],a[2],0);S.add(m)}
const ray=new T.Raycaster(),mid=new T.Vector2(0,0),v3=new T.Vector3();
bots.forEach(b=>{place(b,1);b.mode='stand'});step(0);
const api={
  size(a,b){if(!a||!b)return;w=a;h=b;const d=Math.min(2,devicePixelRatio||1);R.setPixelRatio(d);R.setSize(w,h,false);U.res.value.set(w*d,h*d);U.px.value=1.35*d;lens();kick()},
  zoom(z){zoom=z;lens();kick()},dist(d){dist=d;yaw=pitch=0;holes.splice(0).forEach(m=>S.remove(m));bots.forEach(b=>{place(b,1);b.mode='stand';b.g.position.y=0;b.g.rotation.x=0});step(0);kick()},
  move(m){move=m;if(!m)bots.forEach(b=>b.x0=b.x);kick()},wall:setWall,hl(c){U.col.value.set(c);kick()},
  /* same turn per mouse count as the game: 0.07 degrees times sensitivity */
  turn(mx,my,s){const k=.07*s*Math.PI/180;yaw=Math.max(-1.1,Math.min(1.1,yaw-mx*k));pitch=Math.max(-.6,Math.min(.6,pitch-my*k));kick()},
  look(dx,dy){const k=C.fov*Math.PI/180/h*1.15;yaw=Math.max(-1.1,Math.min(1.1,yaw-dx*k));pitch=Math.max(-.6,Math.min(.6,pitch-dy*k));kick()},
  shoot(){shake=1;C.rotation.set(pitch,yaw,0);C.updateMatrixWorld();ray.setFromCamera(mid,C);const r=ray.ray;let best=null;
    for(const b of bots){if(b.mode==='down')continue;v3.set(b.x,b.g.position.y+1.63,b.z);const slack=.147+.0012*-b.z,hd=r.distanceSqToPoint(v3)<slack*slack;let bd=false;if(!hd){const t=-b.z/Math.max(.01,-r.direction.z),x=r.direction.x*t,y=1.62+r.direction.y*t;bd=Math.abs(x-b.x)<(y>.85&&y<1.5?.36:.21)&&y>0&&y<1.5}if((hd||bd)&&(!best||-b.z<-best.b.z))best={b,hd}}
    if(best&&best.hd){best.b.mode='down';best.b.t=0}if(!best)hole(r.direction);kick();return best?best.hd?'head':'body':'miss'},
  on(v){on=v;if(v)kick();else if(run){cancelAnimationFrame(run);run=0}},still(){step(0);paint()},_:{bots,C,S,U}};
setWall('dark');api.hl('#ff3b46');return api};
