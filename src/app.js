{
const {clamp,mix,ss}=PADDLE,$=i=>document.getElementById(i),V3=THREE.Vector3,Q4=THREE.Quaternion;
const root=document.documentElement,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const FAVE={mia:'fol',jay:'long',red:'long'};
const stk=()=>S.stroke==='two'&&S.rhy==='fol'?'fol':S.stroke; // what the motion model should play
const S={stroke:'two',rhy:'long',pos:'good',err:'legs',lift:1,scoot:false,water:true,sea:'ocean',k:0,kTo:0,Tw:0,lines:true,board:'',who:'',view:'over',manual:false,rate:1.5,play:!calm,t:0,T:0,dist:0,c:{legs:0,back:0,chin:0,short:0,weak:0,wide:0,side:0,look:0,rest:0},w:1,wv:0,bp:0};
const store={get(k){try{return localStorage.getItem('spt-'+k)}catch(e){return null}},set(k,v){try{localStorage.setItem('spt-'+k,v)}catch(e){}}};
if(store.get('theme'))root.dataset.theme=store.get('theme');
const mode=()=>S.pos==='rest'?1:S.pos==='wave'?2:S.pos==='bump'?3:0, wrong=()=>!['good','rest','wave','bump'].includes(S.pos), fixed=()=>S.pos==='legs'&&S.scoot&&S.lift<.025;
const target=()=>{const c={legs:0,back:0,chin:0,short:0,weak:0,wide:0,side:0,look:0,rest:0},p=S.pos;if(p==='legs'){c.legs=S.lift;c.back=S.scoot?0:1}else if(p in c&&p!=='rest')c[p]=1;return c};
const dark=()=>root.dataset.theme?root.dataset.theme==='dark':matchMedia('(prefers-color-scheme:dark)').matches;

/* ---------- scene ---------- */
let R;try{R=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'})}
catch(e){$('wait').textContent='This browser cannot show 3D graphics right now. Try another browser, or turn on hardware acceleration and reload.';for(const i of['left','rail','bGear'])$(i).hidden=true;throw e}
let sharp=Math.min(devicePixelRatio||1,2);R.setPixelRatio(sharp);R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=.9;
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;$('view').appendChild(R.domElement);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,.1,80);
const hemi=new THREE.HemisphereLight(0xeafcff,0x9fb9ae,.72),sun=new THREE.DirectionalLight(0xfff1dc,1.7),rim=new THREE.DirectionalLight(0xbfefff,.28);
sun.position.set(1.6,4.2,2.2);rim.position.set(-3,1.4,-2.5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-2.1,right:2.1,top:1.7,bottom:-1.7,near:1,far:9});sun.shadow.bias=-.0006;sun.shadow.normalBias=.012;scene.add(hemi,sun,rim);

/* ---------- boards: drawn from measured stations ---------- */
let LEN,NOSE,DRAFT,B,dirty=true;const boat=new THREE.Group();scene.add(boat);
const at=(d,k)=>{const s=B.s;let a=0,b=s.length-1;while(b-a>1){const m=(a+b)>>1;s[m][0]<=d?a=m:b=m}return mix(s[a][k],s[b][k],clamp((d-s[a][0])/(s[b][0]-s[a][0])))};
const halfW=d=>at(d,1),rock=d=>at(d,2),thk=d=>at(d,3);
const deckY=(x,z)=>{const d=clamp(NOSE-x,0,LEN),w=Math.max(.02,halfW(d)),f=at(d,4),q=clamp(1-Math.abs(z/w)**2.6);return -DRAFT+rock(d)+thk(d)*(f+(1-f)*Math.sqrt(q))};
const LOGOW=7*.0254,LU={uLogo:{value:null},uL:{value:new THREE.Vector4()},uLa:{value:.88},uWet:{value:0},uWt:{value:0}};
const boardMat=new THREE.MeshPhysicalMaterial({roughness:.32,clearcoat:.35,clearcoatRoughness:.18,transparent:true}),finMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.28,side:THREE.DoubleSide}),plank=new THREE.Group();boat.add(plank);
const WETN='float wh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float wn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wh(i),wh(i+vec2(1,0)),f.x),mix(wh(i+vec2(0,1)),wh(i+vec2(1,1)),f.x),f.y);}\n';
{ // Owner's logo, 7 inches wide, flower on the stringer. It is mixed into the board color itself, under the
  // clear coat, so it takes the same light and shade as the deck and can never float or flicker above it.
  const lg=new THREE.TextureLoader().load(LOGO.src,()=>{dirty=true});lg.anisotropy=8;lg.wrapS=lg.wrapT=THREE.ClampToEdgeWrapping;LU.uLogo.value=lg;
  boardMat.onBeforeCompile=s=>{Object.assign(s.uniforms,LU);
    s.vertexShader='attribute float ed;varying float vE;varying vec3 bP,bN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbP=position;bN=normal;vE=ed;');
    s.fragmentShader='varying float vE;varying vec3 bP,bN;uniform sampler2D uLogo;uniform vec4 uL;uniform float uLa,uWet,uWt;float wetB;\n'+WETN+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      {float side=bN.y>=0.?1.:-1.;vec2 lq=vec2(side*bP.z/uL.y+uL.w,(bP.x-uL.x)/uL.z+.5);   // reads correctly from above and from below
      vec4 lt=texture2D(uLogo,lq);if(lq.x>0.&&lq.x<1.&&lq.y>0.&&lq.y<1.)diffuseColor.rgb=mix(diffuseColor.rgb,pow(lt.rgb,vec3(2.2)),lt.a*uLa);
      // water washing over the rails and sliding back along the deck, plus standing drops
      float wv=wn(vec2(bP.x*3.2+uWt*.55,sign(bP.z)*7.+uWt*.35)),film=smoothstep(.93-.30*wv,1.,vE);vec2 dq=bP.xz*95.;float dr=smoothstep(.80,.88,wn(dq)*.75+wn(dq*2.3)*.25);
      wetB=uWet*max(film,dr*.8);diffuseColor.rgb*=1.-.10*uWet*film;}`)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.06,wetB);')};
}
const WU={uSm:{value:1},uCut:{value:0},uHi:{value:0},uWv:{value:0},uBp:{value:0},uXb:{value:0},uXc:{value:-30},uT:{value:0},uS:{value:0},uV:{value:0},uA:{value:0},uNight:{value:0},uSee:{value:0},uFar:{value:1},uTop:{value:0},uHull:{value:new V3()},uOut:{value:null},uBi:{value:new THREE.Matrix4()},uBd:{value:new THREE.Vector2(1,1)},uBig:{value:0},uBpF:{value:0},uEm:{value:null},uEp:{value:new THREE.Vector4(99,0,1,0)},uEg:{value:0},uH:{value:[new THREE.Vector4(),new THREE.Vector4()]},uN:{value:0},uE:{value:Array.from({length:8},()=>new THREE.Vector4(0,0,-1,0))}};
function shapeBoard(k){
  S.board=k;B=BOARDS[k];LEN=B.L;NOSE=B.nose;DRAFT=B.draft;plank.children.slice().forEach(m=>{m.geometry.dispose();plank.remove(m)});
  const NX=120,NA=40,p=[],uv=[],ed=[],ix=[],nsp=k==='NSP';
  for(let i=0;i<=NX;i++){const e=i/NX,d=LEN*(.5-.5*Math.cos(Math.PI*e)),w=halfW(d),h=thk(d),f=at(d,4),b=-DRAFT+rock(d);
    for(let j=0;j<=NA;j++){const a=j/NA*Math.PI*2,c=Math.cos(a),s=Math.sin(a),z=w*Math.sign(c)*Math.abs(c)**.62,y=b+h*(f+(s>0?(1-f)*s**.8:-f*Math.abs(s)**.62));p.push(NOSE-d,y,z);uv.push(d/LEN,.5+z/.7);ed.push(w>.01?Math.abs(z)/w:1)}}
  for(let i=0;i<NX;i++)for(let j=0;j<NA;j++){const a=i*(NA+1)+j,b=a+NA+1;ix.push(a,a+1,b,b,a+1,b+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('ed',new THREE.Float32BufferAttribute(ed,1));g.setIndex(ix);g.computeVertexNormals();
  {const n=g.attributes.normal,t=new V3();for(let i=0;i<=NX;i++){const a=i*(NA+1),b=a+NA;t.set(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,t.x,t.y,t.z);n.setXYZ(b,t.x,t.y,t.z)}}
  const cv=document.createElement('canvas');cv.width=2048;cv.height=512;const x=cv.getContext('2d'),m=d=>d/LEN*2048,band=(a,b,c)=>{x.fillStyle=c;x.fillRect(m(a),0,m(b)-m(a),512)};
  x.fillStyle='#f3e6c6';x.fillRect(0,0,2048,512);const t0=nsp?.540:.415,t1=nsp?.655:.535;
  band(t0,t1,'#066574');band(t1+.02,t1+.045,'#e08d10');band(LEN-.275,LEN-.185,'#066574');band(LEN-.165,LEN-.145,'#e08d10');x.fillStyle='#b9824a';x.fillRect(0,252,2048,7);
  if(boardMat.map)boardMat.map.dispose();const tx=new THREE.CanvasTexture(cv);tx.encoding=THREE.sRGBEncoding;tx.anisotropy=8;boardMat.map=tx;boardMat.needsUpdate=true;
  {const n=256,u=new Uint8Array(n);for(let i=0;i<n;i++)u[i]=Math.round(clamp(halfW((i+.5)/n*LEN)*2)*255);if(WU.uOut.value)WU.uOut.value.dispose();const q=new THREE.DataTexture(u,n,1,THREE.LuminanceFormat);q.minFilter=q.magFilter=THREE.LinearFilter;q.unpackAlignment=1;q.needsUpdate=true;WU.uOut.value=q;WU.uBd.value.set(NOSE,LEN)}
  LU.uL.value.set(NOSE-(t0+t1)/2,LOGOW,LOGOW*LOGO.aspect,LOGO.flower);                      // centered in the teal nose band
  const bm=new THREE.Mesh(g,boardMat);bm.castShadow=bm.receiveShadow=true;plank.add(bm);
  // the fin: outline read from his picture, thickest a third of the way back and thinner toward the tip
  const fin=(x0,H)=>{const O=FIN.pts,n=14,q=[],uv=[],ix=[];for(const side of[1,-1])O.forEach(([l,r,h,ul,ur,w],j)=>{for(let i=0;i<=n;i++){const u=.5-.5*Math.cos(i/n*Math.PI),t=.0052*(1-.72*h)*2.6*Math.sqrt(u)*(1-u);q.push(-(l+(r-l)*u)*H,-h*H,side*t);uv.push(ul+(ur-ul)*u,w)}});
    const row=n+1,half=O.length*row;for(let s=0;s<2;s++)for(let j=0;j<O.length-1;j++)for(let i=0;i<n;i++){const a=s*half+j*row+i,b=a+row;s?ix.push(a,a+1,b,a+1,b+1,b):ix.push(a,b,a+1,a+1,b,b+1)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(q,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();const f=new THREE.Mesh(g,finMat);f.name='fin';f.position.set(x0,-DRAFT+rock(NOSE-x0)+.006,0);f.castShadow=true;plank.add(f)};
  const C=B.fin*.66;fin(NOSE-LEN+.286+C/2,B.fin);   // one center fin on every board
}
shapeBoard(BOARDS[store.get('board')]?store.get('board'):'NSP');

/* ---------- surfer ---------- */
const bin=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
const rig=BODY.rig,NB=rig.names.length,JP=rig.jp.map(p=>new V3(...p)),IX={};rig.names.forEach((n,i)=>IX[n]=i);
const bones=JP.map(()=>{const b=new THREE.Bone();b.matrixAutoUpdate=false;return b}),rider=new THREE.Group();bones.forEach(b=>rider.add(b));boat.add(rider);
const skelOf=J=>new THREE.Skeleton(bones,J.map(p=>new THREE.Matrix4().makeTranslation(-p.x,-p.y,-p.z))),BJ=JP.map(p=>p.clone()),skel=skelOf(BJ);
function skin(d,mat,sk=skel){
  const g=new THREE.BufferGeometry(),p=bin(d.p,Int16Array),n=bin(d.nr,Int8Array),P=new Float32Array(p.length),N=new Float32Array(p.length);
  for(let i=0;i<p.length;i++){P[i]=p[i]/32000+rig.off[i%3];N[i]=n[i]/127}
  g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));
  g.setAttribute('skinIndex',new THREE.BufferAttribute(bin(d.i,Uint8Array),4));g.setAttribute('skinWeight',new THREE.BufferAttribute(bin(d.w,Uint8Array),4,true));
  if(d.uv)g.setAttribute('uv',new THREE.BufferAttribute(bin(d.uv,Uint16Array),2,true));
  if(d.c){const c=bin(d.c,Uint8Array),C=new Float32Array(c.length);for(let i=0;i<c.length;i++)C[i]=c.length===4*d.n&&i%4===3?c[i]/255:(c[i]/255)**2.2;g.setAttribute('color',new THREE.BufferAttribute(C,c.length/d.n))}
  if(d.k)g.setAttribute('cov',new THREE.BufferAttribute(bin(d.k,Uint8Array),1,true));
  if(d.r){const r=bin(d.r,Int16Array),Q=new Float32Array(r.length);for(let i=0;i<r.length;i++)Q[i]=r[i]/32000+rig.off[i%3];g.setAttribute('rp',new THREE.BufferAttribute(Q,3))}
  g.setIndex(new THREE.BufferAttribute(bin(d.f,Uint16Array),1));
  const m=new THREE.SkinnedMesh(g,mat);m.bind(sk,new THREE.Matrix4());m.frustumCulled=false;m.castShadow=m.receiveShadow=true;rider.add(m);return m;
}
let texLeft=3;const tex=(src,near,srgb)=>{const t=new THREE.TextureLoader().load(src,()=>{texLeft--;dirty=true});if(near){t.minFilter=t.magFilter=THREE.NearestFilter;t.generateMipmaps=false}else t.anisotropy=4;if(srgb)t.encoding=THREE.sRGBEncoding;return t};
{const im=new Image();im.onload=()=>{const c=document.createElement('canvas'),k=Math.min(1,1024/im.width);c.width=im.width*k;c.height=im.height*k;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(im,0,0,c.width,c.height);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;finMat.map=t;finMat.needsUpdate=true;dirty=true};im.src=FIN.src}
const artTex=k=>{const t=new THREE.TextureLoader().load(ART[k].src,()=>{dirty=true});t.anisotropy=8;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;return t};
let touch=BODY.touch;const WET={value:0};
// skin catches the light when it is wet, a little unevenly, like real water on skin
const damp=(m,lo)=>s=>{s.uniforms.uWet=WET;s.fragmentShader='uniform float uWet;\n'+s.fragmentShader;return s};
const WB0=0.9893,WB1=1.0262; // bottom and top of the waistband
const BUMPF='vec3 bmp(vec3 P,vec3 N,float h){vec3 a=dFdx(P),b=dFdy(P),r=cross(b,N),t=cross(N,a);float d=dot(a,r);vec3 g=sign(d)*(dFdx(h)*r+dFdy(h)*t);return normalize(abs(d)*N-g);}\n';
const mapOf=src=>{const c=document.createElement('canvas');c.width=c.height=1;const x=c.getContext('2d');x.fillStyle='rgb(128,128,255)';x.fillRect(0,0,1,1);const t=new THREE.CanvasTexture(c);t.flipY=false;t.anisotropy=4;const im=new Image();im.onload=()=>{t.image=im;t.needsUpdate=true;dirty=true};im.src=src;return t};
// soft muscle relief: the image holds the slope, so the light bends without adding any shape to draw
const BUMPM='uniform sampler2D uMap,uMap2;uniform vec2 uArm;uniform float uMg;vec3 bmm(vec3 P,vec3 N,vec2 dh){vec3 a=dFdx(P),b=dFdy(P),r=cross(b,N),t=cross(N,a);float d=dot(a,r);return normalize(abs(d)*N-sign(d)*(dh.x*r+dh.y*t));}\n';let RELIEF,RELIEF2;const ARMB=new THREE.Vector2(.4,.4);
const LEGM=mapOf(LEGS.map),LEGT=mapOf(LEGS.tone);LEGM.anisotropy=LEGT.anisotropy=8;
const LEGF=`uniform sampler2D uLegM,uLegT;uniform float uLegG;uniform vec3 uSole;vec4 legM,legT;float legK;vec3 lbm(vec3 P,vec3 N,vec2 dh){vec3 a=dFdx(P),b=dFdy(P),r=cross(b,N),t=cross(N,a);float d=dot(a,r);return normalize(abs(d)*N-sign(d)*(dh.x*r+dh.y*t));}
`;
const mkBody=(src,waist,shirt,ao,leg)=>{const aoT=mapOf(ao);if(waist&&!RELIEF){RELIEF=mapOf(BODY.relief.map);RELIEF2=mapOf(BODY.relief.map2)}const bodyMat=new THREE.MeshStandardMaterial({map:tex(src,0,1),roughness:.52,skinning:true});
bodyMat.onBeforeCompile=s=>{Object.assign(s.uniforms,{uWet:WET,uAo:{value:aoT},uLegM:{value:LEGM},uLegT:{value:LEGT},uLegG:{value:LEGS.g*leg[0]},uSole:{value:new V3(...leg[1])}});if(waist){s.uniforms.uMap={value:RELIEF};s.uniforms.uMap2={value:RELIEF2};s.uniforms.uArm={value:ARMB};s.uniforms.uMg={value:BODY.relief.g}}s.vertexShader='attribute float cov;varying float vK;varying vec2 vH;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvK=cov;vH=position.xy;');
  s.fragmentShader=(waist?BUMPM:'')+LEGF+'uniform sampler2D uAo;varying float vK;varying vec2 vH;uniform float uWet;\n'+WETN+s.fragmentShader
  .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+(waist?'{vec2 g=(mix(texture2D(uMap,vUv).rg,texture2D(uMap2,vUv).rg,mix(uArm.x,uArm.y,smoothstep(-.012,.012,vH.x)))*2.-1.)*uMg;normal=bmm(-vViewPosition,normal,vec2(dot(g,dFdx(vUv)),dot(g,dFdy(vUv))));}':'')+'{vec2 g=(legM.rg*2.-1.)*uLegG*legK;normal=lbm(-vViewPosition,normal,vec2(dot(g,dFdx(vUv)),dot(g,dFdy(vUv))));}').replace('#include <map_fragment>',`#include <map_fragment>
    if(vK>.93)discard;${waist?`if(abs(vH.x)<.27&&vH.y<${(shirt||WB0+.012).toFixed(4)}&&vH.y>${waist.toFixed(4)})discard; // skin under the shorts`:''} // skin under the surf top
    {vec2 q=vUv/vec2(${LEGS.u.toFixed(3)},${LEGS.v.toFixed(3)});legK=smoothstep(1.,.97,q.x)*smoothstep(1.,.93,q.y);legM=mix(vec4(.5,.5,.88,1.),texture2D(uLegM,q),legK);legT=texture2D(uLegT,q);vec3 k=diffuseColor.rgb;k*=1.+(.5-legT.b)*.55;k=mix(k,k*vec3(1.16,.84,.80),legT.r);k=mix(k,uSole,legT.g*.55);float h=clamp(legM.b/.88,0.,1.1);k*=vec3(1.-.9*(1.-h),1.-1.15*(1.-h),1.-1.25*(1.-h));diffuseColor.rgb=mix(diffuseColor.rgb,k,legK);}
    diffuseColor.rgb*=1.-.10*uWet;{float a=smoothstep(.05,.80,texture2D(uAo,vUv).b);diffuseColor.rgb*=vec3(.50,.40,.37)+vec3(.50,.60,.63)*a;}${waist?`{float d=vH.y-${WB1.toFixed(4)};diffuseColor.rgb*=1.-step(-.03,d)*step(abs(vH.x),.24)*(.42*exp(-max(d,0.)/.0035)+.16*exp(-max(d,0.)/.016));}`:''}`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n{float w=wn(vUv*70.)*.6+wn(vUv*260.)*.4;roughnessFactor=mix(roughnessFactor+legK*(.10+.10*(w-.5)),mix(mix(.20,.46,w),.36+.34*smoothstep(.25,.75,w),legK),uWet);}').replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n{float e=1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.);reflectedLight.indirectDiffuse+=legK*diffuseColor.rgb*vec3(.55,.16,.08)*e*e*.45;}')};bodyMat.customProgramCacheKey=()=>'body'+(waist||0)+(shirt||'');return bodyMat};
const vc=(r,o)=>new THREE.MeshStandardMaterial(Object.assign({vertexColors:true,roughness:r,skinning:true},o)),
  crisp=m=>{m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <dithering_fragment>','gl_FragColor.a=1.;')};return m}; // cut the cloth and hair edges per pixel
const H0=new V3(0.00000,1.61686,0.04871); // where the men's head joint was when their glasses were drawn
const headB=bones[IX.head],onHead=(o,men)=>{const h=men?H0:JP[IX.head];o.position.sub(h);headB.add(o);return o};
const manEyes=(d=BODY.eyes,sk)=>{const e=skin(d,vc(.15),sk);e.castShadow=false;return e};
const BZ='-.004',BY='.715';
const JEYES=Object.assign({},BODY.eyes,{p:JAY.eyes}),JRIG=Object.assign({},BODY.rig,{jp:JAY.jp}),JSK=skelOf(JAY.jp.map(p=>new V3(...p)));
const RIDERS={red:{touch:BODY.touch,all:[],cloth:[]},mia:{touch:MIA.touch,rig:MIA.rig,all:[],cloth:[]},jay:{touch:JAY.touch,rig:JRIG,all:[],cloth:[]}},wetMats=[];
{ // Red shorts
  const o=RIDERS.red,bm=mkBody(BODY.skin,0.7030,0,BODY.ao,[1.25,[.55,.27,.165]]);wetMats.push(bm);const sh=skin(BODY.shorts,(m=>{const t=artTex('badge'),mt=mapOf(BODY.shorts.map);m.onBeforeCompile=s=>{s.uniforms.uB={value:t};s.uniforms.uMap={value:mt};s.uniforms.uMg={value:BODY.shorts.g};s.vertexShader='varying vec2 vMu;varying vec3 vP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;vMu=uv;');s.fragmentShader='varying vec3 vP;uniform sampler2D uB;varying vec2 vMu;\n'+BUMPF+BUMPM+s.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{vec2 g=(texture2D(uMap,vMu).rg*2.-1.)*uMg;normal=bmm(-vViewPosition,normal,vec2(dot(g,dFdx(vMu)),dot(g,dFdy(vMu))));}').replace('#include <color_fragment>',`
#include <color_fragment>
if(vP.y<.8){if(vP.y<0.6190)discard;diffuseColor.a=1.;float h=vP.y-0.6190,w=fwidth(h);diffuseColor.rgb*=(1.-.34*(1.-smoothstep(.0009-w,.0009+w,abs(h-.0225))))*(.78+.22*smoothstep(0.,.0035,h));}diffuseColor.rgb*=mix(1.,smoothstep(-.25,.85,texture2D(uMap,vMu).b),.60);
{float d=${WB0.toFixed(4)}-vP.y;diffuseColor.rgb*=1.-.45*exp(-max(d,0.)/.004)-.10*exp(-max(d,0.)/.02);}
{vec2 q=vec2(.5+(vP.z-(${BZ}))/(.057*${(ART.badge.w/ART.badge.h).toFixed(4)}),.5+(vP.y-${BY})/.057);if(vP.x<-.10&&q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec4 g=texture2D(uB,q);diffuseColor.rgb=mix(diffuseColor.rgb,pow(g.rgb,vec3(2.2)),g.a);}}`).replace('#include <dithering_fragment>','gl_FragColor.a=1.;')};m.customProgramCacheKey=()=>'badge';return m})(vc(.85,{side:THREE.DoubleSide,alphaTest:.5})));
  o.all=[manEyes(),skin(Object.assign({},BODY.body,BODY.mw),bm)];o.cloth=[sh];
  // Short straight hair in thin layers, lying forward and down from the crown. It fades out at the hairline.
  const LAY=8;for(let i=0;i<=LAY;i++){const k=i/LAY,h=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.72,skinning:true,vertexColors:true,transparent:i===0,alphaTest:i?.5:0});
    h.onBeforeCompile=s=>{s.uniforms.uK={value:k};s.vertexShader='uniform float uK;varying vec3 vP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;transformed+=objectNormal*(uK*.0115*max(0.,color.a-.5)*2.+.0016*smoothstep(.50,.54,color.a));');
      s.fragmentShader='uniform float uK;varying vec3 vP;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      vec2 cr=vec2(vP.x-.006,vP.z-.022);float ph=atan(cr.x,cr.y),ro=length(vec3(cr,vP.y-1.765));ph+=.5*exp(-ro/.03);
      float g=.5+.5*sin(ph*118.+2.6*sin(ph*9.+ro*38.)+1.3*sin(ro*120.+ph*5.));g=g*.45+.55*(.5+.5*sin(ph*263.+3.*sin(ph*17.-ro*52.)+ro*90.));
      if(uK<.001)diffuseColor.a=smoothstep(.50,.565,vColor.a);else diffuseColor.a=vColor.a>.512+.05*g&&g>mix(-.05,.80,uK*uK)?1.:0.;
      diffuseColor.rgb=mix(vec3(.0042,.0034,.0032),vec3(.030,.023,.020),min(1.,uK*max(0.,vColor.a-.5)*2.4)*(.25+.75*g));`).replace('#include <dithering_fragment>',i?'gl_FragColor.a=1.;':'')};
    h.customProgramCacheKey=()=>'short'+(i?1:0);const hm=skin(Object.assign({},JAY.hair,BODY.hair),h);if(i<LAY)hm.castShadow=false;o.all.push(hm)}
  {const b=(s,T)=>new T(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer),L=BODY.locks,a=b(L.p,Int16Array),p=new Float32Array(a.length),of=BODY.rig.off;for(let i=0;i<a.length;i++)p[i]=a[i]/32000+of[i%3];
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(b(L.n,Int8Array),3,true));g.setAttribute('uv',new THREE.BufferAttribute(b(L.uv,Uint8Array),2,true));g.setAttribute('lk',new THREE.BufferAttribute(b(L.id,Uint8Array),1,true));g.setIndex(new THREE.BufferAttribute(b(L.f,Uint16Array),1));
   const hm=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.5,side:THREE.DoubleSide});hm.onBeforeCompile=s=>{s.vertexShader='attribute float lk;varying vec3 vL;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvL=vec3(uv,lk);');
    s.fragmentShader='varying vec3 vL;float hh(float p){return fract(sin(p*127.1)*43758.5453);}float hn(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(hh(i),hh(i+1.),f);}float sd;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    {float a=vL.x+.05*sin(vL.y*5.+vL.z*90.),k=vL.z*731.;sd=.40*hn(a*15.+k)+.35*hn(a*34.+k*1.7)+.25*hn(a*70.+k*3.1);float e=abs(vL.x-.5)*2.;if(vL.y>.62+.40*hn(a*13.+k*2.3)||e>.80+.24*hn(vL.y*7.+k))discard;
     diffuseColor.rgb=mix(vec3(.0085,.0058,.0046),vec3(.046,.027,.018),smoothstep(.25,.85,sd))*(.42+.62*vL.y)*(.80+.4*hh(k));}`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(.92,.50,sd);').replace('#include <dithering_fragment>','gl_FragColor.a=1.;')};
   const me=new THREE.Mesh(g,hm);me.castShadow=true;me.receiveShadow=true;o.all.push(onHead(me))}
}
let makeCloth;
const FOLD='float th=atan(Q.x,Q.z),dn=(0.9893-Q.y);float fd=smoothstep(.0,.006,dn)*(1.-smoothstep(.012,.085,dn));float h=fd*(.0011*sin(th*19.+2.2*sin(th*3.+1.)+Q.y*14.)+.0008*sin(th*31.+1.7*sin(th*5.)-Q.y*22.));',TUG='float th=atan(Q.x,Q.z),up=Q.y-1.0262;float fd=smoothstep(.0,.008,up)*(1.-smoothstep(.015,.075,up));float h=fd*.0009*sin(th*13.+2.*sin(th*3.)+Q.y*30.);'; // small gathers below the band, a light pull in the shirt above it
{ // Surf instructor: navy top with the words across the shoulder blades, khaki shorts, short curls over a fade, black shades
  const o=RIDERS.jay,bm=mkBody(JAY.skin,0.7215,1.13,JAY.ao,[1.35,[.25,.120,.074]]);wetMats.push(bm);
  const words=document.createElement('canvas');words.width=1024;words.height=150;const wt=new THREE.CanvasTexture(words);wt.anisotropy=8;
  const write=()=>{const x=words.getContext('2d'),T='SURF INSTRUCTOR';x.fillStyle='#000';x.fillRect(0,0,1024,150);x.fillStyle='#fff';x.textBaseline='alphabetic';let f=150;const w=()=>{x.font=`600 ${f}px "Hanken Grotesk",system-ui,Arial,sans-serif`;return x.measureText(T).width+T.length*f*.045};while(w()>1000&&f>40)f-=2;let px=(1024-w()+f*.045)/2;for(const ch of T){x.fillText(ch,px,75+f*.35);px+=x.measureText(ch).width+f*.045}wt.needsUpdate=true;dirty=true};write();
  document.fonts&&document.fonts.load('600 100px "Hanken Grotesk"').then(write,()=>{});
  // Cloth is colored from the body's rest position, so seams, panels and words stay sharp and move with the shirt.
  const cloth=(p,body,cut,tx,bump,map)=>{const mt=map&&mapOf(map.map),mt2=map&&map.map2?mapOf(map.map2):mt;const m=new THREE.MeshStandardMaterial(Object.assign({color:0xffffff,skinning:true},p));m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uWords:{value:tx||wt},uWet:WET});if(map)Object.assign(s.uniforms,{uMap:{value:mt},uMap2:{value:mt2},uMg:{value:map.g},uArm:{value:ARMB}});
    s.vertexShader=(map?'varying vec2 vMu;':'')+'attribute vec3 rp;varying vec3 vR,vQ;varying vec4 vC;\n#ifndef USE_COLOR\nattribute vec4 color;\n#endif\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvR=rp;vC=color;vQ=position;'+(map?'vMu=uv;':''));
    s.fragmentShader='uniform sampler2D uWords;uniform float uWet;varying vec3 vR,vQ;varying vec4 vC;'+BUMPF+(map?BUMPM+'varying vec2 vMu;'+'vec3 fold(vec2 u,float x){return mix(texture2D(uMap,u).rgb,texture2D(uMap2,u).rgb,mix(uArm.x,uArm.y,smoothstep(-.02,.02,x)));}':'')+'float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ln(float d,float w){float a=fwidth(d);return 1.-smoothstep(w-a,w+a,abs(d));}float st(float d){float a=fwidth(d);return smoothstep(-a,a,d);}\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n{'+cut+'vec3 c;float ax=abs(vR.x);'+body+(map?'c*=mix(1.,smoothstep(-.25,.85,fold(vMu,vQ.x).b),.60);':'')+'diffuseColor.rgb=c*(1.-.22*uWet);}').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.50,uWet*.8);').replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+(map?'{vec2 g=(fold(vMu,vQ.x).rg*2.-1.)*uMg;normal=bmm(-vViewPosition,normal,vec2(dot(g,dFdx(vMu)),dot(g,dFdy(vMu))));}':'')+(bump?'{vec3 Q=vQ;'+bump+'normal=bmp(-vViewPosition,normal,h);}':'')).replace('#include <dithering_fragment>','gl_FragColor.a=1.;')};m.customProgramCacheKey=()=>body+(bump||'')+(map?'m':'');return m};
  const NAVY='vec3(.0085,.0125,.034)',SLATE='vec3(.050,.082,.205)',TAN='vec3(.36,.23,.12)',KHAKI='vec3(.33,.265,.165)';
  const top=skin(JAY.top,cloth({roughness:.62,side:THREE.DoubleSide},`
  c=${NAVY};float t=max(0.,dot(vec3(ax,vR.yz)-vec3(.208,1.411,.019),vec3(.652,-.758,-.012))/.2546);float lo=1.352+.020*smoothstep(.05,.16,ax)-.17*t,hi=lo+.046+.012*t;
  float pan=st(vR.y-lo)*st(hi-vR.y)*st(ax-.028);c=mix(c,${SLATE},pan);
  float s1=max(ln(vR.y-lo,.0011),ln(vR.y-hi,.0011))*st(ax-.028);
  float hem=ln((vC.r-.5)*.06-.012,.0009);
  c=mix(c,${TAN},.9*max(s1,hem));c*=.93+.14*hs(floor(vR.xy*900.)+floor(vR.z*900.));
  vec2 wq=vec2(.5-vR.x/.262,.5+(vR.y-1.312)/.0384);if(vR.z<.0&&wq.x>0.&&wq.x<1.&&wq.y>0.&&wq.y<1.)c=mix(c,vec3(.86,.815,.70),texture2D(uWords,wq).r*.97);{float d=vQ.y-${WB1.toFixed(4)};c*=1.-.5*exp(-max(d,0.)/.004)-.12*exp(-max(d,0.)/.02);}`,'if(vC.r<.5||vQ.y<'+(WB0+.008).toFixed(4)+')discard;',null,null,JAY.top),JSK);
  makeCloth=cloth;
  // Waistband: a flat woven band with a stitch line along each edge. vR.x runs around the waist, vR.y from the bottom edge to the top.
  const waistband=(d,col,rough,sk)=>skin(d,cloth({roughness:rough,side:THREE.DoubleSide},`
  c=${col};float e=min(vR.y,1.-vR.y);float dash=smoothstep(.18,.30,abs(fract(vR.x/.0042)-.5)*2.);
  float s1=ln(e-.13,.018)*(1.-.0*dash)*step(.28,fract(vR.x/.0046));c*=1.-.10*hs(floor(vR.xy*vec2(900.,40.)));c=mix(c,c*.55,ln(e-.13,.030));c=mix(c,c*3.2+.02,s1*.55);c*=.72+.28*smoothstep(-.02,.07,e);`,'',null,`float h=-.0005*ln(min(Q.y-${WB0.toFixed(4)},${WB1.toFixed(4)}-Q.y)-.0048,.0016);`),sk);
  const sh=skin(JAY.shorts,cloth({roughness:.9,side:THREE.DoubleSide},`
  c=${KHAKI};float z=vR.z-.012-.10*(vR.y-.8);float leg=ax-.115;float edge=st(leg);
  float str=st(.017-abs(z))*edge;c=mix(c,vec3(.27,.052,.040),str);c=mix(c,vec3(.022),max(ln(abs(z)-.017,.0016),ln(abs(z)-.023,.0010))*edge);
  c=mix(c,${KHAKI}*.62,ln(vR.x,.0009));c*=.90+.18*hs(floor(vR.xy*700.)+floor(vR.z*700.));{float d=${WB0.toFixed(4)}-vQ.y;c*=1.-.45*exp(-max(d,0.)/.004)-.10*exp(-max(d,0.)/.02);}{float h=vQ.y-0.6379;c*=1.-.34*ln(h-.0225,.0009);c*=.78+.22*smoothstep(0.,.0035,h);}`,'if(vQ.y<.8?vQ.y<0.6379:vC.a<.5)discard;',null,null,JAY.shorts),JSK);
  o.cloth=[top,sh,waistband(JAY.band,KHAKI,.88,JSK)];RIDERS.red.cloth.push(waistband(BODY.band,'vec3(.60,.040,.014)',.82));o.all=[manEyes(JEYES,JSK),skin(Object.assign({},BODY.body,JAY.body),bm,JSK)];
  // Hair: thin layers over a tight fade. Each layer keeps only the tips of tiny coils, so the edge is soft and full.
  const LAY=11;for(let i=0;i<=LAY;i++){const k=i/LAY,h=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.86,skinning:true,vertexColors:true,transparent:i===0,alphaTest:i?.5:0});
    h.onBeforeCompile=s=>{s.uniforms.uK={value:k};s.vertexShader='uniform float uK;varying vec3 vP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;transformed+=objectNormal*(uK*.0205*max(0.,color.a-.5)*2.-.0026);');
      s.fragmentShader='uniform float uK;varying vec3 vP;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      vec3 q=vP*600.;q+=1.7*sin(q.yzx*.37)+.8*sin(q.zxy*.83);{float w=uK*7.+2.*sin(vP.x*210.)+2.*sin(vP.z*190.+vP.y*160.);q+=.95*uK*vec3(sin(w),cos(w),sin(w+1.6));} // the strands coil as they grow
float g=abs(dot(sin(q),cos(q.yzx)))*.62;g=g*.72+.28*(.5+.5*sin(vP.x*150.+2.*sin(vP.y*130.))*sin(vP.z*140.+vP.y*90.));
      if(uK<.001)diffuseColor.a=smoothstep(.50,.555,vColor.a);else diffuseColor.a=vColor.a>.515+.10*g&&(1.-g)>mix(.20,.80,uK*uK)?1.:0.;
      diffuseColor.rgb=mix(vec3(.0035,.0028,.0026),vec3(.022,.017,.0145),uK*uK*(1.-g));`).replace('#include <dithering_fragment>',i?'gl_FragColor.a=1.;':'')};
    h.customProgramCacheKey=()=>'hair'+(i?1:0);const hm=skin(JAY.hair,h,JSK);if(i<LAY)hm.castShadow=false;o.all.push(hm)}
  // black wrap sunglasses, violet-blue mirror
  const G0=new THREE.Group(),blk=new THREE.MeshStandardMaterial({color:0x0b0b0d,roughness:.42}),lens=new THREE.MeshPhysicalMaterial({color:0x06060e,roughness:.10,metalness:.2,clearcoat:1,emissive:0x080a24,emissiveIntensity:.35});wetMats.push(lens);
  const zf=(x,y)=>.1735-2.9*x*x-.12*(1.668-y);
  const plate=(cx,cy,w,h,n,dz,th,mat)=>{const p=[],ix=[],K=72,RG=7;for(const f of[1,0])for(let r=0;r<=RG;r++)for(let i=0;i<K;i++){const a=i/K*2*Math.PI,c=Math.cos(a),s=Math.sin(a),q=r/RG*(Math.abs(c)**n+Math.abs(s)**n)**(-1/n),y=cy+h*q*s,x=cx+w*q*c*(1+.055*(y-cy)/h);p.push(x,y,zf(x,y)+dz-(f?0:th))}
    const N=(RG+1)*K;for(const f of[0,1])for(let r=0;r<RG;r++)for(let i=0;i<K;i++){const a=f*N+r*K+i,b=f*N+r*K+(i+1)%K,c=a+K,d=b+K;f?ix.push(a,b,c,b,d,c):ix.push(a,c,b,b,c,d)}
    for(let i=0;i<K;i++){const a=RG*K+i,b=RG*K+(i+1)%K;ix.push(a,a+N,b,b,a+N,b+N)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();const m=new THREE.Mesh(g,mat);m.castShadow=mat===blk;G0.add(m)};
  const bar=(a,b,w,h)=>{const d=b.clone().sub(a),m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d.length()),blk);m.position.copy(a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(new V3(0,0,1),d.normalize());m.castShadow=true;G0.add(m)};
  for(const s of[1,-1]){plate(s*.0355,1.662,.0335,.0245,3.6,0,.0045,blk);plate(s*.0355,1.6612,.0290,.0195,3.3,.0009,.001,lens);
    bar(new V3(s*.0665,1.672,zf(.0665,1.672)-.003),new V3(s*.0820,1.6705,.088),.0045,.0105);bar(new V3(s*.0820,1.6705,.0905),new V3(s*.0862,1.664,.036),.004,.0095)}
  bar(new V3(-.008,1.670,zf(0,1.67)-.002),new V3(.008,1.670,zf(0,1.67)-.002),.0045,.008);onHead(G0,1);o.all.push(G0)}
{ // Coral suit: her own body, joints, spring suit and pony tail
  const o=RIDERS.mia,J=MIA.rig.jp.map(p=>new V3(...p)),sk=skelOf(J),bm=mkBody(MIA.skin,0,0,MIA.ao,[.75,[.60,.32,.205]]);wetMats.push(bm);
  
  o.cloth=[skin(MIA.suit,makeCloth({roughness:.60,side:THREE.DoubleSide},`
  vec3 INKY=vec3(.016,.013,.022),CORAL=vec3(.68,.155,.115),SEAM=vec3(.80,.66,.52);
  float side=ax-(.088+.030*smoothstep(1.06,.90,vR.y)+.034*smoothstep(1.08,1.24,vR.y)),slv=(vC.g-.5)*.12;c=INKY;
  float pan=max(st(side)*(1.-st(vR.y-1.262+.10*ax)),st(slv));c=mix(c,CORAL,pan);
  float yoke=1.262-.10*ax;c=mix(c,SEAM,.85*max(max(ln(side,.0010)*(1.-st(vR.y-yoke)),ln(slv,.0010)),ln(hf-.010,.0009)));
  float py=vR.y-1.186+.05*ax*ax*20.,bk=1.-smoothstep(-.012,.004,vR.z),pl=st(.088-abs(py))*(1.-pan)*bk;c=mix(c,vec3(.42,.49,.585),pl);c=mix(c,SEAM,.85*ln(abs(py)-.088,.0010)*(1.-pan)*bk);
  {vec2 q=vec2(.5-vR.x/.200,.5+(vR.y-1.186)/(.200*${(ART.back.h/ART.back.w).toFixed(4)}));vec4 g=texture2D(uWords,q);if(bk>.5&&q.x>.002&&q.x<.998&&q.y>.002&&q.y<.998)c=mix(c,pow(g.rgb,vec3(2.2)),g.a);}
  float zip=ln(vR.x,.0013)*(max(st(vR.y-1.279),st(1.092-vR.y)))*st(vR.y-1.05)*step(vR.z,.0);c=mix(c,vec3(.03),zip);c*=.93+.14*hs(floor(vR.xy*900.)+floor(vR.z*900.));`,'float hf=(vC.r-.5)*.06;{vec3 q=vec3(abs(vQ.x),vQ.yz);if(q.y<.85)hf=dot(q-vec3(.1187,.6502,.0483),vec3(-.036,.9988,-.0336))-.007;else if(q.x>.17&&q.y<1.33&&vC.r<.97)hf=-dot(q-vec3(.2665,1.2242,.0159),vec3(.7005,-.7133,-.0218))-.006;hf=clamp(hf,-.03,.03);}if(hf<0.)discard;',artTex('back'),null,MIA.suit),sk)];
  o.all=[skin(Object.assign({},BODY.body,MIA.body),bm,sk)];
  // Hair: one shell over the whole scalp plus the length down the back. Strands are drawn from the hair's own direction.
  const EC=new V3(...MIA.eyec),hairMat=(vs,body)=>{const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.42,skinning:true,side:THREE.DoubleSide});m.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 vP;varying vec2 vQ;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;vQ=uv;');
    s.fragmentShader='varying vec3 vP;varying vec2 vQ;float strand;\n'+WETN+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n{'+body+'diffuseColor.rgb=mix(vec3(.0060,.0036,.0028),vec3(.046,.024,.015),strand*strand);}')
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(.62,.30,strand);').replace('#include <dithering_fragment>','gl_FragColor.a=1.;')};m.customProgramCacheKey=()=>'miahair'+vs;return m};
  const cap=skin(MIA.hair,hairMat(0,`float u=vQ.x*150.;strand=wn(vec2(u,vP.z*16.+vP.y*9.))*.5+wn(vec2(u*3.1,vP.z*26.))*.5;
    float ed=smoothstep(.88,1.,vQ.y),fz=wn(vec2(vP.x*1500.+vP.z*500.,vQ.y*26.))*.62+wn(vec2(vP.x*3300.+vP.z*1300.,vQ.y*40.))*.38;if(fz<ed*.98)discard;
    float px=abs(vP.x+.0006*sin(vP.z*260.)),fw=fwidth(vP.x),pt=(1.-smoothstep(.0007-fw*.5,.0007+fw,px))*min(1.,.0014/max(fw,.0003))*step(${(EC.z-.085).toFixed(4)},vP.z);
    diffuseColor.rgb=mix(mix(vec3(.0060,.0036,.0028),vec3(.046,.024,.015),strand*strand),vec3(.33,.15,.075),pt*.9);if(false)`),sk);
  const tail=skin(MIA.pony,hairMat(1,`strand=wn(vec2(vQ.x*60.+1.2*wn(vec2(vQ.x*9.,vQ.y*6.)),vQ.y*4.))*.5+wn(vec2(vQ.x*190.,vQ.y*7.))*.5;
    float e=wn(vec2(vQ.x*130.,3.))*.7+wn(vec2(vQ.x*47.,7.))*.3;if(vQ.y>1.02-.42*e)discard;`),sk);
  // eyes: dark brown iris, soft shadow under the lid
  const eyeM=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.09,skinning:true});eyeM.onBeforeCompile=s=>{s.uniforms.uE={value:EC};s.vertexShader='varying vec3 vP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;');
    s.fragmentShader='varying vec3 vP;uniform vec3 uE;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    {vec2 d=vec2(abs(vP.x)-uE.x+.0006,vP.y-uE.y-.0004);float r=length(d)/.0064,a=atan(d.y,d.x);vec3 c=vec3(.80,.77,.74)*(1.-.25*smoothstep(.9,2.1,r));
     vec3 ir=mix(vec3(.115,.045,.018),vec3(.030,.012,.006),smoothstep(.55,1.,r)+.25*sin(a*23.)*sin(a*9.));if(vP.z>uE.z)c=mix(ir,c,smoothstep(.93,1.06,r));if(vP.z>uE.z)c=mix(vec3(.004),c,smoothstep(.36,.46,r));
     c*=mix(.38,1.,smoothstep(.0062,.0018,vP.y-uE.y));diffuseColor.rgb=c;}`).replace('#include <emissivemap_fragment>',`{vec2 d=vec2(vP.x-sign(vP.x)*uE.x-.0020,vP.y-uE.y-.0026);if(vP.z>uE.z)totalEmissiveRadiance+=vec3(.85)*smoothstep(.0013,.0006,length(d));}`)};
  const ey=skin(MIA.eyes,eyeM,sk);ey.castShadow=false;
  const lashM=new THREE.MeshStandardMaterial({color:0x0b0706,roughness:.7,skinning:true,side:THREE.DoubleSide});lashM.onBeforeCompile=s=>{s.vertexShader='varying vec2 vQ;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvQ=uv;');s.fragmentShader='varying vec2 vQ;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nif(abs(fract(vQ.x*62.+vQ.y*.35)-.5)>mix(.5,.06,vQ.y))discard;')};lashM.customProgramCacheKey=()=>'lash';
  const lash=skin(MIA.lash,lashM,sk);lash.castShadow=false;
  // a plumeria behind her left ear
  JP.forEach((p,i)=>p.copy(J[i]));const fl=new THREE.Group(),pm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.55,side:THREE.DoubleSide});
  for(let k=0;k<5;k++){const p=[],c=[],ix=[],NU=10,NVv=6;for(let i=0;i<=NU;i++)for(let j=0;j<=NVv;j++){const u=i/NU,v=j/NVv*2-1,L=.031,wd=.0125*Math.pow(Math.sin(Math.PI*Math.min(1,.10+.86*u)),.8)*(1+.12*v),x=u*L,y=v*wd+.0035*u*u,z=.0065*Math.sin(u*2.4)-.004*u*u+.0042*v*(1-.35*u)+.0022*v*v*u;p.push(x,y,z);const q=clamp((u-.10)/.38);const y1=[.93,.52,.045],w1=[.93,.90,.82];for(let h=0;h<3;h++)c.push(mix(y1[h],w1[h],q*q*(3-2*q)))}
    for(let i=0;i<NU;i++)for(let j=0;j<NVv;j++){const a=i*(NVv+1)+j,b=a+NVv+1;ix.push(a,b,a+1,a+1,b,b+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();const m=new THREE.Mesh(g,pm);m.rotation.z=k*Math.PI*2/5;m.castShadow=true;fl.add(m)}
  fl.position.set(.0905,EC.y+.037,EC.z-.078);fl.rotation.set(-.34,1.50,.3,'YXZ');onHead(fl);JP.forEach((p,i)=>p.copy(BJ[i]));
  // small gold hoops, close to the lobe
  JP.forEach((p,i)=>p.copy(J[i]));const gold=new THREE.MeshStandardMaterial({color:0xe9a93a,metalness:.55,roughness:.26,envMapIntensity:.9,emissive:0x6b3d06,emissiveIntensity:.55}),hoops=[-1,1].map(s=>{const h=new THREE.Mesh(new THREE.TorusGeometry(.0088,.00125,10,36),gold);h.position.set(s*(Math.abs(MIA.lobe[0])+.0012),MIA.lobe[1]-.0052,MIA.lobe[2]+.001);h.rotation.set(0,Math.PI/2-s*.35,0);h.castShadow=true;return onHead(h)});wetMats.push(gold);JP.forEach((p,i)=>p.copy(BJ[i]));
  o.all.push(ey,lash,cap,tail,fl,...hoops)}
const THUMB=.42;function wear(k){S.who=k;const r=RIDERS[k].rig;JP.forEach((p,i)=>r?p.set(...r.jp[i]):p.copy(BJ[i]));fitArms(r||rig);touch=RIDERS[k].touch;for(const n in RIDERS){for(const m of RIDERS[n].all)m.visible=n===k;for(const m of RIDERS[n].cloth)m.visible=n===k}dirty=true}
// A soft sky for wet things to mirror
let envRT=null;function skyLight(){const n=dark(),s=new THREE.Scene(),m=new THREE.Mesh(new THREE.SphereGeometry(10,24,16),new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{n:{value:n?1:0}},vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec3 d;uniform float n;void main(){vec3 v=normalize(d);float h=smoothstep(-.05,.7,v.y);vec3 c=mix(mix(vec3(.85,.95,.97),vec3(.30,.58,.80),h),mix(vec3(.12,.26,.32),vec3(.02,.06,.10),h),n);c=mix(c,mix(vec3(.04,.34,.38),vec3(.01,.08,.11),n),1.-smoothstep(-.12,.02,v.y));c+=mix(9.,3.,n)*pow(max(0.,dot(v,normalize(vec3(1.6,4.2,2.2)))),160.);gl_FragColor=vec4(c,1.);\n#include <encodings_fragment>\n}'}));
  s.add(m);const p=new THREE.PMREMGenerator(R),old=envRT;envRT=p.fromScene(s,0,.1,40);p.dispose();m.geometry.dispose();m.material.dispose();for(const x of[...wetMats,boardMat,finMat]){x.envMap=envRT.texture;x.needsUpdate=true}if(old)old.dispose()}
function wetLook(w){WET.value=w;LU.uWet.value=w;LU.uWt.value=S.T+S.dist*.6;const e=.42*w;for(const x of wetMats)x.envMapIntensity=e;boardMat.envMapIntensity=.30*w;finMat.envMapIntensity=.4*w}

/* ---------- posing ---------- */
const X=new V3(1,0,0),Z=new V3(0,0,1),v=()=>new V3(),q=()=>new Q4();
const Q0=new Q4().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V3(0,0,-1),new V3(1,0,0),new V3(0,-1,0)));
const P=JP.map(v),Q=JP.map(q),one=new V3(1,1,1),aq=(ax,a)=>new Q4().setFromAxisAngle(ax,a);
const basis=(f,n)=>{const a=f.clone().normalize(),b=n.clone().addScaledVector(a,-n.dot(a)).normalize();return new Q4().setFromRotationMatrix(new THREE.Matrix4().makeBasis(a,b,a.clone().cross(b)))};
const NBEND=[.58,.27,.15];const ND={up:18,b:[.66,.22,.12],l:.32,z:.010,y:-.008}; // Diajour's neck, set the same way
const NT={up:20,b:[.70,.22,.08],l:.16,z:.013}; // the men's necks: extra lift in degrees, how the bend is shared, how settled, how far the base is raised
const NECK={red:0.,jay:0.},NKS={nk1:.25,nk2:.45,head:.30},NKI={};for(const n in NKS)NKI[IX[n]]=NKS[n]; // how much shorter each neck is, in metres, shared between its joints
const place=i=>{const p=rig.par[i];P[i].copy(JP[i]).sub(JP[p]);const c=NKI[i]&&NECK[S.who];if(c)P[i].setLength(P[i].length()-c*NKI[i]);P[i].applyQuaternion(Q[p]).add(P[p])};
const AR={};let RX=0,AS=1;const armLen=()=>JP[IX.ua1R].distanceTo(JP[IX.la1R])+JP[IX.la1R].distanceTo(JP[IX.handR]),AL0=0.52817,SH0=0.46836; // the arm length and shoulder height the paddles were drawn for
function fitArms(rig){RX=SH0-(JP[IX.ua1R].y-JP[0].y);AS=armLen()/AL0;for(const s of'RL'){const sg=s==='R'?1:-1,u=JP[IX['la1'+s]].clone().sub(JP[IX['ua1'+s]]),f=JP[IX['hand'+s]].clone().sub(JP[IX['la1'+s]]);
  const hf=new V3(-sg*-1*rig.hf[0]*1,rig.hf[1],rig.hf[2]),hn=new V3(rig.hp[0],rig.hp[1],rig.hp[2]);if(s==='L'){hf.x=-rig.hf[0];hn.x=-rig.hp[0]}else hf.x=rig.hf[0];
  AR[s]={sg,lu:u.length(),lf:f.length(),u:u.clone().normalize(),bu:basis(u,u.clone().cross(f)).invert(),bf:basis(f,u.clone().cross(f)).invert(),bh:basis(hf,hn).invert(),cl:JP[IX['ua1'+s]].clone().sub(JP[IX['clav'+s]]).normalize()}}}
{const done=new Set(),ss=PADDLE.ss;for(const k in RIDERS){const r=RIDERS[k].rig,rg=r||rig;for(const m of RIDERS[k].all){if(!m.isSkinnedMesh||done.has(m.geometry))continue;done.add(m.geometry);
  const g=m.geometry,p=g.attributes.position,no=g.attributes.normal,si=g.attributes.skinIndex.array,sw=g.attributes.skinWeight.array;
  for(const s of'RL'){const H=IX['hand'+s],o=r?new V3(...r.jp[H]):BJ[H],sg=s==='R'?1:-1,f=new V3(sg*rg.hf[0],rg.hf[1],rg.hf[2]).normalize(),n=new V3(sg*rg.hp[0],rg.hp[1],rg.hp[2]);n.addScaledVector(f,-n.dot(f)).normalize();const u=f.clone().cross(n).multiplyScalar(sg),a=v(),idx=[];let L=0;
    for(let i=0;i<p.count;i++){let h=0;for(let j=0;j<4;j++)if(si[i*4+j]===H)h+=sw[i*4+j]/255;if(h>.3){a.fromBufferAttribute(p,i).sub(o);idx.push(i);L=Math.max(L,a.dot(f))}}
    if(idx.length<200)continue;
    const t=f.clone().multiplyScalar(.93).addScaledVector(u,.37).normalize(),ax=t.clone().cross(n).normalize(),piv=o.clone().addScaledVector(f,.12*L).addScaledVector(u,.15*L).addScaledVector(n,.03*L),q4=new Q4();
    for(const i of idx){a.fromBufferAttribute(p,i).sub(o);const F=a.dot(f)/L,W=a.dot(u)/L,N=a.dot(n)/L;if(F>.64)continue;const e=ss(.38,.46,F),w=Math.max(ss(mix(.065,.100,e),mix(.125,.135,e),N),ss(mix(.215,.243,e),mix(.262,.260,e),W))*ss(.10,.32,F);if(w<=0)continue;
      q4.setFromAxisAngle(ax,-THUMB*w);a.fromBufferAttribute(p,i).sub(piv).applyQuaternion(q4).add(piv);p.setXYZ(i,a.x,a.y,a.z);a.fromBufferAttribute(no,i).applyQuaternion(q4);no.setXYZ(i,a.x,a.y,a.z)}}}}}
wear(RIDERS[store.get('who')]?store.get('who'):'jay');
const twist=(rel,ax)=>{const d=rel.x*ax.x+rel.y*ax.y+rel.z*ax.z,t=new Q4(ax.x*d,ax.y*d,ax.z*d,rel.w);return t.lengthSq()<1e-9?new Q4():t.normalize()};
const HIPX=-.33,hands={R:v(),L:v()},elbows={R:v(),L:v()};let shoulderX=0;
const tw=v(),ta=v();
function lowest(set){let lo=9;for(let i=0;i<set.p.length/3;i++){tw.set(0,0,0);for(let k=0;k<4;k++){const w=set.w[i*4+k]/255;if(!w)continue;const b=set.i[i*4+k];ta.set(set.p[i*3],set.p[i*3+1],set.p[i*3+2]).sub(JP[b]).applyQuaternion(Q[b]).add(P[b]);tw.addScaledVector(ta,w)}
  lo=Math.min(lo,tw.y-deckY(tw.x,Math.min(.2,Math.abs(tw.z))))}return lo}
// A spread of points on each hand and forearm, so the arms can feel the board they are paddling.
const FEEL={};function feelOf(k){if(FEEL[k])return FEEL[k];const o=FEEL[k]={};let g=null;for(const m of RIDERS[k].all)if(m.isSkinnedMesh&&(!g||m.geometry.attributes.position.count>g.attributes.position.count))g=m.geometry;
  const p=g.attributes.position.array,si=g.attributes.skinIndex.array,sw=g.attributes.skinWeight.array;
  for(const s of'RL'){const H=IX['hand'+s],F=[IX['la1'+s],IX['la2'+s]],hand=[],fore=[];for(let i=0;i<p.length/3;i++){let h=0,f=0;for(let j=0;j<4;j++){const b=si[i*4+j],w=sw[i*4+j]/255;if(b===H)h+=w;else if(F.includes(b))f+=w}if(h>.45)hand.push(i);else if(h+f>.9)fore.push(i)}
    const pick=(L,n)=>{const out=[L[0]],D=L.map(()=>9);while(out.length<Math.min(n,L.length)){const a=out[out.length-1];let far=0,best=0;L.forEach((b,j)=>{const d=(p[a*3]-p[b*3])**2+(p[a*3+1]-p[b*3+1])**2+(p[a*3+2]-p[b*3+2])**2;D[j]=Math.min(D[j],d);if(D[j]>best){best=D[j];far=j}});out.push(L[far])}return out};
    const rg=RIDERS[k].rig||rig,sg=s==='R'?1:-1,ff=new V3(sg*rg.hf[0],rg.hf[1],rg.hf[2]),nn=new V3(sg*rg.hp[0],rg.hp[1],rg.hp[2]),uu=ff.clone().cross(nn),low=new Set(); // the spots that touch first when the palm lies flat, whichever way it tips
    for(let a=-.3;a<=.31;a+=.1)for(let b=-.3;b<=.31;b+=.1){let best=-9,at=0;const dx=nn.x+a*ff.x+b*uu.x,dy=nn.y+a*ff.y+b*uu.y,dz=nn.z+a*ff.z+b*uu.z;for(const i of hand){const d=p[i*3]*dx+p[i*3+1]*dy+p[i*3+2]*dz;if(d>best){best=d;at=i}}low.add(at)}
    const hs=[...new Set([...low,...pick(hand,72)])],L=[...hs,...pick(fore,30)],t=o[s]={n:L.length,m:hs.length,p:[],i:[],w:[]};for(const i of L){t.p.push(p[i*3],p[i*3+1],p[i*3+2]);for(let j=0;j<4;j++){t.i.push(si[i*4+j]);t.w.push(sw[i*4+j]/255)}}}return o}
const ease0=(x,k)=>x<=-k?0:x>=k?x:(x+k)*(x+k)/(4*k),FELT={out:0,fore:0,up:0,gap:0};
// The room each arm needs is worked out once for the whole loop, softened, and played back, so the arm never twitches off the rail.
const HUG=.011,TUCK=.07,TUCKG=.7;let feeling=null;const FEELR=16,SOFT=6,ELB=4,ROOMS=new Map(),roomKey=()=>S.who+stk()+S.pos+S.board+S.scoot;
const spline=(a,x,wrap)=>{const n=a.length,i=Math.floor(x),u=x-i,g=j=>a[wrap?((j%n)+n)%n:clamp(j,0,n-1)],v=1-u;return (v*v*v*g(i-1)+(3*u*u*u-6*u*u+4)*g(i)+(-3*u*u*u+3*u*u+3*u+1)*g(i+1)+u*u*u*g(i+2))/6};
function room(fresh){const key=roomKey();if(!fresh&&ROOMS.has(key))return ROOMS.get(key);const T=PADDLE.loop(stk(),mode()).T,n=Math.max(8,Math.round(T*FEELR)),wrap=mode()!==2,was=S.c,wob=S.wob;S.c=target();S.wob=0;const raw={R:[[],[],[],[]],L:[[],[],[],[]]};feeling={R:[0,0,0,0],L:[0,0,0,0]};
  for(let i=0;i<n;i++){pose(Math.min(T-.001,T*i/(wrap?n:n-1)));for(const s of'RL'){raw[s][0].push(feeling[s][0]);raw[s][1].push(feeling[s][1]);raw[s][2].push(feeling[s][2]);raw[s][3].push(feeling[s][3])}}
  feeling=null;S.c=was;S.wob=wob;const at=(a,i)=>a[wrap?(i+n)%n:clamp(i,0,n-1)],
    soft=(a,j)=>{const D=j===2?4:j?2:0,m=a.map((_,i)=>{let q=-9;for(let k=-D;k<=D;k++)q=Math.max(q,at(a,i+k));return q});let o=m;for(let k=0;k<(j===1?2:j?SOFT:3);k++)o=o.map((_,i)=>(at(o,i-1)+2*at(o,i)+at(o,i+1))/4);return o};
  const r={T,n,wrap,R:raw.R.map(soft),L:raw.L.map(soft)};ROOMS.set(key,r);mend(r);return r}
function mend(r){quiet=true;let near=new Set();const {n,T,wrap}=r,at=(a,i)=>a[wrap?(i+n)%n:clamp(i,0,n-1)],was=S.c,wob=S.wob;S.c=target();S.wob=0;for(let go=0;go<4;go++){const bad={R:Array(n).fill(0),L:Array(n).fill(0)};let any=false;for(let i=0;i<n*2;i++){if(go&&!near.has(i))continue;pose(Math.min(T-.001,T*i/2/(wrap?n:n-1)));for(const s of'RL'){const q=dig(feelOf(S.who)[s],s==='R'?1:-1);if(q>0){any=true;for(const k of[i>>1,(i+1)>>1]){const m=wrap?k%n:Math.min(k,n-1);bad[s][m]=Math.max(bad[s][m],q+.003)}}}}if(!any)break;near=new Set();for(let i=0;i<n;i++)if(bad.R[i]||bad.L[i])for(let k=-7;k<8;k++)near.add(((2*i+k)%(2*n)+2*n)%(2*n));for(const s of'RL'){const w=bad[s].map((_,i)=>Math.max(at(bad[s],i-1),at(bad[s],i),at(bad[s],i+1))),v=w.map((_,i)=>(at(w,i-1)+2*at(w,i)+at(w,i+1))/4);r[s][0]=r[s][0].map((x,i)=>x+v[i])}}S.c=was;S.wob=wob;quiet=false}
function dig(set,sg){let q=0;for(let n=0;n<set.m;n++){tw.set(0,0,0);for(let j=0;j<4;j++){const w=set.w[n*4+j];if(!w)continue;const b=set.i[n*4+j];ta.set(set.p[n*3],set.p[n*3+1],set.p[n*3+2]).sub(JP[b]).applyQuaternion(Q[b]).add(P[b]);tw.addScaledVector(ta,w)}const d=NOSE-tw.x;if(d<=0||d>=LEN)continue;const e=halfW(d)-tw.z*sg,y=tw.y+DRAFT-rock(d);if(e>0&&e<.06&&y>0&&y<thk(d)-.004)q=Math.max(q,e)}return q}
// how far this arm must move out past the rail, and up off the deck
function feel(set,sg){let out=-1,fore=-1,up=-1,gap=9;for(let n=0;n<set.n;n++){tw.set(0,0,0);for(let j=0;j<4;j++){const w=set.w[n*4+j];if(!w)continue;const b=set.i[n*4+j];ta.set(set.p[n*3],set.p[n*3+1],set.p[n*3+2]).sub(JP[b]).applyQuaternion(Q[b]).add(P[b]);tw.addScaledVector(ta,w)}
    const d=NOSE-tw.x;if(d<=0||d>=LEN)continue;const w=halfW(d),z=tw.z*sg,top=-DRAFT+rock(d)+thk(d);{const q=(w-z)*(1-PADDLE.ss(.004,.075,tw.y-top));if(n<set.m)out=Math.max(out,q);else fore=Math.max(fore,q)}
    if(Math.abs(z)<w){const y=tw.y-deckY(tw.x,z);up=Math.max(up,n<set.m?-y:-y*2);gap=Math.min(gap,y)}}
  FELT.out=out;FELT.fore=fore;FELT.up=up;FELT.gap=gap;return FELT}
const LEGP={};function legPts(k){if(LEGP[k])return LEGP[k];let g=null;for(const m of RIDERS[k].all)if(m.isSkinnedMesh&&(!g||m.geometry.attributes.position.count>g.attributes.position.count))g=m.geometry;
  const p=g.attributes.position.array,si=g.attributes.skinIndex.array,sw=g.attributes.skinWeight.array,o={};for(const s of'RL'){const mk=()=>({p:[],i:[],w:[]}),foot=mk(),knee=mk(),F=IX['foot'+s],kn=JP[IX['ca1'+s]];
    for(let i=0;i<p.length/3;i++){let f=0;for(let j=0;j<4;j++)if(si[i*4+j]===F)f+=sw[i*4+j]/255;const near=Math.abs(p[i*3+1]-kn.y)<.10&&Math.sign(p[i*3])===Math.sign(kn.x)&&p[i*3+2]>kn.z&&Math.abs(p[i*3]-kn.x)<.1,t=f>.55?foot:near?knee:null;if(!t||i%(t===foot?5:3))continue;t.p.push(p[i*3],p[i*3+1],p[i*3+2]);for(let j=0;j<4;j++){t.i.push(si[i*4+j]);t.w.push(sw[i*4+j])}}
    o[s]={foot,knee}}return LEGP[k]=o}
function toeEnd(){let x=9;for(const s of'RL'){const f=legPts(S.who)[s].foot;for(let i=0;i<f.p.length/3;i++){tw.set(0,0,0);for(let k=0;k<4;k++){const w=f.w[i*4+k]/255;if(!w)continue;const b=f.i[i*4+k];ta.set(f.p[i*3],f.p[i*3+1],f.p[i*3+2]).sub(JP[b]).applyQuaternion(Q[b]).add(P[b]);tw.addScaledVector(ta,w)}x=Math.min(x,tw.x)}}return x}
// the weight is held at the pelvis, so the knees only rest lightly and the toes come home to the board. lg bends them up (a mistake).
function legsHome(up,roll,lg,sway){const A=x=>x*Math.PI/180,L=legPts(S.who);for(const s of'RL'){const sg=s==='R'?1:-1,k=n=>IX[n+s],lift=up[s]||0;
  let pt=54;const put=(th,kn)=>{const h=q().copy(Q[0]).multiply(aq(Z,sg*A(6.4))).multiply(aq(X,A(th)));place(k('th1'));Q[k('th1')].copy(Q[0]).slerp(h,.6);place(k('th2'));Q[k('th2')].copy(h);const c=q().copy(h).multiply(aq(Z,-sg*A(2.2))).multiply(aq(X,A(kn)));place(k('ca1'));Q[k('ca1')].copy(c);place(k('ca2'));Q[k('ca2')].copy(c);place(k('foot'));Q[k('foot')].copy(c).multiply(aq(Y1,A(sg*5))).multiply(aq(X,A(pt-lift*260)))};
  let th=0,kn=3;const solve=(x,f,want,set,lo,hi)=>{let a=x;set(a);let fa=f()-want;for(let i=0;i<3;i++){set(a+1.5);const sl=(f()-want-fa)/1.5;if(Math.abs(sl)<1e-5)break;a=clamp(a-fa/sl,lo,hi);set(a);fa=f()-want}return a};
  const knee=.016+lift*.35;th=solve(th,()=>lowest(L[s].knee),knee,x=>put(x,kn),-14,14);kn=solve(kn,()=>lowest(L[s].foot),lift-.002,x=>put(th,x),-3,30);
  if(lowest(L[s].foot)>lift+.003)pt=solve(pt,()=>lowest(L[s].foot),lift-.002,x=>{pt=x;put(th,kn)},22,84);if(lg>0){const h=q().copy(Q[0]).multiply(aq(Z,sg*A(mix(6.4,8,lg)))).multiply(aq(X,A(mix(th,-1.5,lg))));place(k('th1'));Q[k('th1')].copy(Q[0]).slerp(h,.6);place(k('th2'));Q[k('th2')].copy(h);
    const c=q().copy(h).multiply(aq(Z,-sg*A(mix(2.2,3.5,lg))+sway*lg*1.9)).multiply(aq(X,A(mix(kn,91,lg))));place(k('ca1'));Q[k('ca1')].copy(c);place(k('ca2'));Q[k('ca2')].copy(c);place(k('foot'));Q[k('foot')].copy(c).multiply(aq(Y1,A(sg*5*(1-lg)))).multiply(aq(X,A(mix(pt-lift*260,34,lg))))}
  LEGS_AT[s]=[th,kn,pt]}}
const Y1=new V3(0,1,0),LEGS_AT={};
// Where he lies: his toes this far from the tail, whoever he is and whatever the board. 5 inches for an easy cruise, 4 when
// he works harder, and a little closer on the shorter boards. Too far back hangs his toes off the end.
const SHORTER={"9'6\"":-1.5,"10'0\"":-1},TOES=()=>(stk()==='fol'?4:5)+(SHORTER[S.board]||0),BACK=.215,LIES=new Map();let LIE=0,quiet=false;
function lie(){const k=S.who+S.board+TOES();let x=LIES.get(k);if(x===undefined){const was=feeling,c=S.c,wob=S.wob,pos=S.pos,z={};for(const n in c)z[n]=0;LIES.set(k,0);S.c=z;S.wob=0;S.pos='good';feeling={R:[0,0,0,0],L:[0,0,0,0]};x=-.27;for(let i=0;i<3;i++){LIES.set(k,x);pose(0);legsHome({R:0,L:0},0,0,0);x+=TOES()*.0254-(toeEnd()-(NOSE-LEN))}feeling=was;S.c=c;S.wob=wob;S.pos=pos;LIES.set(k,x)}return LIE=x}
const HX=c=>HIPX+lie()-BACK*c.back;
function pose(t){
  const ROOM=feeling?null:room(),c=S.c,rest=mode(),e={R:PADDLE.env(stk(),rest,t,'r'),L:PADDLE.env(stk(),rest,t,'l')};
  const lg=c.legs,ch=c.chin,rs=e.R.rest*(rest?1:0),sway=S.wob||0,A=x=>x*Math.PI/180;
  const pull=k=>e[k].p1+e[k].p2,bd=PADDLE.torso(stk(),rest,t),live=(1-.62*ch)*(1-.5*c.weak)*(1-.35*c.side),roll=A(12.5)*bd.roll*live,bow=A(4.5)*bd.bend*live,lift=bd.arch*live;
  const glance=rest===2?PADDLE.bump(.9,1.5,2.0,2.7,t):0,look=c.look+glance*.75,side=c.side,
    arch=mix(mix(21+rs*6,2,ch),9,side)-lg*2+lift,neck=mix(mix(47-rs*0,31,ch),22,side)-lift*.35+bd.nod*live-(bd.tuck||0)*live,turn=A(-(74*look+66*side)),tw=A(-20*look),hip=HX(c)+RX+(bd.slide||0);
  // trunk
  P[0].set(hip,0,0);Q[0].copy(Q0).multiply(aq(new V3(0,1,0),roll*.12-sway*.35+A(9)*(bd.hip||0)*live)).multiply(aq(Z,A(2.6)*(bd.hipYaw||0)*live));
  const bend=[.12,.2,.25,.25,.18];
  for(let i=1;i<=5;i++){place(i);Q[i].copy(Q[i-1]).multiply(aq(X,-A(arch*bend[i-1]))).multiply(aq(new V3(0,1,0),roll*.2+tw*.2-(i<3?A(4.5)*(bd.hip||0)*live:0))).multiply(aq(Z,bow*.2-(i<3?A(1.3)*(bd.hipYaw||0)*live:0)))}
  for(let i=6;i<=8;i++){place(i);{const n=S.who==='mia'?ND:NT;if(i===6&&(n.z||n.y))P[6].add(new V3(0,n.y||0,-n.z).applyQuaternion(Q[5]))}if(i>6)P[i].lerp(P[i-1],S.who==='mia'?ND.l:NT.l); // neck stays settled into the shoulders, not stretched out
    Q[i].copy(Q[i-1]).multiply(aq(X,-A((neck+(S.who==='mia'?ND:NT).up)*(S.who==='mia'?ND:NT).b[i-6]))).multiply(aq(new V3(0,1,0),-roll*.21+turn*[.27,.3,.43][i-6])).multiply(aq(Z,-bow*.22))}
  // settle the body onto the deck
  const dy=-lowest(touch.torso)-.012;for(let i=0;i<NB;i++)P[i].y+=dy;
  if(!feeling&&!quiet)legsHome(bd.toes,roll,lg,sway);
  shoulderX=hip-(bd.slide||0)-RX+.455;
  for(const s of'RL'){
    const a=AR[s],k=n=>IX[n+s],K=PADDLE.arm(stk(),rest,t,s.toLowerCase(),c),g=x=>new V3(x[0],x[1],x[2]*a.sg);
    const set=feelOf(S.who)[s],on0=bd.on||0,on1=bd.flat||0;let outBy=0,upBy=0,open=0,tuck=0,el,wr,ff;if(!feeling){const x=t/ROOM.T*(ROOM.wrap?ROOM.n:ROOM.n-1);outBy=spline(ROOM[s][0],x,ROOM.wrap);upBy=spline(ROOM[s][1],x,ROOM.wrap);open=spline(ROOM[s][2],x,ROOM.wrap);tuck=spline(ROOM[s][3],x,ROOM.wrap)}
    for(let pass=feeling?0:12;pass<13;pass++){ // place the arm, feel for the board, and place it again clear of it
    const tgt=new V3(shoulderX+K[0]*AS,K[1]+upBy,(K[2]+outBy)*a.sg),pole=g([K[3],K[4],K[5]+open]),f1=g(K.slice(6,9)),pn=g(K.slice(9,12));
    // shoulder blade follows the hand a little: that is where the extra reach comes from
    place(k('clav'));tgt.x=mix(tgt.x,P[k('clav')].x,tuck);tgt.y=mix(tgt.y,P[k('clav')].y,tuck);const base=a.cl.clone().applyQuaternion(Q[5]),want=tgt.clone().sub(P[k('clav')]).normalize();
    const full=new Q4().setFromUnitVectors(base,want),am=2*Math.acos(clamp(Math.abs(full.w))),fr=Math.min(.32+.13*(bd.blade||0),(.5+.12*(bd.blade||0))/Math.max(am,.01));Q[k('clav')].copy(new Q4().slerp(full,fr)).multiply(Q[5]);
    place(k('ua1'));const sh=P[k('ua1')],to=tgt.clone().sub(sh),full2=a.lu+a.lf;let D=to.length();{const r=D/full2;if(r>.94){const n=.94+.05*(1-Math.exp(-(r-.94)/.05));to.multiplyScalar(n/r);D=n*full2}} // the elbow softens near full reach and never locks
    const dir=to.clone().normalize(),ca=clamp((a.lu*a.lu+D*D-a.lf*a.lf)/(2*a.lu*D),-1,1),pp=pole.addScaledVector(dir,-pole.dot(dir)).normalize();
    ff=f1;el=sh.clone().addScaledVector(dir,a.lu*ca).addScaledVector(pp,a.lu*Math.sqrt(1-ca*ca));wr=sh.clone().add(to);const du=el.clone().sub(sh).normalize(),df=wr.clone().sub(el).normalize(),hinge=dir.clone().cross(pp).negate();
    const Qu=basis(du,hinge).multiply(a.bu),Qf=basis(df,hinge).multiply(a.bf);
    // spread the arm's turn along its length so the skin does not wring
    const sw=new Q4().setFromUnitVectors(a.u.clone().applyQuaternion(Q[k('clav')]),du).multiply(Q[k('clav')]);
    Q[k('ua1')].copy(sw).slerp(Qu,.5);place(k('ua2'));P[k('ua2')].copy(sh).addScaledVector(du,JP[k('ua2')].distanceTo(JP[k('ua1')]));Q[k('ua2')].copy(sw).slerp(Qu,.85);
    // the hand follows the forearm: a wrist gives a little, it does not fold
    {const f0=ff.normalize(),th=Math.acos(clamp(f0.dot(df),-1,1)),most=mix(.30,1.25,on1),lim=mix(most*Math.tanh(th/most),th,on1);if(th>1e-4){const ax=df.clone().cross(f0).normalize(),turnBack=aq(ax,lim-th);f0.applyQuaternion(turnBack);pn.applyQuaternion(turnBack)}}
    const Qh=basis(ff,pn).multiply(a.bh);
    const rel=Qh.clone().multiply(Qf.clone().invert()),tq=twist(rel,df);if(tq.w<0){tq.x*=-1;tq.y*=-1;tq.z*=-1;tq.w*=-1}
    P[k('la1')].copy(el);Q[k('la1')].copy(new Q4().slerp(tq,.25).multiply(Qf));
    P[k('la2')].copy(el).addScaledVector(df,JP[k('la2')].distanceTo(JP[k('la1')]));Q[k('la2')].copy(new Q4().slerp(tq,.68).multiply(Qf));
    P[k('hand')].copy(wr);Q[k('hand')].copy(Qh);
    if(pass<12){const f=feel(set,a.sg),o2=ease0(f.fore,.006)*(1-on0),dip=1-PADDLE.ss(-.045,.035,wr.y),o1=mix(ease0(f.out,.004),f.out+HUG,dip)*(1-on0),e1=Math.min(o2*14,ELB-open),u1=on0*(ease0(f.up,.004)*(1-on1)-(f.gap<9?f.gap-.001:0)*on1);outBy+=o1;upBy+=u1;open+=e1;const g1=S.who==='mia'?Math.min(ease0(f.fore-.012,.004)*(1-on0)*TUCKG,TUCK-tuck):0;tuck+=g1;if(g1+e1+Math.abs(o1)+Math.abs(u1)<3e-4)pass=11}}
    if(feeling){feeling[s][0]=outBy;feeling[s][1]=upBy;feeling[s][2]=open;feeling[s][3]=tuck}
    {const r=(wr.x-P[k('ua1')].x)/(a.lu+a.lf);ARMB[s==='R'?'x':'y']=1-PADDLE.ss(-.75,.7,r)}elbows[s].copy(el);hands[s].copy(wr).addScaledVector(ff.normalize(),.09);
  }
  for(let i=0;i<NB;i++)bones[i].matrix.compose(P[i],Q[i],one);
}



/* ---------- balance: his weight against the water pushing up under the board ---------- */
const MASS={jay:68,red:68,mia:52},BOARDKG={'NSP':10.74,"9'6\"":7.2,"10'0\"":7.9,"11'0\"":10,"12'0\"":11},TRIM=new Map();
function weightAt(){const X=n=>P[IX[n]].x,m2=n=>(X(n+'R')+X(n+'L'))/2,hp=m2('th1'),sh=m2('ua1');return .07*(X('head')+.03)+.50*(hp+(sh-hp)*.62)+2*(.030*(m2('ua1')*.42+m2('la1')*.58)+.018*(m2('la1')*.54+m2('hand')*.46)+.0095*m2('hand')+.112*(m2('th1')*.59+m2('ca1')*.41)+.034*(m2('ca1')*.55+m2('foot')*.45)+.0115*m2('foot'))}
function trimFor(){const k=S.who+S.board;if(TRIM.has(k))return TRIM.get(k);const n=64,dx=LEN/n,sec=[];let bc=0,bv=0;
  for(let i=0;i<n;i++){const d=(i+.5)*dx,w=halfW(d),h=thk(d),f=at(d,4),A=[0];const wide=y=>{if(y<f){const s=Math.pow(clamp(1-y/f),1/.62);return 2*w*Math.pow(Math.max(0,1-s*s),.31)}const s=Math.pow(clamp((y-f)/(1-f)),1/.8);return 2*w*Math.pow(Math.max(0,1-s*s),.31)};for(let j=0;j<16;j++)A.push(A[j]+wide((j+.5)/16)*h/16);sec.push({d,h,r:rock(d),A});bc+=A[16]*d;bv+=A[16]}bc/=bv;
  const M=MASS[S.who],mb=BOARDKG[S.board]||9,W=(M+mb)/1025,sub=(z,t)=>{let V=0,X=0;for(const s of sec){const u=clamp(-(z+s.r+(LEN/2-s.d)*t)/s.h)*16,i=Math.min(15,u|0),a=s.A[i]+(s.A[i+1]-s.A[i])*(u-i);V+=a*dx;X+=a*dx*s.d}return[V,X/Math.max(V,1e-9)]},
    out=[];for(let j=0;j<=36;j++){const x=-1.0+j*.05,cg=(M*(NOSE-x)+mb*bc)/(M+mb);let a=-.12,b=.14,z=0;for(let i=0;i<22;i++){const t=(a+b)/2;let p=-.45,q=.3;for(let g=0;g<24;g++){z=(p+q)/2;sub(z,t)[0]>W?p=z:q=z}sub(z,t)[1]<cg?a=t:b=t}const t=(a+b)/2;out.push([Math.atan(t),z+DRAFT-(NOSE-LEN/2)*t])}
  TRIM.set(k,out);return out}
function balance(){const L=trimFor(),x=clamp((weightAt()+1)/.05,0,35.999),i=x|0,u=x-i;const q=mix(L[i][0],L[i+1][0],u),m=.030,r=q>.018?.018+(m-.018)*(1-Math.exp(-(q-.018)/(m-.018))):q;return[r,mix(L[i][1],L[i+1][1],u)*(q>.018?r/q:1)] /* he catches the tail before it sinks far */}
// how the board sits under him on average, so it rides a touch nose up. Worked out once for each surfer, board and paddle.
const SITS=new Map();function sits(){const k=S.who+S.board+TOES()+stk();let x=SITS.get(k);if(x===undefined){const c=S.c,z={},w=S.wob,pos=S.pos;for(const n in c)z[n]=0;S.c=z;S.wob=0;S.pos='good';quiet=true;room();quiet=true;x=0;const T=PADDLE.loop(stk(),0).T;for(let i=0;i<8;i++){pose(T*i/8);legsHome({R:0,L:0},0,0,0);x+=balance()[0]/8}quiet=false;S.c=c;S.wob=w;S.pos=pos;SITS.set(k,x)}return x}
/* ---------- hand path ---------- */
const PC=[0x9df3f2,0xffb52e,0xffb52e,0x9df3f2],BAD=0xff4a26; // reaching and coming back are teal, pulling is gold. Red is kept for mistakes
const trail=new THREE.Group();boat.add(trail);const trailMat=new THREE.MeshBasicMaterial({toneMapped:false,vertexColors:true,transparent:true,opacity:.9});
const guideMat=new THREE.MeshBasicMaterial({color:0x9df3f2,transparent:true,opacity:.95,toneMapped:false}),edgeMat=new THREE.MeshBasicMaterial({toneMapped:false,color:0x03323c,transparent:true,opacity:.8,side:THREE.BackSide});
function buildTrail(){
  trail.children.slice().forEach(m=>{m.geometry.dispose();trail.remove(m)});
  const N=130,span=S.stroke==='two'?3.7:3.1,t0=S.stroke==='two'?0:.35,bad=wrong()&&!fixed(),keep=S.c,pos=S.pos,rhy=S.rhy;S.rhy='long'; // both rhythms follow the same path
  const run=(guide)=>{const pts={R:[],L:[]},col={R:[],L:[]};S.pos='good';if(guide)S.c={legs:0,back:0,chin:0,short:0,weak:0,wide:0,side:0,look:0,rest:0};
    for(let i=0;i<=N;i++){const t=t0+span*i/N;pose(t);for(const s of'RL'){pts[s].push(hands[s].clone());const b=PADDLE.beat(stk(),0,t);col[s].push(S.stroke==='two'?PC[Math.min(3,b)]:hands[s].y<-.01?PC[1]:PC[3])}}
    S.pos=pos;S.c=keep;
    for(const s of'RL'){const cur=new THREE.CatmullRomCurve3(pts[s],false),g=new THREE.TubeGeometry(cur,220,guide?.0052:.0068,6,false),n=g.attributes.position.count,c=new Float32Array(n*3),k=new THREE.Color();
      for(let i=0;i<n;i++){k.setHex(bad?BAD:col[s][Math.min(N,Math.round(cur.getUtoTmapping(Math.floor(i/7)/220)*N))]).convertSRGBToLinear();k.toArray(c,i*3)}
      g.setAttribute('color',new THREE.BufferAttribute(c,3));trail.add(new THREE.Mesh(new THREE.TubeGeometry(cur,220,guide?.0092:.0118,6,false),edgeMat),new THREE.Mesh(g,guide?guideMat:trailMat));trail.children.slice(-2).forEach((m,i)=>m.renderOrder=7+i+(guide?0:2))}};
  run(false);if(bad)run(true);S.rhy=rhy;
}

/* ---------- water: a cut block of ocean, so the hands stay visible ---------- */
const WX=5,WZ=2.8,DEEP=.78;
const wave=`uniform float uT,uS,uWv,uXc,uBp,uXb,uSm;float bmp(vec2 p){float d=mod(p.x+.02*p.y*p.y-uXb+${(PADDLE.BUMP.L/2).toFixed(2)},${PADDLE.BUMP.L.toFixed(2)})-${(PADDLE.BUMP.L/2).toFixed(2)};return ${PADDLE.BUMP.H.toFixed(2)}*exp(-d*d/${(PADDLE.BUMP.w**2).toFixed(3)})*(1.-smoothstep(9.,17.,length(p)));}float hill(vec2 p){float d=p.x-uXc+.012*p.y*p.y;float w=d>0.?${PADDLE.WAVE.f.toFixed(2)}:${PADDLE.WAVE.b.toFixed(2)};return ${PADDLE.WAVE.H.toFixed(2)}*exp(-d*d/(w*w));}float hgt(vec2 p){float x=p.x+uS;return uWv*hill(p)+uBp*bmp(p)+.013*sin(1.25*x+.5*p.y+2.*uT)+.009*sin(1.9*x-1.5*p.y+2.7*uT)+uSm*.005*sin(-1.1*x+3.2*p.y+3.2*uT)+.003*sin(5.*x+3.1*p.y+4.4*uT)+uSm*.0018*sin(8.3*x-5.2*p.y+5.6*uT);}`;
const small=(x,z,xc)=>PADDLE.bumpAt(x+.02*z*z,xc),swell=(x,z,xc)=>PADDLE.hill(x+.012*z*z,xc);
const CHOP=()=>1-.88*S.k; // how much of the small chop is left: all of it in the ocean, almost none in the cutaway
const hgt=(x,z,T,s)=>{x+=s;return .013*Math.sin(1.25*x+.5*z+2*T)+.009*Math.sin(1.9*x-1.5*z+2.7*T)+CHOP()*.005*Math.sin(-1.1*x+3.2*z+3.2*T)+.003*Math.sin(5*x+3.1*z+4.4*T)+CHOP()*.0018*Math.sin(8.3*x-5.2*z+5.6*T)};
const fade=`uniform float uFar,uBig,uTop,uBpF,uCut,uHi;float open(vec2 p){float cw=mix((1.-smoothstep(2.5,3.55,abs(p.x)))*(1.-smoothstep(1.15,2.05,-uFar*p.y)),1.-smoothstep(.62,1.,length(p/vec2(3.9,2.65))),uHi);float k=max(max(uBig,uTop),uBpF),a=1.39+k*4.61,b=1.+k*4.2;return mix((1.-smoothstep(2.5*a,3.55*a,abs(p.x)))*(1.-smoothstep(1.15*b,2.05*b,-uFar*p.y))*(1.-max(uTop,uBpF)*smoothstep(1.15*b,2.05*b,abs(p.y))),cw,uCut);}`;
const noise=`float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`;
const surf=new THREE.Mesh(new THREE.PlaneGeometry(WX*2,WZ*2,150,80).rotateX(-Math.PI/2),new THREE.ShaderMaterial({uniforms:WU,transparent:true,depthWrite:false,side:THREE.DoubleSide,
 vertexShader:wave+`uniform float uTop;varying vec3 w;void main(){vec3 p=position;{vec2 r=abs(p.xz)/vec2(${WX.toFixed(1)},${WZ.toFixed(1)});p.xz*=1.+max(vec2(uWv),max(uTop,uBp)*r*r)*vec2(3.32,3.);}p.y=hgt(p.xz);w=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
 fragmentShader:'uniform float uV,uA,uNight,uSee;uniform vec3 uHull;uniform sampler2D uOut;uniform mat4 uBi;uniform vec2 uBd;uniform vec4 uH[2],uE[8];uniform int uN;varying vec3 w;'+wave+fade+noise+`
 float FW;
 float hull(float x){float a=clamp(abs(x-uHull.x)/uHull.y,0.,1.);return uHull.z*pow(max(0.,1.-pow(a,3.2)),.62);}
 float rip(vec2 p){float x=p.x+uS;vec2 q=vec2(x,p.y);float f1=1.-smoothstep(.055,.13,FW),f2=1.-smoothstep(.028,.065,FW),f3=1.-smoothstep(.012,.030,FW);float r=f1*(.0020*sin(17.*x+6.*p.y+5.6*uT)+.0016*sin(9.*x-21.*p.y+5.*uT)+.0022*sin(-6.*x+11.*p.y+4.3*uT))+uSm*f2*.006*(ns(q*7.+vec2(uT*.9,uT*.3))-.5)+(.3+.7*uSm)*f3*.003*(ns(q*17.-vec2(uT*.4,uT*1.2))-.5);
  if(dot(p,p)<14.)for(int i=0;i<uN;i++){vec4 e=uE[i];{float d=length(p-e.xy),k=d-.05-.42*e.z;if(k*k<.055)r+=e.w*.009*sin(k*48.)*exp(-k*k*110.)*exp(-e.z*.95);}}
  r/=1.+uBig*.10*dot(p,p)/(1.+.35*length(p));float s=abs(p.y)-hull(min(p.x,uHull.x+uHull.y*.97));float aft=max(0.,1.25-p.x);float wk=abs(p.y)-.10-aft*.30;r+=uV*.010*sin(wk*42.)*exp(-wk*wk*90.)*smoothstep(0.,.5,aft)*exp(-aft*.35);return r;}
 void main(){vec2 p=w.xz;{vec2 a=fwidth(p);FW=max(a.x,a.y);}float e=.006;float r0=rip(p)+hgt(p);vec3 n=normalize(vec3(r0-rip(p+vec2(e,0.))-hgt(p+vec2(e,0.)),e,r0-rip(p+vec2(0.,e))-hgt(p+vec2(0.,e))));
  vec3 vd=normalize(cameraPosition-w);if(!gl_FrontFacing)n=-n;float fr=pow(1.-clamp(dot(n,vd),0.,1.),3.6);vec3 l=normalize(vec3(1.6,4.2,2.2));
  float sp=pow(max(0.,dot(reflect(-l,n),vd)),90.)*(1.-smoothstep(.022,.070,FW));float x=p.x+uS;
  vec3 deep=mix(vec3(.0,.30,.38),vec3(.0,.09,.14),uNight),lite=mix(vec3(.05,.62,.62),vec3(.02,.26,.32),uNight),sky=mix(vec3(.72,.93,.96),vec3(.10,.30,.38),uNight);
  vec3 c=mix(deep,lite,.45+.35*ns(vec2(x,p.y)*1.3)+n.x*1.6);vec3 rf=reflect(-vd,n);sky=mix(sky,mix(vec3(.30,.62,.80),vec3(.03,.12,.19),uNight),smoothstep(.05,.85,rf.y));c=mix(c,sky,fr*.80);
  float side=abs(p.y)-hull(p.x),fo=0.,g=ns(vec2(x*9.,p.y*16.))*.6+ns(vec2(x*23.,p.y*31.))*.4;
  float ws=ns(vec2(x*4.5,uT*1.6+sign(p.y)*9.));fo+=uV*exp(-side*side*mix(1100.,170.,ws*ws))*step(p.x,uHull.x+uHull.y*.92)*smoothstep(uHull.x+uHull.y*.95,.2,p.x)*(.45+.5*ws);
  float aft=uHull.x-uHull.y*.88-p.x;if(aft>0.)fo+=uV*exp(-pow(p.y/(.16+aft*.12),2.))*exp(-aft*.9)*.85;
  for(int i=0;i<2;i++){float d=length((p-uH[i].xy)*vec2(1.,1.25));fo+=uH[i].z*exp(-d*d*95.)*1.1;}
  if(dot(p,p)<14.)for(int i=0;i<uN;i++){vec4 v=uE[i];{float d=length(p-v.xy);float q=(d-.04-.13*v.z)*13.;if(q*q<6.)fo+=v.w*exp(-q*q)*exp(-v.z*1.5)*.8;}}
  float cr=(p.x-uXc)+.012*p.y*p.y;float up=uWv*exp(-pow((cr-.12-.35*ns(vec2(p.y*1.7,uT*.4)))/.34,2.))*smoothstep(-15.,-5.,uXc);fo+=up*(.45+.6*smoothstep(.3,.65,ns(vec2(p.y*.7+uT*.25,uT*.3))));
  {float hh=clamp(hill(p)/${PADDLE.WAVE.H.toFixed(2)},0.,1.),face=smoothstep(-.3,.9,cr)*smoothstep(4.6,1.6,cr);c=mix(c,mix(deep*1.05,vec3(.10,.72,.66)*(1.-.62*uNight),hh*hh),uWv*.72*face);c=mix(c,sky,uWv*.30*(1.-smoothstep(-2.6,.1,cr))*hh);}
  float bA=0.;{float bh=bmp(p)/${PADDLE.BUMP.H.toFixed(2)},bs=(bmp(p+vec2(.1,0.))-bmp(p-vec2(.1,0.)))*5.;c=mix(c,mix(vec3(.10,.52,.54),vec3(.03,.24,.30),uNight),uBp*.60*bh);c=mix(c,mix(vec3(.02,.33,.40),vec3(.0,.09,.14),uNight),uBp*clamp(bs*4.2,0.,.62));c=mix(c,mix(vec3(.50,.86,.86),vec3(.16,.46,.54),uNight),uBp*clamp(-bs*3.2,0.,.42));bA=uBp*smoothstep(.12,.75,bh);}
  fo=smoothstep(.34,.80,fo*(.45+1.1*g));
  c=mix(c,mix(vec3(1.),vec3(.62,.80,.84),uNight),fo)+sp*mix(1.1,.5,uNight);
  float a=mix(mix(.52,.80,fr),.95,fo);a*=1.-.38*uSee*(1.-fo);
  a=mix(a,max(a,.86),uWv);a=mix(a,max(a,.80),bA);a*=open(p);
  {vec3 b=(uBi*vec4(w,1.)).xyz;float d=(uBd.x-b.x)/uBd.y;if(d>0.&&d<1.){float into=texture2D(uOut,vec2(d,.5)).r*.5-abs(b.z);a*=mix(1.,.05,smoothstep(-.004,.030,into));}} // only a thin wash crosses the rail
  gl_FragColor=vec4(pow(c,vec3(1./2.2))*1.,a*uA);
  gl_FragColor.rgb=mix(c,gl_FragColor.rgb,.55);}`}));
surf.renderOrder=5;
const skirt=(()=>{const p=[],ix=[],N=120,pt=[];const run=(ax,az,bx,bz)=>{for(let i=0;i<N;i++)pt.push([mix(ax,bx,i/N),mix(az,bz,i/N)])};run(-WX,-WZ,WX,-WZ);run(WX,-WZ,WX,WZ);run(WX,WZ,-WX,WZ);run(-WX,WZ,-WX,-WZ);pt.push(pt[0]);
 pt.forEach(([x,z])=>p.push(x,1,z,x,0,z));for(let i=0;i<pt.length-1;i++){const a=i*2;ix.push(a,a+1,a+2,a+2,a+1,a+3)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);
 const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:WU,transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:wave+`uniform float uTop;varying float d;varying vec2 q;void main(){vec3 p=position;{vec2 r=abs(p.xz)/vec2(${WX.toFixed(1)},${WZ.toFixed(1)});p.xz*=1.+max(vec2(uWv),max(uTop,uBp)*r*r)*vec2(3.32,3.);}d=1.-p.y;q=p.xz;p.y=mix(-${DEEP},hgt(p.xz),position.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
 fragmentShader:'uniform float uA,uNight,uSee;varying float d;varying vec2 q;'+fade+'void main(){vec3 c=mix(mix(vec3(.22,.74,.76),vec3(.03,.42,.52),d),mix(vec3(.05,.36,.42),vec3(.01,.14,.2),d),uNight);float e=1.-smoothstep(0.,.022,d);gl_FragColor=vec4(mix(c,vec3(.9,1.,1.),e*.7*(1.-.5*uNight)),uA*open(q)*mix(mix(.26,.42,d),.8,e)*(1.-.3*uSee)*(1.-smoothstep(.45,1.,d)));}'}));m.renderOrder=6;m.frustumCulled=false;return m})();
const sand=new THREE.Mesh(new THREE.PlaneGeometry(WX*2,WZ*2,1,1).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({roughness:1,transparent:true}));sand.position.y=-DEEP;sand.renderOrder=-2;sand.receiveShadow=true;WU.uEm.value=artTex('emblem');
// hidden: the first one is about 40 seconds in, then one every two minutes or so
const FIND={first:24,every:72,side:1,a:0,far:true};
function findNow(){const n=Math.max(0,Math.round((S.dist-FIND.first)/FIND.every)),x=FIND.first+n*FIND.every-S.dist,e=WU.uEp.value;if(Math.abs(x)>7||FIND.far){FIND.far=false;FIND.side=cam.position.z<-.3?-1:1;FIND.a=Math.atan2(-cam.position.z,-cam.position.x);if(Math.abs(cam.position.x)+Math.abs(cam.position.z)<.6)FIND.a=0} // turn it to face whoever is looking, while it is out of sight
  // up on the picture points away from the viewer
  const u=FIND.a+Math.PI/2;e.set(x,.74*FIND.side,Math.cos(u),Math.sin(u));WU.uEg.value=ss(1.9,.6,Math.abs(x-.8));FIND.x=x}
sand.material.onBeforeCompile=s=>{Object.assign(s.uniforms,{uT:WU.uT,uS:WU.uS,uNight:WU.uNight,uFar:WU.uFar,uTop:WU.uTop,uCut:WU.uCut,uHi:WU.uHi,uBig:WU.uBig,uBpF:WU.uBpF,uEm:WU.uEm,uEp:WU.uEp,uEg:WU.uEg});s.vertexShader='uniform float uTop,uBpF;varying vec2 wp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.xz*=1.+max(uTop,uBpF)*vec2(3.32,3.);wp=transformed.xz;');
 s.fragmentShader='uniform float uT,uS,uNight,uEg;uniform vec4 uEp;uniform sampler2D uEm;varying vec2 wp;'+noise+fade+'\n'+s.fragmentShader.replace('#include <map_fragment>',`vec2 p=vec2(wp.x+uS,wp.y);float rp=sin(p.x*13.+ns(p*2.2)*7.+p.y*1.2);float reef=smoothstep(.60,.74,ns(p*.95+4.)*.7+ns(p*3.1)*.3);
 vec3 c=mix(vec3(.80,.72,.52),vec3(.90,.84,.66),.5+.5*rp)*(.92+.16*ns(p*40.));c=mix(c,vec3(.34,.33,.24)*(.7+.6*ns(p*9.)),reef*.8);
 vec2 k=p*4.2;float ca=0.;for(int i=0;i<3;i++){float t=uT*(.5+.15*float(i));k+=vec2(cos(t+k.y*1.3),sin(t*.9+k.x*1.2))*.55;ca+=1./(.12+abs(sin(k.x+t)+cos(k.y-t)));}c*=.80+.075*ca*(1.-uNight*.6);
 vec3 lit=vec3(0.);{vec2 d=wp-uEp.xy+.012*vec2(sin(wp.y*9.+uT*1.3),cos(wp.x*8.+uT*1.1));vec2 q=vec2(d.x*uEp.z+d.y*uEp.w,-d.x*uEp.w+d.y*uEp.z)/1.9;if(dot(q,q)<.26){vec4 g=texture2D(uEm,vec2(.5+q.x,.5-q.y));g.rgb=pow(g.rgb,vec3(2.2));
   float dust=smoothstep(.18,.62,ns(p*2.3+7.)*.62+ns(p*8.)*.38),cv=g.a*(1.-smoothstep(.43,.50,length(q))*.6)*mix(.34+.34*dust,.90,uEg);
   c=mix(c,g.rgb*(.80+.35*ns(p*40.))*(.85+.06*ca),cv);
   float sw=exp(-pow((q.x*.8+q.y*.6-(uEg*2.2-1.1))*7.,2.)),tw=pow(max(0.,ns(p*26.)*ns(p*26.+9.)*2.2-.55),2.)*(.5+.5*sin(uT*5.+ns(p*13.)*30.));
   lit=(g.rgb*(.10+.42*uNight)+vec3(1.,.78,.38)*(sw*.55+tw*2.2*(1.-abs(uEg*2.-1.)*.4)))*uEg*g.a;}}
 c=mix(c,vec3(.10,.55,.58),mix(.38,.20,uEg*step(length(wp-uEp.xy),.95)));diffuseColor.rgb=mix(c,c*vec3(.18,.36,.44),uNight)+lit*mix(1.,.55,uNight);diffuseColor.a*=open(wp)*(1.-smoothstep(${(WZ-1.1).toFixed(2)},${WZ.toFixed(2)},abs(wp.y)/(1.+max(uTop,uBpF)*3.)));`)};
const pad=new THREE.Mesh(new THREE.PlaneGeometry(9,9).rotateX(-Math.PI/2),new THREE.ShadowMaterial({opacity:.16}));pad.position.y=-DEEP;pad.receiveShadow=true;
REEF.water={fade,uniforms:{uFar:WU.uFar,uBig:WU.uBig,uTop:WU.uTop,uBpF:WU.uBpF,uCut:WU.uCut,uHi:WU.uHi}};const sea=new THREE.Group();sea.add(sand,surf,skirt);scene.add(sea,pad,REEF.group);
const lineG=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([-2.1,0,-.8,2.1,0,-.8,2.1,0,.8,-2.1,0,.8],3));
const level=new THREE.LineLoop(lineG,new THREE.LineBasicMaterial({color:0x1391a0,transparent:true,opacity:.35}));scene.add(level);

/* ---------- drops off the fingers and splashes at the surface ----------
   Every particle's birth is fixed to a moment of the stroke, so pausing and scrubbing always show the same water. Bubbles are switched off. */
const SU={now:{value:0},T:{value:1},D:{value:0},DT:{value:0},wrap:{value:1},px:{value:1},on:{value:0},night:{value:0}};
const SPV=`uniform float now,T,D,DT,wrap,px,on;attribute vec3 vel;attribute vec4 b;varying float al,kd;
 void main(){float age=now-b.x,dr=D-b.y;if(age<0.){if(wrap>.5){age+=T;dr+=DT;}else age=99.;}kd=b.w;vec3 p=position;float life,sz;
  if(b.w<.5){ // bubble: left behind by the board, curling and rising
   life=1.1+.9*b.z;float a=b.z*40.+age*6.5*sign(vel.z),r=.008+.055*sqrt(age)*(.4+.6*fract(b.z*7.));p.x-=dr;p.x+=vel.x*.10*(1.-exp(-age*3.))+r*cos(a);p.y+=(.07+.13*fract(b.z*13.))*age+r*.7*sin(a);p.z+=vel.z*.02+r*.5*sin(a*1.3);
   float top=smoothstep(-.05,-.012,p.y);p.y=min(p.y,-.010);sz=(.004+.011*fract(b.z*29.))*(1.+.4*age);al=(1.-smoothstep(.55*life,life,age))*(1.-.75*top)*smoothstep(0.,.05,age);
  }else{ // drop: thrown or falling, gone when it meets the water
   life=1.4;p+=vel*age;p.y-=4.9*age*age;sz=.005+.008*fract(b.z*29.);al=(p.y>.004&&age<life)?1.:0.;}
  vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;al*=on;gl_PointSize=al>.01?clamp(sz*px/-mv.z,1.6,22.):0.;if(al<.01)gl_Position=vec4(2.,2.,2.,1.);}`;
const SPF=`uniform float night;varying float al,kd;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;float hi=exp(-dot(q+vec2(.35,.4),q+vec2(.35,.4))*7.);
  float a=kd<.5?mix(.20,.75,smoothstep(.35,.95,r))+hi*.6:.55+hi*.5;vec3 c=mix(vec3(.93,1.,1.),vec3(.62,.82,.86),night);gl_FragColor=vec4(c,al*a*(1.-smoothstep(.8,1.,r)));}`;
const spMat=o=>new THREE.ShaderMaterial({uniforms:SU,vertexShader:SPV,fragmentShader:SPF,transparent:true,depthWrite:false}),SP={bub:null,drop:null};
for(const[k,o]of[['bub',4],['drop',8]]){const m=new THREE.Points(new THREE.BufferGeometry(),spMat());m.frustumCulled=false;m.renderOrder=o;boat.add(m);SP[k]=m}
function buildSpray(c,h){
  const m=mode(),dt=.02,out={bub:{p:[],v:[],b:[]},drop:{p:[],v:[],b:[]}};let sd=11;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647,put=(o,p,v,t,kind)=>{o.p.push(...p);o.v.push(...v);o.b.push(t,G.D(t),rn(),kind)};
  for(const s of['r','l']){const sg=s==='r'?1:-1;let old=null,due=0,exit=9;
    for(let t=0;t<G.T-.002;t+=dt){const k=PADDLE.arm(stk(),m,t,s,c),f=.10+.07*rn(),P=[h+.455+k[0]+f*k[6],k[1]+f*k[7],(k[2]+f*k[8])*sg];
      if(old){const v=[(k[0]-old[0])/dt,(k[1]-old[1])/dt,(k[2]-old[2])/dt*sg],w=-v[0]-G.U(t)*.6,wet=k[1]<-.02,was=old[1]<-.02;exit=was&&!wet?0:exit+dt;
        if(wet!==was){const n=wet?26:16;for(let i=0;i<n;i++){const a=rn()*6.28,q=.25+.55*rn();put(out.drop,[P[0]+.03*Math.cos(a),.012,P[2]+.03*Math.sin(a)],[q*Math.cos(a)+(wet?.25:-.25),.55+1.05*rn(),q*Math.sin(a)],t,1)}}
        if(!wet&&exit<1.15){const n=exit<.4?1:.45*(1-exit/1.15)+.1;if(rn()<n){const g=.14+.05*rn();put(out.drop,[h+.455+k[0]+g*k[6],Math.max(.02,k[1]+g*k[7]),(k[2]+g*k[8])*sg+(rn()-.5)*.05],[v[0]*.45+(rn()-.5)*.15,Math.min(.5,v[1]*.3),v[2]*.45+(rn()-.5)*.15],t,1)}}}
      old=k}}
  for(const k in out){const g=SP[k].geometry,o=out[k];g.dispose();const n=new THREE.BufferGeometry();n.setAttribute('position',new THREE.Float32BufferAttribute(o.p,3));n.setAttribute('vel',new THREE.Float32BufferAttribute(o.v,3));n.setAttribute('b',new THREE.Float32BufferAttribute(o.b,4));SP[k].geometry=n}
}
function sprayNow(w){SU.now.value=S.t;SU.T.value=G.T;SU.D.value=G.D(S.t);SU.DT.value=G.d[G.N];SU.wrap.value=mode()===2?0:1;SU.px.value=VH*sharp/(2*Math.tan(cam.fov*Math.PI/360));SU.on.value=w;SU.night.value=pal.night;SP.bub.visible=false;SP.drop.visible=w>.02}

/* ---------- speed and splash events ---------- */
let G,Good,ev=[];
function plan(quick){ // quick: while a slider is moving, the slower parts wait until it stops
  const c=target(),m=mode(),keep=G&&G.m===m?S.t/G.T:0,h=HX(c);
  G=PADDLE.glide(stk(),m,c);G.m=m;Good=wrong()?PADDLE.glide(stk(),0,{...target(),legs:0,back:0,chin:0,short:0,weak:0,wide:0,side:0,look:0,rest:0}):null;G.loss=Good?Math.round((1-G.mean/Good.mean)*100):0;
  S.t=clamp(keep)*G.T%G.T;ev=[];
  for(const s of['r','l']){let y0=PADDLE.arm(stk(),m,0,s,c)[1];for(let i=1;i<=G.T*50;i++){const t=i/50,k=PADDLE.arm(stk(),m,Math.min(t,G.T-.001),s,c);if((k[1]<-.01)!==(y0<-.01))ev.push({t,x:h+.455+k[0]+.08*k[6],z:(k[2]+.05*k[8])*(s==='r'?1:-1),w:(k[1]<y0?1:.55)});y0=k[1]}}
  if(!quick&&S.pos==='legs')room(true); // the lift slider moved the body
  const cc=S.c;S.c=c;S.wob=0;buildTrail();settle();S.c=cc;dirty=true;clearTimeout(plan.t);const rest=()=>{const k=S.c;S.c=target();S.wob=0;buildSpray(S.c,HX(S.c));S.c=k;dirty=true};if(quick)plan.t=setTimeout(rest,180);else rest();
}

/* ---------- cameras: every view is fitted to the space the controls leave free ---------- */
const views={front:{n:'Front',d:[1.0,.62,.72],p:[1.0,.95,.50]},side:{n:'Side',d:[.10,.20,1]},over:{n:'Top'},head:{n:'Head on',d:[1,.20,.0]},back:{n:'Behind',d:[-1,.62,.0],p:[-1,.72,.0]},under:{n:'Under water',d:[.55,-.85,.75],p:[.75,-1,.45]},bump:{n:'Small waves',d:[.50,.25,1],p:[.62,.30,1]},wave:{n:'Wave',d:[1,.24,.95],p:[1,.23,.66]}};
const orb={th:0,ph:1,r:5,ox:0,oy:0},goal={th:0,ph:1,r:5,ox:0,oy:0},HOME=new V3(0,.05,0),ZOUT=40,ZMAX=()=>wide?14:ZOUT;let VW=1,VH=1,wide=false,rcWas=null;
// what must stay in the picture: board tip to tail, fins, head, feet, and the reach of the hands
const KEEP=[[1.68,.07,0],[-1.68,0,0],[.1,0,.33],[.1,0,-.33],[1.1,0,.28],[1.1,0,-.28],[-1.2,0,.24],[-1.2,0,-.24],[-1.45,-.29,0],[.1,.17,.76],[.1,.17,-.76],[.8,.05,.36],[.8,.05,-.36],[.2,-.42,.4],[.2,-.42,-.4],[.42,.5,0]].map(p=>new V3(...p));
const KEEPW=[[1.75,.05,0],[1.6,1.15,0],[-1.75,1.35,0],[.4,1.4,.5],[.4,1.4,-.5],[-3.1,1.05,1],[-3.1,1.05,-1],[0,-.1,.5]].map(p=>new V3(...p)),FEET=new V3(-1.42,.82,0),KEEPR=[[1.0,.1,0],[-1.62,.25,0],[.3,.1,.40],[.3,.1,-.40]].map(p=>new V3(...p));
const box=e=>({l:e.offsetLeft,t:e.offsetTop,r:e.offsetLeft+e.offsetWidth,b:e.offsetTop+e.offsetHeight});
function rooms(){ // free rectangles around the controls that are showing
  const seen=i=>{const e=$(i);return e&&!e.hidden&&(!e.classList.contains('menu')||e.classList.contains('open'))},T=$('wm').offsetTop+22;let Rr=VW;
  const sheet=$('sheet').classList.contains('open');if(sheet&&wide)Rr=VW-$('sheet').offsetWidth-14;
  const low=[];
  for(const i of['rail','left','adj','pMode','pSet','pRider'])if(seen(i)){const q=box($(i));low.push(q)}
  if(sheet&&!wide)low.push({l:0,r:VW,t:VH-$('sheet').offsetHeight,b:VH});
  const mid=Rr/2,out=[],add=(l,t,r,b)=>out.push({l:l+8,t:t+6,w:r-l-16,h:b-t-12});
  const wideOnes=low.filter(b=>b.l<mid*.8&&b.r>mid*1.2),L=low.filter(b=>!wideOnes.includes(b)&&b.r<=mid*1.2),Q=low.filter(b=>!wideOnes.includes(b)&&!L.includes(b)),top=a=>a.length?Math.min(...a.map(b=>b.t)):VH;
  const lx=L.length?Math.max(...L.map(b=>b.r)):0,rx=Q.length?Math.min(...Q.map(b=>b.l)):Rr;
  add(0,T,Rr,Math.min(top(L),top(Q),top(wideOnes)));add(0,T,rx,Math.min(top(L),top(wideOnes)));add(lx,T,Rr,Math.min(top(Q),top(wideOnes)));add(lx,T,rx,top(wideOnes));return out;
}
function fit(th,ph,pts,rcs){
  const s=Math.sin(ph),dir=new V3(s*Math.sin(th),Math.cos(ph),s*Math.cos(th)),f=dir.clone().negate(),rt=f.clone().cross(new V3(0,1,0)).normalize(),up=rt.clone().cross(f),F=VH/2/Math.tan(cam.fov*Math.PI/360);
  const q=pts.map(p=>{const v=p.clone().sub(HOME);return[v.dot(rt),v.dot(up),v.dot(dir)]}),bb=D=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const[x,y,z]of q){const k=F/Math.max(.2,D-z);a=Math.min(a,x*k);b=Math.max(b,x*k);c=Math.min(c,-y*k);d=Math.max(d,-y*k)}return{a,b,c,d}};
  let best=null;for(const rc of rcs){if(rc.w<90||rc.h<70)continue;let lo=2.2,hi=40;for(let i=0;i<24;i++){const D=(lo+hi)/2,b=bb(D);b.b-b.a<=rc.w&&b.d-b.c<=rc.h?hi=D:lo=D}const b=bb(hi);if(!best||hi<best.r)best={r:hi,ox:VW/2+(b.a+b.b)/2-(rc.l+rc.w/2),oy:VH/2+(b.c+b.d)/2-(rc.t+rc.h/2)}}
  return best;
}
function frameNow(){
  const rcs=rooms(),big=rcs.reduce((a,b)=>b.w*b.h>a.w*a.h?b:a),c={x:big.l+big.w/2,y:big.t+big.h/2};
  if(S.manual){if(rcWas){goal.ox-=c.x-rcWas.x;goal.oy-=c.y-rcWas.y}} // keep the person's own angle and zoom, just slide clear of the controls
  else{const o=views[S.view];if(S.view==='over'){goal.th=wide?0:Math.PI*1.5;goal.ph=.001}else{const d=new V3(...(!wide&&o.p||o.d));if(S.pos==='legs'&&S.view==='side')d.x=0;d.normalize();goal.ph=Math.acos(clamp(d.y,-1,1));goal.th=Math.atan2(d.x,d.z)}
    KEEP[0].x=NOSE;KEEP[1].x=NOSE-LEN;KEEP[8].x=NOSE-LEN+.2;KEEPW[0].x=NOSE+.07;const pts=S.pos==='wave'?KEEPW:S.pos==='rest'&&!openMenu?KEEPR:S.pos==='legs'?[...KEEP,FEET]:KEEP,b=fit(goal.th,goal.ph,pts,rcs);if(b){Object.assign(goal,b);goal.r*=(S.pos==='wave'?1.04:1.13)*(openMenu?1.1:wrong()?(S.view==='over'&&!wide?1.16:1.06):1)} // a little zoomed out, and further back whenever there are choices to read
    if(S.view==='over'&&S.pos==='good'){const free=!openMenu&&!$('sheet').classList.contains('open');goal.r=Math.min(ZMAX(),goal.r*(free?(wide?1.6:1.28):1.12));if(free)goal.ox=goal.oy=0} // opens a little closer than it used to, with room around him
    while(goal.th-orb.th>Math.PI)goal.th-=2*Math.PI;while(goal.th-orb.th<-Math.PI)goal.th+=2*Math.PI}
  rcWas=c;slotKey='';dirty=true;
}
document.addEventListener('transitionend',e=>{if(/^(rail|rhy|sheet|err|adj|cz)$/.test(e.target.id)&&/^(bottom|right|left|transform)$/.test(e.propertyName))frameNow()});
const reframe=()=>{frameNow();clearTimeout(reframe.t);reframe.t=setTimeout(frameNow,340)};
function goView(v,quiet){S.view=v;S.manual=false;frameNow();setCam();if(!quiet)hint(views[v].n+' view')}
function aim(){const s=Math.sin(orb.ph);cam.position.set(HOME.x+orb.r*s*Math.sin(orb.th),HOME.y+orb.r*Math.cos(orb.ph),HOME.z+orb.r*s*Math.cos(orb.th));cam.up.set(0,1,0);cam.lookAt(HOME);cam.setViewOffset(VW,VH,orb.ox,orb.oy,VW,VH);cam.updateMatrixWorld()}
function size(snap){VW=innerWidth;VH=innerHeight;wide=matchMedia('(min-width:760px),(min-width:600px) and (orientation:landscape) and (max-height:520px)').matches;R.setSize(VW,VH);cam.aspect=VW/VH;layout();if(snap)Object.assign(orb,goal);dirty=true}
// Slow phones: trade a little sharpness for smooth motion, never the other way round mid-lesson
let pf={n:0,t:0,last:0};function pace(now){const d=now-pf.last;pf.last=now;if(!S.play||d>400||d<=0)return;pf.t+=d;if(++pf.n<50)return;const ms=pf.t/pf.n;pf.n=pf.t=0;if(ms>30&&sharp>1){sharp=Math.max(1,sharp*.8);R.setPixelRatio(sharp);R.setSize(VW,VH);dirty=true}}
{ // drag to turn, pinch or wheel to zoom, double tap to restore
  const el=$('view'),pt=new Map();let gap=0,tap=0,moved=0,shut=false,tapT;
  el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);pt.set(e.pointerId,[e.clientX,e.clientY]);gap=0;moved=0;shut=!!openMenu||WASOPEN;menu(null);if(pt.size>1)moved=99});
  el.addEventListener('pointermove',e=>{const p=pt.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];moved+=Math.abs(dx)+Math.abs(dy);if(moved<5&&pt.size===1)return;p[0]=e.clientX;p[1]=e.clientY;
    if(pt.size===1){goal.th-=dx*.0085;goal.ph=clamp(goal.ph-dy*.0075,.02,3.0)}else{const a=[...pt.values()],g=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);if(gap)goal.r=clamp(goal.r*gap/g,1.6,ZMAX());gap=g}
    orb.th=goal.th;orb.ph=goal.ph;orb.r=goal.r;VEL.th=VEL.ph=VEL.r=0;own()});
  const up=e=>{pt.delete(e.pointerId);gap=0;if(e.type==='pointerup'&&moved<8){const n=e.timeStamp;if(n-tap<300){clearTimeout(tapT);goView(S.view,true);hint('Framing restored');tap=0}else{tap=n;if(!shut)tapT=setTimeout(()=>{playing(!S.play);hint(S.play?'Playing':'Paused')},300)}}};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  el.addEventListener('wheel',e=>{e.preventDefault();goal.r=clamp(goal.r*Math.exp(e.deltaY*.0012),1.6,ZMAX());own()},{passive:false});
  function own(){if(!S.manual){S.manual=true;setCam()}slotKey='';dirty=true}
}

/* ---------- labels: calm by design ----------
   Coaching labels sit at the average place of a body part over the whole stroke, so they follow the board and
   the camera but not each joint. */
const tagsEl=$('tags'),linesEl=$('lines');
const tags=[0,1,2,3,4].map(()=>{const d=document.createElement('div');d.className='tag';d.style.display='none';d.append(document.createElement('span'),document.createElement('i'));tagsEl.append(d);const p=document.createElementNS('http://www.w3.org/2000/svg','path');linesEl.append(p);return{d,s:d.firstChild,b:d.lastChild,p,x:null,y:0,lx:0,ly:0,w:0,a:0}});
const bp=(bone,p)=>{const i=IX[bone];return new V3(...p).sub(JP[i]).applyQuaternion(Q[i]).add(P[i])};
const bumpBeat=()=>COPY.bump[PADDLE.part(S.t)];
const waveBeat=()=>S.t<2.8?0:S.t<G.lift?1:S.t<PADDLE.loop(stk(),2).hold?2:3;
const calmLabels={spot:{},moving:false,hy:0};let slotKey='';
// average place of each body part over one loop
function settle(){
  const A={head:()=>bp('head',[0,1.67,.15]),feet:()=>bp('footR',[-.1,.06,.05]).setZ(0),hip:()=>bp('root',[0,.98,-.1]),handR:()=>hands.R.clone(),shR:()=>P[IX.ua1R].clone(),elbowR:()=>elbows.R.clone()},lift={head:[.6,.36,0],feet:[-.1,.3,0],hip:[0,.3,0],handR:[0,.16,.36],shR:[0,.3,.3],elbowR:[.1,-.1,.36]};
  const sum={},n=28,m=mode(),L=PADDLE.loop(stk(),m);for(const k in A)sum[k]=v();
  for(let i=0;i<n;i++){const t=m===1?L.hold+1.6+i/n*2:i/n*L.T;pose(t);for(const k in A)sum[k].add(A[k]())}
  for(const k in A){const q=sum[k].multiplyScalar(1/n),o=lift[k];calmLabels.spot[k]=q.add(new V3(...o))}
  calmLabels.spot.nose=new V3(NOSE-.13,.32,0);calmLabels.spot.tail=new V3(NOSE-LEN+.08,.34,0);
  slotKey='';
}
const wpx=v();
// everything a word must stay off: the board, the body, and the paths of the hands, as dots on the screen
function dots(wideArea){const o=[],add=(p,r)=>{wpx.copy(p);boat.localToWorld(wpx);const d=wpx.distanceTo(cam.position);wpx.project(cam);o.push([(wpx.x+1)/2*VW,(1-wpx.y)/2*VH,r*VH/(2*d*Math.tan(cam.fov*Math.PI/360))+3])},q=v();
  for(let i=0;i<=24;i++){const d=LEN*i/24,w=halfW(clamp(d,.02,LEN-.02));for(const z of[-1,-.5,0,.5,1])add(q.set(NOSE-d,.02,z*w),.03)}
  for(const[a,b,r]of[['hand','la1',.06],['la1','ua1',.06]])for(const s of'RL')for(let i=0;i<=4;i++)add(q.copy(P[IX[a+s]]).lerp(P[IX[b+s]],i/4),r);for(const s of'RL')add(hands[s],.09);
  add(q.copy(bp('head',[0,1.62,.02])),.14);add(q.copy(P[IX.root]),.17);for(const s of'RL'){add(bp('foot'+s,[0,.05,.05]),.1);const h=P[IX.root],f=P[IX['foot'+s]];for(let i=1;i<6;i++)add(q.copy(h).lerp(f,i/6),.1)}
  if(S.lines||wideArea)for(const m of trail.children){const a=m.geometry.attributes.position,n=a.count/7;for(let i=0;i<n;i+=6)add(q.fromBufferAttribute(a,i*7),.012)}return o}
const uiBoxes=()=>['rail','left','adj','bGear','wm','fault','sheet'].map($).filter(e=>e&&!e.hidden&&getComputedStyle(e).visibility!=='hidden').map(e=>{const r=(e.id==='left'&&e.classList.contains('shut')?$('bMore'):e).getBoundingClientRect();return[r.left-6,r.top-6,r.right+6,r.bottom+6]}).concat([[-9,-9,VW+9,$('wm').offsetTop+26]]);
// the free spot nearest to the part it talks about
function openWater(ax,ay,w,h,D,U){let best=null,bs=1e9;const g=6;for(let y=8;y<=VH-h-10;y+=9)for(let x=8;x<=VW-w-8;x+=9){let c=Math.hypot(x+w/2-ax,(y+h/2-ay)*1.15);if(c>=bs)continue;
    for(const b of U)if(x<b[2]&&x+w>b[0]&&y<b[3]&&y+h>b[1]){c+=4e3;break}if(c>=bs)continue;
    for(const d of D){const px=Math.max(x-d[0],0,d[0]-x-w),py=Math.max(y-d[1],0,d[1]-y-h);if(px*px+py*py<(d[2]+g)**2){c+=500;if(c>=bs)break}}if(c<bs){bs=c;best=[x,y]}}return best||[8,90]}
const spots={k:'',t:0,m:{}};
// first time through: three short words, then quiet for good
const FIRST={on:true,from:0};
function firstWord(){if(!FIRST.on)return'';if(S.pos!=='good'||S.view!=='over'||S.manual||S.stroke!=='two'||S.T>PADDLE.loop(stk(),0).T+.4){FIRST.on=false;return''}const b=PADDLE.beat(stk(),0,S.t);return openMenu||!S.play?'':['Reach','Pull to the back','Pull to the back','','Glide',''][b]}
const dash=(x0,x1,up)=>{const g=new THREE.Group(),mk=(w,col,y,ro)=>{const q=[],hw=w/2;for(let x=x0;x<x1-.05;x+=.26){const b=Math.min(x1,x+.17)+(w>.03?.011:0),a=x-(w>.03?.011:0);const c=up?[[a,-hw,0],[b,-hw,0],[b,hw,0],[a,hw,0]]:[[a,0,hw],[b,0,hw],[b,0,-hw],[a,0,-hw]];for(const i of[0,1,2,0,2,3])q.push(...c[i])}const m=new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(q,3)),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:0,side:THREE.DoubleSide,toneMapped:false,depthWrite:false}));m.renderOrder=ro;m.position[up?'z':'y']=y;m.frustumCulled=false;g.add(m)};mk(.044,0x03323c,0,6);mk(.022,0xffffff,.002,6.5);g.visible=false;scene.add(g);return g};
const course=dash(-3.4,3.9,false),plumb=dash(-2.35,2.5,true),REFS={c:0,l:0};
function refs(){const k=1-Math.exp(-(S.dt||.016)*4),on=S.lines?1:0;REFS.c+=(on*clamp((S.c.look+S.c.side)*1.2)-REFS.c)*k;REFS.l+=(on*(S.pos==='legs'?1:0)-REFS.l)*k;
  const sideOn=ss(.55,.85,Math.abs(Math.cos(orb.th)*Math.sin(orb.ph)));for(const[g,v]of[[course,REFS.c],[plumb,REFS.l*sideOn]]){g.visible=v>.02;g.children[0].material.opacity=.75*v;g.children[1].material.opacity=v}
  course.position.y=-.03+calmLabels.hy;plumb.position.set(NOSE-LEN/2,-DRAFT-.085+calmLabels.hy,0);return Math.abs(on*clamp((S.c.look+S.c.side)*1.2)-REFS.c)+Math.abs(on*(S.pos==='legs'?1:0)-REFS.l)>.01}
const toPx=w=>{w.project(cam);return[(w.x+1)/2*VW,(1-w.y)/2*VH]};
function labels(){
  const k=1-Math.exp(-(S.dt||.016)*5),want=[],C=calmLabels;let mv=false;C.hy+=(boat.position.y-C.hy)*(1-Math.exp(-(S.dt||.016)*2.5));
  if(S.pos==='bump'){const b=bumpBeat();if(b){const q=toPx(new V3(.95,.62+C.hy,0));want.push({s:b,x:q[0],y:q[1],c:true})}}
  else if(fixed()||(S.play?!held():!wrong())){} // words show only in a message moment
  else{
    const T=S.pos==='wave'?COPY.waveTags[waveBeat()]:S.pos==='legs'&&S.scoot?COPY.tags.scoot:COPY.tags[S.pos];
    if(!(S.pos==='good'&&(S.manual||!/front|side/.test(S.view)))&&!(S.pos==='rest'&&PADDLE.beat(stk(),1,S.t)!==5))for(const[p,s]of T){const facing=Math.abs(Math.sin(orb.th)*Math.sin(orb.ph))>.93;if(facing&&/feet|hip|tail/.test(p))continue; // looking straight at the nose, the body hides these
      const w=C.spot[p].clone();if(facing&&p==='head')w.z+=wide?.42:.5;if(S.wv>.5){w.applyEuler(new THREE.Euler(0,0,clamp(boat.rotation.z,-.05,.3)))}w.y+=C.hy;const q=toPx(w);want.push({s,x:q[0],y:q[1],c:true})}
    want.sort((a,b)=>a.y-b.y);
  }
  const fw=firstWord();if(fw){const q=toPx(new V3(.55,.05,1.05));want.push({s:fw,x:q[0],y:q[1],c:true,as:'Pull to the back'})}
  {const live=S.pos==='bump'||!!fw,key=[fw?'first':want.map(o=>o.s).join(),VW,VH,S.stroke,openMenu,...(live?[S.view,S.manual]:[orb.th.toFixed(2),orb.ph.toFixed(2),orb.r.toFixed(1),orb.ox.toFixed(0),orb.oy.toFixed(0),S.t.toFixed(2),S.lift])].join('|'),now=performance.now();
   if(want.length&&key!==spots.k&&(!S.slow||live)&&(now-spots.t>110||S.dt>5)){spots.k=key;spots.t=now;spots.m={};const D=dots(live),U=uiBoxes();for(const o of want){tags[0].s.textContent=o.as||o.s;tags[0].k=null;tags[0].w=0;tags[0].d.style.display='';const w=tags[0].d.offsetWidth,a=openWater(o.x,o.y,w,26,D,U);spots.m[fw?'first':o.s]=a;U.push([a[0]-6,a[1]-5,a[0]+w+6,a[1]+31])}if(tags[0].x===null)tags[0].d.style.display='none'}
   else if(want.length&&key!==spots.k){mv=true;slotKey=''}
   for(let i=want.length-1;i>=0;i--){const a=spots.m[fw?'first':want[i].s];if(!a)want.splice(i,1);else want[i].at=a.slice()}}
  tags.forEach((T,i)=>{const o=want[i];if(!o){if(T.x!==null){T.x=null;T.d.style.display=T.p.style.display='none'}return}
    if(T.k!==o.s){T.s.textContent=T.k=o.s;T.w=0}if(T.x===null){T.d.style.display='';T.w=0}T.b.style.display='none';T.p.style.display='none';
    let[x,y]=o.at;
    if(T.x===null||S.dt>5||T.was!==o.s){T.x=x;T.y=y;T.go=false}else{const far=Math.hypot(x-T.x,y-T.y);if(far>(T.go?.6:7))T.go=true;else T.go=false;if(T.go){T.x+=(x-T.x)*k;T.y+=(y-T.y)*k;mv=true}} // small wobbles are ignored
    T.d.style.transform=`translate(${T.x.toFixed(1)}px,${T.y.toFixed(1)}px)`;
    T.was=o.s});
  C.moving=refs()||mv;
}

/* ---------- colors ---------- */
const css=n=>{const e=document.createElement('i');e.style.color=`var(--${n})`;document.body.append(e);const c=getComputedStyle(e).color;e.remove();return c};let pal={};

/* ---------- message moments ----------
   Pick a mistake and he swims quickly to the moment where it shows, stops while the words are up, then goes on. */
const HOLD={at:-1,until:0,after:0},KEY={two:{legs:-1,short:.95,weak:1.35,wide:1.3,side:.5,look:.5,chin:3.1},one:{legs:-1,short:.45,weak:.95,wide:.95,side:.35,look:.35,chin:1.9}};
const held=()=>performance.now()<HOLD.until;
function say(ms){HOLD.ms=ms||3200;const k=wrong()?KEY[S.stroke][S.pos]:-2;HOLD.until=0;if(k===-2){HOLD.at=-1;HOLD.after=0;return}HOLD.after=performance.now()+(k<0?750:450);HOLD.at=k}
function holdTick(now,dt){ // returns how fast time runs
  if(now<HOLD.until)return 0;if(!HOLD.after)return 1;if(S.slow){HOLD.after=Math.max(HOLD.after,now+250);return 1} // the words wait until the camera has arrived
  if(now<HOLD.after)return HOLD.at<0?1:5;
  if(HOLD.at<0||(S.t<=HOLD.at&&S.t+dt*6>=HOLD.at)){HOLD.after=0;HOLD.until=now+HOLD.ms;slotKey='';dirty=true;return 0}return 6}

/* ---------- coaching cards ---------- */
// The slide-up cards are switched off at the owner's request, not deleted. Set to true to bring them back.
const CARDS=false;
/* ----------
   Each card slides in with its part of the stroke, then leaves while the arms work. At full speed only the
   moments long enough to read get one. Slowed down, every part does. Paused, the card for that moment stays. */
let cueK='';const card={until:0,off:false,on:false};
function pokeCard(){card.until=performance.now()+4200;card.off=false;cueK='';dirty=true}
function moment(){const m=mode(),t=S.t,slow=S.rate<=.5;
  if(m===2){const b=waveBeat(),st=[0,2.8,G.lift,PADDLE.loop(stk(),2).hold][b];return[COPY.wave[b],t-st<3.4*Math.max(1,S.rate)]}
  let b=PADDLE.beat(stk(),m,t),show=slow;
  if(m===1&&b===5)return[COPY.cues.two[5],true];
  if(S.stroke==='two'){const u=PADDLE.phase(stk(),m,t).r;if(!slow){if(b===3&&u>3.0||b===0){b=0;show=true}else show=b===2||b===4}}
  else if(!slow){show=b===4;if(b!==4&&t<.9){b=0;show=true}}
  return[COPY.cues[S.stroke][b]||COPY.cues.two[b],show]}
function cardTick(){if(!CARDS)return false;const now=performance.now();let c,on;
  if(wrong()){c=S.pos==='legs'&&S.scoot?COPY.wrong.scoot:COPY.wrong[S.pos];on=!S.play||now<card.until}else{const q=moment();c=q[0];on=!S.play||q[1]}
  on=on&&!openMenu;if(card.off){if(S.play&&!on)card.off=false;on=false}
  const k=c[0]+(wrong()?G.loss:'');if(on&&k!==cueK){cueK=k;$('cue').textContent=c[0];$('sub').textContent=c[1];$('est').textContent=wrong()?`About ${G.loss}% slower, estimated`:''}
  if(on===card.on)return false;card.on=on;$('card').classList.toggle('on',on);return true}

/* ---------- water sound: all follow the stroke, at any speed ---------- */
const snd={cx:null,last:0,n:0,t:0};
function startSound(){
  if(snd.cx){snd.cx.resume();return}
  // Only real recordings: a splash when a hand goes in, water being pushed while it pulls, a splash when it comes out.
  // The pull starts full with the splash and dies away. It never swells up from nothing, because that is what a breath does.
  const C=new(window.AudioContext||window.webkitAudioContext)(),out=C.createGain(),comp=C.createDynamicsCompressor();snd.cx=C;out.gain.value=1;const LOUD=.14,vol=C.createGain(),soft=C.createBiquadFilter();soft.type='lowpass';soft.frequency.value=2400;soft.Q.value=.5;vol.gain.value=LOUD;out.connect(comp).connect(soft).connect(vol).connect(C.destination);snd.vol=vol;C.resume();snd.main=out;const bed=C.createGain();bed.gain.value=0;bed.connect(C.destination);snd.bed=bed;{const b=atob(BED),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);C.decodeAudioData(u.buffer,d=>snd.sea=d,()=>{})}snd.one={};snd.last={};
  for(const k in SPLASH){snd.one[k]=[];for(const s of SPLASH[k]){const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);C.decodeAudioData(u.buffer,d=>snd.one[k].push(d),()=>{})}}
}
function hit(kind,vol,rate,pan,wait){const L=snd.one[kind];if(!L||!L.length)return;const C=snd.cx,b=C.createBufferSource(),g=C.createGain();let i=Math.random()*L.length|0;if(L.length>1&&i===snd.last[kind])i=(i+1)%L.length;snd.last[kind]=i; // never the same splash twice running
  b.buffer=L[i];b.playbackRate.value=rate*(.92+.16*Math.random());g.gain.value=vol*1.5*(.85+.3*Math.random());b.connect(g);if(C.createStereoPanner){const p=C.createStereoPanner();p.pan.value=pan;g.connect(p);p.connect(snd.main)}else g.connect(snd.main);b.start(C.currentTime+(wait||0));snd.hits=(snd.hits||0)+1}
// one pull: a different recording each time, as long as the hand is really pushing, softer when the paddle is weak
function pull(dur,vol,pan){const L=snd.one.pull;if(!L||!L.length)return;const C=snd.cx,t=C.currentTime,b=C.createBufferSource(),g=C.createGain(),d=Math.max(.35,Math.min(1.9,dur));let i=Math.random()*L.length|0;if(L.length>1&&i===snd.last.pull)i=(i+1)%L.length;snd.last.pull=i;
  b.buffer=L[i];b.playbackRate.value=Math.max(.80,Math.min(1.35,1.45/d))*(.95+.1*Math.random());const a=g.gain;a.setValueAtTime(vol,t);a.linearRampToValueAtTime(vol*.62,t+d*.75);a.linearRampToValueAtTime(0,t+d+.12);
  b.connect(g);if(C.createStereoPanner){const p=C.createStereoPanner();p.pan.value=pan;g.connect(p);p.connect(snd.main)}else g.connect(snd.main);b.start(t+.015);b.stop(t+d+.2);snd.pulls=(snd.pulls||[]).filter(v=>v.end>t);snd.pulls.push({g:a,end:t+d+.2})}
// the sea in the background: long overlapping pieces, each from a different place in the recording, always at the same level so it never swells like a breath
const BEDV=.034;function bedTick(){const C=snd.cx,t=C.currentTime,w=S.play&&!document.hidden?S.w*BEDV:0;if(snd.bw===undefined||Math.abs(snd.bw-w)>.0004){snd.bw=w;snd.bed.gain.setTargetAtTime(w,t,document.hidden?.1:.7)}
  if(!snd.sea||w<=0||document.hidden||t<(snd.bn||0)-.3)return;const F=2.6,L=7.5,b=C.createBufferSource(),g=C.createGain(),n=40,a=new Float32Array(n),z=new Float32Array(n),at=Math.max(t,snd.bn||0),rt=.86+.1*Math.random();for(let i=0;i<n;i++){const q=i/(n-1)*Math.PI/2;a[i]=Math.sin(q);z[i]=Math.cos(q)}
  b.buffer=snd.sea;b.playbackRate.value=rt;g.gain.setValueAtTime(0,at);g.gain.setValueCurveAtTime(a,at,F);g.gain.setValueCurveAtTime(z,at+L-F,F);b.connect(g);if(C.createStereoPanner){const p=C.createStereoPanner();p.pan.value=(Math.random()-.5)*.5;g.connect(p);p.connect(snd.bed)}else g.connect(snd.bed);b.start(at,Math.random()*Math.max(0,snd.sea.duration-L*rt-.1));b.stop(at+L+.05);snd.bn=at+L-F;snd.beds=(snd.beds||0)+1}
function sound(dt){
  if(!snd.cx)return;bedTick();const m=mode();
  if((!S.play||held()||document.hidden)&&snd.pulls&&snd.pulls.length){const t=snd.cx.currentTime;for(const v of snd.pulls){v.g.cancelScheduledValues(t);v.g.setTargetAtTime(0,t,.05)}snd.pulls=[]}
  if(S.play&&!held()&&!document.hidden&&S.w>.5&&S.t>snd.t&&S.t-snd.t<.3){
    const went=ev.filter(e=>e.w>.9&&e.t>snd.t&&e.t<=S.t);
    if(went.length){const e=went[0];let d=9;for(const o of ev)if(o.w<.9&&Math.sign(o.z)===Math.sign(e.z)){const q=((o.t-e.t)%G.T+G.T)%G.T;if(q<d)d=q}pull(d/S.rate,.50*(1-.6*(S.c.weak||0)),went.length>1?0:Math.sign(e.z)*.35)}
    let n=0;for(const e of ev)if(e.t>snd.t&&e.t<=S.t){const p=Math.sign(e.z)*.4,w=n++*(.012+.03*Math.random());if(e.w>.9)hit('in',.46,.95,p,w);else hit('out',PADDLE.phase(stk(),m,S.t).whip?.40:.24,1,p,w)}
    if(m===3){const a=G.X(snd.t),b=G.X(S.t);if(a>1.5&&b<=1.5)hit('in',.34,.70,0)}}
  snd.t=S.t;
}

/* ---------- frame ---------- */
const ease=(a,b,dt,k)=>Math.abs(b-a)<.0015?b:a+(b-a)*(1-Math.exp(-dt*k));
function step(t2){let d=G.D(t2)-G.D(S.t);if(S.wrap)d+=G.d[G.N];S.dist+=d;S.t=t2;S.wrap=0}
function advance(dt){ // sim time
  let t=S.t+dt;if(t>=G.T){t-=G.T;S.wrap=1}step(t);S.T+=dt;}
function draw(){
  S.Tw+=(S.T-(S.Tl===undefined?S.T:S.Tl))*mix(1,.47,S.k);S.Tl=S.T;aim();const lg=S.c.legs,A=Math.PI/180,T=S.T,wob=lg*lg*(1-.35*(1-S.c.back))*(Math.sin(T*4.1)+.35*Math.sin(T*6.7+1)),slip=S.c.look+S.c.side*.45+S.c.wide*.5,bal=S.pos==='rest'?.5*Math.sin(T*1.7)+.3*Math.sin(T*2.9):0;
  S.wob=wob*A*5.2;const sit0=sits();pose(S.t);
  const rest=mode(),r=PADDLE.env(stk(),rest,S.t,'r'),l=PADDLE.env(stk(),rest,S.t,'l'),un=stk()==='two'?0:(S.stroke==='one'?1:.4)*(r.p1+r.p2-l.p1-l.p2);
  const xb=rest===3?G.X(S.t):PADDLE.crest(S.t),xc=rest===2?G.X(S.t):-40,sw=S.w,h=(x,z)=>(hgt(x,z,S.Tw,S.dist)+S.wv*swell(x,z,xc)+S.bp*small(x,z,xb))*sw;let hy=(h(.8,0)+h(0,0)+h(-.8,0))/3,pi=(h(1,0)-h(-1,0))/2*.8;
  if(S.bp>.01){pi=mix(pi,(h(1.15,0)-h(-1.15,0))/2.3*.95,S.bp);let a=0;for(const x of[-1.4,-.9,-.4,.1,.6,1.1])a+=h(x,0)/6;let q=-9;for(let x=NOSE-LEN+.25;x<NOSE-.25;x+=.15)q=Math.max(q,h(x,0)-pi*x);hy=mix(hy,Math.max(a,q+.028),S.bp)}
  if(S.wv>.5){pi=(h(1.35,0)-h(-1.35,0))/2.7;hy=mix(hy,Math.max(hy,(h(1.35,0)+h(-1.35,0))/2,h(1.6,0)-pi*1.6),.6)}
  const ro=(h(0,.28)-h(0,-.28))/.56*.6;
  boat.position.set(0,hy,0);boat.rotation.set(-(ro)+un*1.5*A+wob*3.4*A+bal*.6*A-S.c.look*4.2*A+S.c.side*2.4*A,-un*(.7+3.6*S.c.wide)*A+wob*.9*A+S.c.look*5.5*A-S.c.side*3.5*A,pi+sit0*(1-.8*S.wv)*(1-.5*S.bp)+(S.c.back*3.4-S.c.chin*.9-lg*.25)*A+(S.stroke==='two'?(r.p1-r.rec*.4)*.7*A:0),'YZX');
  boat.updateMatrixWorld(true);WU.uBi.value.copy(boat.matrixWorld).invert();WU.uWv.value=WU.uBig.value=S.wv;WU.uBp.value=S.bp;WU.uBpF.value=S.bp;WU.uXb.value=xb;findNow();WU.uXc.value=xc;WU.uT.value=S.Tw;WU.uCut.value=S.k;WU.uSm.value=CHOP();WU.uS.value=S.dist;WU.uV.value=clamp(G.U(S.t)/.62,0,1.35);WU.uA.value=sw;WU.uNight.value=pal.night;WU.uFar.value=clamp(cam.position.z*1.2,-1,1);WU.uHull.value.set(NOSE-LEN/2,LEN/2-.02,at(LEN*.45,1)*.965);wetLook(sw);sprayNow(sw);WU.uHi.value=ss(.25,.45,Math.abs(cam.position.y)/orb.r);WU.uTop.value=WU.uHi.value*(1-S.k); // looked at from above, the near edge of the water melts away; from the side it stays a clear cut
  sea.visible=sw>.01;surf.material.visible=sw>.01;sand.material.opacity=sw*(1-S.wv);sand.visible=cam.position.y>-DEEP&&S.wv<.98;skirt.visible=S.wv<.5&&S.bp<.02;trail.visible=S.wv<.5&&S.lines;pad.visible=sw<.99&&sand.visible;pad.material.opacity=.17*(1-sw);level.material.opacity=.4*(1-sw);level.visible=sw<.98;
  if(sw>.01){let i=0;WU.uN.value=0;const E=ev.map(e=>{let a=S.t-e.t;if(a<0)a+=G.T;return{e,a}}).sort((a,b)=>a.a-b.a);for(;i<8;i++){const o=E[i],u=WU.uE.value[i];if(o&&o.a<3.2){WU.uN.value=i+1;let d=G.D(S.t)-G.D(o.e.t);if(S.t<o.e.t)d+=G.d[G.N];u.set(o.e.x-d,o.e.z,o.a,o.e.w)}else u.set(0,0,-1,0)}
    ['R','L'].forEach((s,j)=>{const p=boat.localToWorld(hands[s].clone()),e=j?l:r;WU.uH.value[j].set(p.x-.05,p.z,clamp(1-Math.abs(p.y+.02)/.11)*clamp(e.p1+e.p2+(S.c.chin*e.rec)+.12),0)})}
  {const t=S.T-(S.Tf===undefined?S.T:S.Tf);S.Tf=S.T; // the fish live in paddling time, so they stop when you pause. They leave before a big wave.
    REEF.update(t,G.U(S.t),['R','L'].map(s=>boat.localToWorld(hands[s].clone())),-.13-.14*S.bp,{nose:NOSE,tail:NOSE-LEN},sw*(1-ss(.05,.6,S.wv)),.55*(1-.4*S.k),ss(-.02,.25,cam.position.y),pal.night)}
  for(const k in RIDERS)for(const m of RIDERS[k].cloth)m.visible=k===S.who;trailMat.opacity=.95;R.domElement.style.opacity=rest===2&&S.play&&!drag?clamp(Math.min(S.t/.3,(G.T-S.t)/.3)):1; // the loop fade only runs while playing, so a paused wave always shows
  $('view').classList.toggle('wet',S.sea==='ocean');R.render(scene,cam);labels();
}
const VEL={};
function glide(o,k,to,dt,time,eps){const w=2/time,x=w*dt,e=1/(1+x+.48*x*x+.235*x*x*x),v=VEL[k]||0,d=o[k]-to,t=(v+w*d)*dt;let u=(v-w*t)*e,n=to+(d+t)*e;if(Math.abs(n-to)<eps&&Math.abs(u)<eps*12){n=to;u=0}VEL[k]=u;const moved=n!==o[k];o[k]=n;return moved}
let last=0;
function frame(now){
  requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000||0);last=now;let mv=false;
  const c=S.c,g=(o,k,to,sp)=>{const n=ease(o[k],to,dt,sp);if(n!==o[k]){o[k]=n;mv=true}};
  const to=target();for(const k in to)g(c,k,to[k],5);g(S,'wv',S.pos==='wave'?1:0,6);g(S,'bp',S.pos==='bump'?1:0,2.5);if(glide(S,'w',S.water?1:0,dt,.56,.0015))mv=true;if(glide(S,'k',S.kTo,dt,.70,.0015))mv=true;
  const gt=S.slow?1.25:.68;for(const k of['th','ph'])if(glide(orb,k,goal[k],dt,gt,.0015))mv=true;{const q={r:Math.log(orb.r)};if(glide(q,'r',Math.log(goal.r),dt,gt,.0008))mv=true;orb.r=VEL.r||q.r!==Math.log(goal.r)?Math.exp(q.r):goal.r}for(const k of['ox','oy'])if(glide(orb,k,goal[k],dt,S.slow?1.15:.62,.3))mv=true
  if(S.slow&&Math.abs(orb.th-goal.th)+Math.abs(orb.ph-goal.ph)+Math.abs(Math.log(orb.r/goal.r))<.004)S.slow=0;
  if(cardTick())mv=true;pace(now);
  if(S.play&&!drag){const q=holdTick(now,dt);if(q){advance(dt*(q===1?S.rate:q));mv=true}else if(HOLD.until)mv=true}
  tourTick();S.dt=dt;sound(dt);if(mv||dirty||calmLabels.moving){dirty=false;draw()}
}

/* ---------- controls ---------- */
let drag=false,openMenu=null,hintT,lineSwitch=()=>{};
const getSide=()=>wide&&$('sheet').classList.contains('open')?$('sheet').offsetWidth+12:0;
function hint(s){const h=$('hint');h.textContent=s;h.classList.add('on');clearTimeout(hintT);hintT=setTimeout(()=>h.classList.remove('on'),1500)}
const OWNER={pSet:'bSet',pRider:'bWho',pMode:'bMode',pGear:'bGear'};
// one menu at a time; each opens from its own button and closes back into it
function menu(id,back){if(openMenu===id&&id)id=null;const was=openMenu;openMenu=id;for(const k in OWNER){$(k).classList.toggle('open',k===id);$(OWNER[k]).setAttribute('aria-expanded',k===id)}
  if(id){const e=$(id);([...e.querySelectorAll('[aria-checked=true]')].find(b=>!b.closest('[hidden]'))||e.querySelector('button')).focus({preventScroll:true})}root.classList.toggle('open',!!id);
  if(id==='pMode'){faults(wrong());if(innerWidth<600&&!$('left').classList.contains('shut'))tools(false)}poke();if(back&&was)$(OWNER[was]).focus({preventScroll:true});if(was!==id){S.manual=false;layout();slotKey=''}}
for(const k in OWNER)$(OWNER[k]).addEventListener('click',()=>menu(k));
let WASOPEN=false;document.addEventListener('pointerdown',e=>{WASOPEN=!!openMenu;if(openMenu&&!e.target.closest('.menu')&&!e.target.closest('#'+OWNER[openMenu]))menu(null)},true);
const seg=(id,cur,fn)=>{const el=$(id),bs=[...el.querySelectorAll('[role=radio]')],set=v=>bs.forEach((b,i)=>{const on=b.dataset.v===v;b.setAttribute('aria-checked',on);b.tabIndex=on||(!bs.some(x=>x.dataset.v===v)&&!i)?0:-1});set(cur);
  el.addEventListener('click',e=>{const b=e.target.closest('[role=radio]');if(b){set(b.dataset.v);fn(b.dataset.v,e)}});
  el.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(d){e.preventDefault();e.stopPropagation();const i=(bs.indexOf(document.activeElement)+d+bs.length)%bs.length;set(bs[i].dataset.v);bs[i].focus();fn(bs[i].dataset.v,{key:1})}});return set};
// layout: which contextual pieces show, then re-frame the surfer around them
function layout(){
  const sh=$('sheet').classList.contains('open');root.style.setProperty('--lift',sh&&!wide?$('sheet').offsetHeight+'px':'0px');root.style.setProperty('--side',getSide()+'px');
  root.classList.toggle('bad',wrong()||S.pos==='legs');root.classList.toggle('beside',sh&&wide);$('fault').hidden=!wrong();$('adj').hidden=S.pos!=='legs'||!!openMenu;reframe()}
function go(p){const was=S.pos;S.pos=p;cueK='';if(!wrong())tourEnd();if(wrong())S.err=p;setMode(wrong()?'mist':p);setErr(wrong()?p:p==='good'?p:'');
  if(/wave|bump/.test(p)){if(S.sea!=='ocean'){S.seaWas=S.sea;setSea('ocean')}}else if(S.seaWas){setSea(S.seaWas);S.seaWas=''}if(/wave|bump/.test(p))S.t=0;
  plan();if(/wave|bump/.test(p)){S.manual=false;S.view=p;setCam()}else if(/wave|bump/.test(was)&&/wave|bump/.test(S.view)&&!S.manual){S.view=S.sea==='ocean'?'over':'front';S.near=S.sea!=='ocean';setCam()}
  if(wrong()){if(!S.back){S.back=/wave|bump/.test(was)?'over':S.view;S.rateWas=S.rate;S.linesWas=S.lines}S.rate=1;S.lines=true;speed();lineSwitch();tourStart()}
  else if(S.back){if(!/wave|bump/.test(p)&&(S.view!==S.back||S.manual)){S.view=S.back;S.manual=false;S.slow=1;setCam()}S.back='';if(S.rate===1)S.rate=S.rateWas;if(S.lines)S.lines=S.linesWas;speed();lineSwitch()}
  modeIcon();layout();sheet();adjust();pokeCard();say()}
// one sign for Technique. It lights up in the board's gold while something other than good form is on
function modeIcon(){const k=wrong()?'good':S.pos,b=$('pTop').querySelector(`[data-v=${k}]`),n='Technique: '+(wrong()&&!fixed()?NAMES[S.pos]:b.textContent.trim());$('bMode').setAttribute('aria-label',n);$('bMode').title=n;$('bMode').classList.toggle('lit',S.pos!=='good');$('fault').classList.toggle('ok',fixed())}
$('fault').addEventListener('click',()=>{if(fixed())return;if(!S.play)playing(true);say()});
const TOUR={on:false,i:0,from:null,cam:true,was:'',seas:['dry','cut','ocean'],
  cams:{legs:['side','head','front'],weak:['side','front','over'],chin:['side','head','front'],short:['over','side','front'],wide:['over','head','front'],side:['over','head','back'],look:['over','head','back']}};
function tourStart(){if(!TOUR.was)TOUR.was=S.sea;TOUR.on=true;TOUR.cam=true;tourGo(0)}
function tourGo(i){TOUR.i=i;TOUR.from=null;TOUR.mute=true;setSea(TOUR.seas[i]);TOUR.mute=false;if(TOUR.cam&&!(i&&S.manual)){S.view=TOUR.cams[S.pos][i];S.manual=false;S.slow=1;setCam();frameNow()}hint(SEAS[S.sea][0])}
function tourTick(){if(!TOUR.on||!S.play||S.slow||openMenu||HOLD.after||held())return;if(TOUR.from===null)TOUR.from=S.T;if(S.T-TOUR.from<G.T)return;if(TOUR.i<2)tourGo(TOUR.i+1);if(TOUR.i===2)TOUR.on=false}
function tourEnd(){TOUR.on=false;if(TOUR.was){TOUR.mute=true;setSea(TOUR.was);TOUR.mute=false;TOUR.was=''}}
const NAMES={legs:'Legs up',short:'Short reach',weak:'Weak paddle',wide:'Wide hands',side:'Head turned',look:'Looking back',chin:'Chin down'};
// one button shows how he is paddling now, and changes it
const ARMS={one:'<circle cx="12" cy="8.700" r="3"/><path d="M8.500 21v-4.500a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2V21M8.500 15.500L4 11.500V3M15.500 15.500l4.500 1.500V22"/>',two:'<circle cx="12" cy="8.700" r="3"/><path d="M8.500 21v-4.500a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2V21M8.500 15.500L4 11.500V3M15.500 15.500l4.500-4V3"/>'},armIcon=()=>{const o=S.stroke==='two',n=o?'2-hand paddle. Tap for one arm':'One-arm paddle. Tap for 2 hands';$('bArm').querySelector('svg').innerHTML=ARMS[S.stroke];$('bArm').setAttribute('aria-label',n);$('bArm').title=n};armIcon();
$('bArm').addEventListener('click',()=>{S.stroke=S.stroke==='two'?'one':'two';const o=S.stroke==='two';armIcon();setRhy(o?S.rhy:'');plan();sheet();say();hint(o?'2-hand paddle':'One-arm paddle')});
// the same menu turns over to show the mistakes, so nothing jumps to another part of the screen
const faults=on=>{$('pTop').hidden=on;$('pErr').hidden=!on;$('pMode').classList.toggle('f',on);layoutSoon()};
const setMode=seg('pTop','good',(v,e)=>{if(v==='mist'){faults(true);if(!e.key)$('pErr').querySelector('button').focus({preventScroll:true});return}go(v);if(!e.key)menu(null,true)});
$('pBack').addEventListener('click',()=>{faults(false);const b=$('pTop').querySelector('[aria-checked=true]');b&&b.focus({preventScroll:true})});
const setErr=seg('pErr','good',(v,e)=>{if(v==='good'){go('good');menu(null,true);return}go(v);if(!e.key)menu(null,true)});
const layoutSoon=()=>{slotKey='';reframe()};
// camera and speed: tap to step through, and round again
const setCam=()=>{const n=S.manual?'Your angle':views[S.view].n;$('bView').setAttribute('aria-label','Camera, '+n);$('bView').title='Camera, '+n};
$('bView').addEventListener('click',()=>{const L=['over','front','side','head','under'];if(S.pos==='wave'||S.pos==='bump')L.unshift(S.pos);TOUR.cam=false;goView(S.manual?S.view:L[(L.indexOf(S.view)+1)%L.length])});
const RATES=[[.5,'Slower'],[1,'Normal'],[1.5,'Faster'],[2,'Fastest']];
const speed=()=>{const i=RATES.findIndex(r=>r[0]===S.rate),n='Speed: '+RATES[i][1]+', '+(i+1)+' of 4';$('rateB').classList.toggle('still',!S.play);$('rateB').querySelectorAll('.ff path').forEach((p,k)=>p.classList.toggle('on',k<=i));$('bSlow').setAttribute('aria-label',S.play?n:'Play');$('bSlow').title=S.play?n:'Play'};
$('bSlow').addEventListener('click',()=>{if(!S.play){playing(true);return}S.rate=RATES[(RATES.findIndex(r=>r[0]===S.rate)+1)%4][0];speed();hint(RATES.find(r=>r[0]===S.rate)[1])});
const setBoard=v=>{shapeBoard(v);store.set('board',v);plan();layout();hint(BOARDS[v].name)};
for(const k of['NSP',"9'6\"","10'0\"","11'0\"","12'0\""]){const x=document.createElement('button');x.setAttribute('role','radio');x.dataset.v=k;x.innerHTML=`<span><b>${BOARDS[k].name}</b></span>`;$('pBoard').append(x)}
seg('pBoard',S.board,(v,e)=>{setBoard(v);if(!e.key)menu(null,true)});
S.pick=['long','fol'].includes(store.get('style'))?store.get('style'):'';S.rhy=S.pick||FAVE[S.who];
const HINT={long:'Long',fol:'Follow'},setRhy=seg('pRhy',S.rhy,(v,e)=>{S.rhy=S.pick=v;store.set('style',v);if(S.stroke==='one')$('bArm').click();else{plan();sheet()}hint(HINT[v]);if(!e.key)menu(null,true)});
seg('pWho',S.who,(v,e)=>{wear(v);store.set('who',v);S.rhy=S.pick||FAVE[v];setRhy(S.stroke==='one'?'':S.rhy);plan();sheet();hint({mia:'Diajour (DJ)',jay:'Jay',red:'Tadeo'}[v]);if(!e.key)menu(null,true)});
function adjust(){if(wrong())$('fault').textContent=fixed()?'Good form':NAMES[S.pos];$('fault').setAttribute('aria-label',$('fault').textContent+(fixed()?'':'. Show the message again'));modeIcon();const v=S.lift,d=Math.round(v*90);$('liftV').textContent=d<2?'½ inch':d+'°';$('liftR').setAttribute('aria-valuetext',d<2?'half an inch':d+' degrees');$('posV').textContent=S.scoot?'right spot':'too far back';$('scoot').textContent=S.scoot?'Slide back':'Scoot up'}
$('scoot').addEventListener('click',()=>{TOUR.from=null;S.scoot=!S.scoot;plan();sheet();adjust();say(2400)});
$('liftR').addEventListener('input',e=>{TOUR.from=null;S.lift=e.target.value/100;const f=S.fx;S.fx=fixed();adjust();plan(true);if(S.fx!==f)sheet()});
const SEAS={ocean:['Ocean','<path d="M2 9c2.500-3 4.500-3 7 0s4.500 3 7 0 4-2.500 6-1M2 16c2.500-3 4.500-3 7 0s4.500 3 7 0 4-2.500 6-1"/>'],cut:['Cutaway','<path d="M3 5v11.500a2.500 2.500 0 0 0 2.500 2.500h13a2.500 2.500 0 0 0 2.500-2.500V5M3 10.500c1.500-1.500 3-1.500 4.500 0s3 1.500 4.500 0 3-1.500 4.500 0 3 1.500 4.500 0"/>'],dry:['No water','<path d="M2 9c2.500-3 4.500-3 7 0s4.500 3 7 0 4-2.500 6-1M2 16c2.500-3 4.500-3 7 0s4.500 3 7 0 4-2.500 6-1M4.500 21L19.500 3"/>']},waves=()=>/wave|bump/.test(S.pos);
function setSea(v){const was=S.sea;S.sea=v;S.water=v!=='dry';if(v!=='dry')S.kTo=v==='cut'?1:0;const b=$('bWater');b.querySelector('svg').innerHTML=SEAS[v][1];b.querySelector('.nm').textContent=SEAS[v][0];b.setAttribute('aria-label','Water: '+SEAS[v][0]);b.title='Water: '+SEAS[v][0];dirty=true;
  // from far overhead a patch of water is too small to see, so the camera glides in, and back out with the ocean
  if(!waves()&&!TOUR.mute){if(v!=='ocean'&&was==='ocean'&&S.view==='over'&&!S.manual){S.near=true;goView('front',true)}else if(v==='ocean'&&S.near){S.near=false;if(S.view==='front'&&!S.manual)goView('over',true);else reframe()}else reframe()}}
setSea('ocean');$('bWater').addEventListener('click',()=>{if(waves()){hint('Waves need the ocean');return}const L=['ocean','cut','dry'];TOUR.on=false;TOUR.was='';if(wrong())TOUR.mute=true;setSea(L[(L.indexOf(S.sea)+1)%3]);TOUR.mute=false;hint(SEAS[S.sea][0])});
function playing(on){S.play=on;speed();dirty=true}
// left side: tools tuck into one button and go away by themselves after a few quiet seconds
let tuckT;const tools=on=>{$('left').classList.toggle('shut',!on);$('bMore').setAttribute('aria-expanded',on);$('bMore').setAttribute('aria-label',on?'Hide tools':'Show tools');$('bMore').title=on?'Hide tools':'Show tools';if(!on&&/pSet|pRider/.test(openMenu))menu(null);poke()};
function poke(){clearTimeout(tuckT);if(!$('left').classList.contains('shut'))tuckT=setTimeout(()=>{if(/pSet|pRider/.test(openMenu)||$('sheet').classList.contains('open')||$('left').matches(':focus-within:has(:focus-visible)'))poke();else tools(false)},6000)}
$('bMore').addEventListener('click',()=>tools($('left').classList.contains('shut')));$('left').addEventListener('pointerdown',poke);
// settings
{const line=$('gLine'),day=$('gDay'),ps=lineSwitch=()=>{line.setAttribute('aria-checked',S.lines);day.setAttribute('aria-checked',dark())};if(store.get('lines')==='0')S.lines=false;
 line.addEventListener('click',()=>{S.lines=!S.lines;if(!wrong())store.set('lines',S.lines?1:0);ps();dirty=true});day.addEventListener('click',()=>{root.dataset.theme=dark()?'light':'dark';store.set('theme',root.dataset.theme);theme();ps()});ps()}
// Water sound is part of the scene. Browsers only allow sound after the first touch, so it starts there.
{const first=()=>{startSound()};for(const n of['pointerdown','keydown'])addEventListener(n,first,{once:true,capture:true});addEventListener('pointerdown',()=>snd.cx&&snd.cx.state!=='running'&&!document.hidden&&snd.cx.resume(),true);
 document.addEventListener('visibilitychange',()=>{if(snd.cx)document.hidden?snd.cx.suspend():snd.cx.resume()})}
// arrow keys step through the stroke while paused
addEventListener('keydown',e=>{const d={ArrowRight:.1,ArrowLeft:-.1}[e.key];if(!d||S.play||/INPUT/.test(document.activeElement.tagName)||document.activeElement.getAttribute('role')==='radio')return;e.preventDefault();const t=clamp(S.t+d,0,G.T*.9995);S.T+=t-S.t;step(t);dirty=true});
addEventListener('keydown',e=>{if(e.key===' '&&!/BUTTON|INPUT/.test(document.activeElement.tagName)){e.preventDefault();playing(!S.play)}if(e.key==='Escape'){if(openMenu)menu(null,true);else if($('sheet').classList.contains('open'))show(false)}});

/* ---------- coach notes: sits beside the simulator, never on top of it ---------- */
let tab='coach';const setTab=seg('sTab','coach',v=>{tab=v;sheet();$('scroll').scrollTop=0});
function sheet(){
  const el=$('scroll'),n=o=>`<h2>${o.h}</h2><p>${o.a}</p><p style="margin-top:6px">${o.b.replace(/^[^.]+\./,'<strong>$&</strong>')}</p>`;
  if(tab==='coach')el.innerHTML=n(COPY.pos[fixed()?'good':S.pos])+n(COPY.stroke[stk()])+(wrong()&&!fixed()?`<p style="margin-top:12px;color:var(--mute)">About ${G.loss}% slower than good form. A simulation estimate. Teal path is good form, red is this one.</p>`:'');
  else el.innerHTML=COPY.about;
}
function show(on){menu(null);$('sheet').classList.toggle('open',on);$('sheet').style.transform='';$('bNotes').setAttribute('aria-expanded',on);if(on){setTab(tab);sheet()}layout();(on?$('bShut'):$('left').classList.contains('shut')?$('bMore'):$('bNotes')).focus({preventScroll:true});poke()}
$('bNotes').addEventListener('click',()=>show(!$('sheet').classList.contains('open')));$('bShut').addEventListener('click',()=>show(false));
{let y0=null;const g=$('grab'),s=$('sheet');g.addEventListener('pointerdown',e=>{if(!wide)y0=e.clientY});addEventListener('pointermove',e=>{if(y0!==null){const d=Math.max(0,e.clientY-y0);if(d>6){s.style.transition='none';s.style.transform=`translateY(${d}px)`}}});addEventListener('pointerup',e=>{if(y0===null)return;const d=e.clientY-y0;y0=null;s.style.transition='';s.style.transform='';if(d>90)show(false)})}

function theme(){skyLight();pal={ink:css('ink'),mute:css('mute'),hot:css('hot'),dock:css('dock'),night:dark()?1:0};hemi.intensity=dark()?.5:.72;sun.intensity=dark()?1.4:1.7;R.toneMappingExposure=dark()?.86:.9;dirty=true}
new MutationObserver(theme).observe(root,{attributes:true,attributeFilter:['data-theme']});matchMedia('(prefers-color-scheme:dark)').addEventListener('change',theme);
theme();plan();size(true);if(window.top!==window)root.classList.add('framed'); // leave room for the host page's own corner button
adjust();playing(S.play);pokeCard();addEventListener('resize',()=>size());document.fonts&&document.fonts.ready.then(()=>size());
$('wait').remove();
window.__spt={toeEnd,legPts,LEGS_AT,balance,sits,TOES,lie,BACK,TOUR,tourGo,KEY,REFS,course,plumb,fixed,spots,dots,uiBoxes,FIRST,ZMAX,feelOf,JP,halfW,deckY,rock,dims:()=>({LEN,NOSE,DRAFT}),S,go,G:()=>G,boat,hgt,swell,sound,snd,orb,goal,goView,draw,plan,advance,pose,P,IX,Q,hands,elbows,lowest,touch,frameNow,tags,cam,LU,R,WU,scene,shapeBoard,wear,SP,HOLD,held,tools,CARDS,FIND,setT(t){S.T+=t-S.t;step(t);S.c=target();S.wv=S.pos==='wave'?1:0;S.bp=S.pos==='bump'?1:0;S.w=S.water?1:0;S.k=S.kTo;frameNow();Object.assign(orb,goal);S.dt=9;draw();draw();cardTick()}};
if(!window.__still)requestAnimationFrame(frame);
}
