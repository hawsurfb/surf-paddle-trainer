{
const {clamp,mix,ss}=PADDLE,$=i=>document.getElementById(i),V3=THREE.Vector3,Q4=THREE.Quaternion;
const root=document.documentElement,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const S={stroke:'two',pos:'good',err:'legs',lift:1,scoot:false,water:false,mus:false,iso:0,view:'front',manual:false,rate:1,play:!calm,t:0,T:0,dist:0,c:{legs:0,back:0,chin:0,short:0,weak:0,wide:0,side:0,look:0,rest:0},w:0,m:0,wv:0,snd:{breath:false,count:false,water:false}};
const store={get(k){try{return localStorage.getItem('spt-'+k)}catch(e){return null}},set(k,v){try{localStorage.setItem('spt-'+k,v)}catch(e){}}};
if(store.get('theme'))root.dataset.theme=store.get('theme');
const mode=()=>S.pos==='rest'?1:S.pos==='wave'?2:0, wrong=()=>!['good','rest','wave'].includes(S.pos);
const target=()=>{const c={legs:0,back:0,chin:0,short:0,weak:0,wide:0,side:0,look:0,rest:0},p=S.pos;if(p==='legs'){c.legs=S.lift;c.back=S.scoot?0:1}else if(p in c&&p!=='rest')c[p]=1;return c};
const dark=()=>root.dataset.theme?root.dataset.theme==='dark':matchMedia('(prefers-color-scheme:dark)').matches;

/* ---------- scene ---------- */
let R;try{R=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'})}
catch(e){$('wait').textContent='This browser cannot show 3D graphics right now. Try another browser, or turn on hardware acceleration and reload.';for(const i of['top','rail','rhy','cz'])$(i).hidden=true;throw e}
let sharp=Math.min(devicePixelRatio||1,2);R.setPixelRatio(sharp);R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=.9;
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;$('view').appendChild(R.domElement);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,.1,80);
const hemi=new THREE.HemisphereLight(0xeafcff,0x9fb9ae,.72),sun=new THREE.DirectionalLight(0xfff1dc,1.7),rim=new THREE.DirectionalLight(0xbfefff,.28);
sun.position.set(1.6,4.2,2.2);rim.position.set(-3,1.4,-2.5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-2.1,right:2.1,top:1.7,bottom:-1.7,near:1,far:9});sun.shadow.bias=-.0006;sun.shadow.normalBias=.012;scene.add(hemi,sun,rim);

/* ---------- board: 11'0" x 25 3/4" x 4 1/16" lesson longboard ---------- */
const LEN=3.353,NOSE=LEN/2,DRAFT=.066;
const lerpT=(ts,vs,x)=>{let i=0;while(i<ts.length-2&&x>ts[i+1])i++;const u=clamp((x-ts[i])/(ts[i+1]-ts[i]));const p=j=>vs[clamp(j,0,vs.length-1)],m0=i?(p(i+1)-p(i-1))/(ts[i+1]-ts[i-1]):(p(i+1)-p(i))/(ts[i+1]-ts[i]),m1=i<ts.length-2?(p(i+2)-p(i))/(ts[i+2]-ts[i]):(p(i+1)-p(i))/(ts[i+1]-ts[i]),h=ts[i+1]-ts[i];return (2*u**3-3*u*u+1)*p(i)+(u**3-2*u*u+u)*h*m0+(3*u*u-2*u**3)*p(i+1)+(u**3-u*u)*h*m1};
const halfW=d=>d<.15?.163*Math.sqrt(clamp(d/.15))**1.04:d>3.2?.158*Math.sqrt(clamp((LEN-d)/.153))**.8:lerpT([.15,.305,.7,1.1,1.55,2.1,2.6,3.0,3.2],[.163,.232,.292,.318,.327,.314,.272,.207,.158],d);
const rock=d=>.135*Math.pow(clamp(1-d/1.35),2.3)+.062*Math.pow(clamp((d-2.35)/1),2);
const thk=d=>lerpT([0,.3,.9,1.6,2.4,3,3.353],[.018,.052,.09,.102,.088,.055,.026],d);
const deckY=(x,z)=>{const d=clamp(NOSE-x,0,LEN),w=Math.max(.02,halfW(d)),q=clamp(1-Math.abs(z/w)**2.6);return -DRAFT+rock(d)+thk(d)*(.42+.58*Math.sqrt(q))};
const boat=new THREE.Group();scene.add(boat);let dirty=true;
const LOGOW=7*.0254,LOGOX=NOSE-.5976,LU={uLogo:{value:null},uL:{value:new THREE.Vector4()},uLa:{value:.88}}; // centered in the teal nose band
const boardMat=new THREE.MeshPhysicalMaterial({roughness:.32,clearcoat:.35,clearcoatRoughness:.18,transparent:true});
{
  const NX=110,NA=40,p=[],uv=[],ix=[];
  for(let i=0;i<=NX;i++){const e=i/NX,d=LEN*(.5-.5*Math.cos(Math.PI*e)),w=halfW(d),h=thk(d),b=-DRAFT+rock(d);
    for(let j=0;j<=NA;j++){const a=j/NA*Math.PI*2,c=Math.cos(a),s=Math.sin(a),z=w*Math.sign(c)*Math.abs(c)**.62,y=b+h*(.42+(s>0?.58*s**.8:-.42*Math.abs(s)**.62));p.push(NOSE-d,y,z);uv.push(d/LEN,.5+z/.7)}}
  for(let i=0;i<NX;i++)for(let j=0;j<NA;j++){const a=i*(NA+1)+j,b=a+NA+1;ix.push(a,a+1,b,b,a+1,b+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  const cv=document.createElement('canvas');cv.width=2048;cv.height=512;const x=cv.getContext('2d');
  x.fillStyle='#f3e6c6';x.fillRect(0,0,2048,512);
  const band=(a,b,c)=>{x.fillStyle=c;x.fillRect(a,0,b-a,512)};
  band(330,400,'#066574');band(412,428,'#e08d10');band(1880,1935,'#066574');band(1947,1960,'#e08d10');
  x.fillStyle='#b9824a';x.fillRect(0,252,2048,8);
  const tx=new THREE.CanvasTexture(cv);tx.encoding=THREE.sRGBEncoding;tx.anisotropy=8;boardMat.map=tx;
  // Owner's logo, 7 inches wide, flower on the stringer. It is mixed into the board color itself, under the
  // clear coat, so it takes the same light and shade as the deck and can never float or flicker above it.
  const lg=new THREE.TextureLoader().load(LOGO.src,()=>{dirty=true});lg.anisotropy=8;lg.wrapS=lg.wrapT=THREE.ClampToEdgeWrapping;
  LU.uLogo.value=lg;LU.uL.value.set(LOGOX,LOGOW,LOGOW*LOGO.aspect,LOGO.flower);
  boardMat.onBeforeCompile=s=>{Object.assign(s.uniforms,LU);
    s.vertexShader='varying vec3 bP,bN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbP=position;bN=normal;');
    s.fragmentShader='varying vec3 bP,bN;uniform sampler2D uLogo;uniform vec4 uL;uniform float uLa;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      {float side=bN.y>=0.?1.:-1.;vec2 lq=vec2(side*bP.z/uL.y+uL.w,(bP.x-uL.x)/uL.z+.5);   // reads correctly from above and from below
      vec4 lt=texture2D(uLogo,lq);if(lq.x>0.&&lq.x<1.&&lq.y>0.&&lq.y<1.)diffuseColor.rgb=mix(diffuseColor.rgb,pow(lt.rgb,vec3(2.2)),lt.a*uLa);}`)};
  const m=new THREE.Mesh(g,boardMat);m.castShadow=m.receiveShadow=true;boat.add(m);
  const fin=(x0,z0,H,C,cant)=>{const s=new THREE.Shape();s.moveTo(0,0);s.bezierCurveTo(-C*.35,-H*.5,-C*.9,-H*.95,-C*1.35,-H);s.bezierCurveTo(-C*1.2,-H*.6,-C*.95,-H*.3,-C,0);
    const f=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:.006,bevelEnabled:true,bevelSize:.003,bevelThickness:.003,bevelSegments:1,curveSegments:12}),new THREE.MeshStandardMaterial({color:0x0f8794,roughness:.4}));f.position.set(x0,-DRAFT+rock(NOSE-x0)+.012,z0-.003);f.rotation.x=cant;f.castShadow=true;boat.add(f)};
  fin(-1.18,0,.235,.155,0);fin(-1.02,.17,.095,.085,-.1);fin(-1.02,-.17,.095,.085,.1);
}

/* ---------- surfer ---------- */
const bin=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
const rig=BODY.rig,NB=rig.names.length,JP=rig.jp.map(p=>new V3(...p)),IX={};rig.names.forEach((n,i)=>IX[n]=i);
const bones=JP.map(()=>{const b=new THREE.Bone();b.matrixAutoUpdate=false;return b}),rider=new THREE.Group();bones.forEach(b=>rider.add(b));boat.add(rider);
const skel=new THREE.Skeleton(bones,JP.map(p=>new THREE.Matrix4().makeTranslation(-p.x,-p.y,-p.z)));
function skin(d,mat){
  const g=new THREE.BufferGeometry(),p=bin(d.p,Int16Array),n=bin(d.nr,Int8Array),P=new Float32Array(p.length),N=new Float32Array(p.length);
  for(let i=0;i<p.length;i++){P[i]=p[i]/32000+rig.off[i%3];N[i]=n[i]/127}
  g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));
  g.setAttribute('skinIndex',new THREE.BufferAttribute(bin(d.i,Uint8Array),4));g.setAttribute('skinWeight',new THREE.BufferAttribute(bin(d.w,Uint8Array),4,true));
  if(d.uv)g.setAttribute('uv',new THREE.BufferAttribute(bin(d.uv,Uint16Array),2,true));
  if(d.c){const c=bin(d.c,Uint8Array),C=new Float32Array(c.length);for(let i=0;i<c.length;i++)C[i]=c.length===4*d.n&&i%4===3?c[i]/255:(c[i]/255)**2.2;g.setAttribute('color',new THREE.BufferAttribute(C,c.length/d.n))}
  g.setIndex(new THREE.BufferAttribute(bin(d.f,Uint16Array),1));
  const m=new THREE.SkinnedMesh(g,mat);m.bind(skel,new THREE.Matrix4());m.frustumCulled=false;m.castShadow=m.receiveShadow=true;rider.add(m);return m;
}
let texLeft=3;const tex=(src,near,srgb)=>{const t=new THREE.TextureLoader().load(src,()=>{texLeft--;dirty=true});if(near){t.minFilter=t.magFilter=THREE.NearestFilter;t.generateMipmaps=false}else t.anisotropy=4;if(srgb)t.encoding=THREE.sRGBEncoding;return t};
const act=new Float32Array(34),U={uAct:{value:act},uM:{value:0},uIso:{value:0},uId:{value:tex(BODY.id,1)},uFib:{value:tex(BODY.fib)}};
const bodyMat=new THREE.MeshStandardMaterial({map:tex(BODY.skin,0,1),roughness:.52,skinning:true});
bodyMat.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.fragmentShader='uniform float uAct[34];uniform float uM,uIso;uniform sampler2D uId,uFib;vec3 mGlow;\n'+s.fragmentShader
  .replace('#include <map_fragment>',`#include <map_fragment>
    mGlow=vec3(0.);
    if(uM>.001){int k=int(floor(texture2D(uId,vUv).r*255./4.+.5));float f=texture2D(uFib,vUv).r,a=k>1?uAct[k]:0.;
      float on=smoothstep(.06,.30,f);float dim=(uIso>.5&&abs(floor(float(k)/2.)-uIso)>.1)?1.:0.;a*=1.-dim;
      vec3 ghost=vec3(.42,.50,.52),rest=vec3(.20,.060,.055),hot=vec3(.95,.055,.008);
      vec3 m=mix(rest,hot,smoothstep(.12,.92,a))*(.40+.80*f);
      m=mix(m,vec3(.17,.20,.21)*(.45+.8*f),dim*.92);vec3 c=mix(ghost,m,on);diffuseColor.rgb=mix(diffuseColor.rgb,c,uM);mGlow=hot*on*f*a*a*.40*uM;}`)
  .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=mGlow;')};
const bodyMesh=skin(BODY.body,bodyMat),vc=(r,o)=>new THREE.MeshStandardMaterial(Object.assign({vertexColors:true,roughness:r,skinning:true},o)),
  crisp=m=>{m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <dithering_fragment>','gl_FragColor.a=1.;')};return m}; // cut the cloth and hair edges per pixel
const shorts=skin(BODY.shorts,crisp(vc(.85,{side:THREE.DoubleSide,alphaTest:.5}))),hair=skin(BODY.hair,crisp(vc(.8,{alphaTest:.5}))),eyes=skin(BODY.eyes,vc(.15));eyes.castShadow=false;

/* ---------- posing ---------- */
const X=new V3(1,0,0),Z=new V3(0,0,1),v=()=>new V3(),q=()=>new Q4();
const Q0=new Q4().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V3(0,0,-1),new V3(1,0,0),new V3(0,-1,0)));
const P=JP.map(v),Q=JP.map(q),one=new V3(1,1,1),aq=(ax,a)=>new Q4().setFromAxisAngle(ax,a);
const basis=(f,n)=>{const a=f.clone().normalize(),b=n.clone().addScaledVector(a,-n.dot(a)).normalize();return new Q4().setFromRotationMatrix(new THREE.Matrix4().makeBasis(a,b,a.clone().cross(b)))};
const place=i=>{const p=rig.par[i];P[i].copy(JP[i]).sub(JP[p]).applyQuaternion(Q[p]).add(P[p])};
const AR={};for(const s of'RL'){const sg=s==='R'?1:-1,u=JP[IX['la1'+s]].clone().sub(JP[IX['ua1'+s]]),f=JP[IX['hand'+s]].clone().sub(JP[IX['la1'+s]]);
  const hf=new V3(-sg*-1*rig.hf[0]*1,rig.hf[1],rig.hf[2]),hn=new V3(rig.hp[0],rig.hp[1],rig.hp[2]);if(s==='L'){hf.x=-rig.hf[0];hn.x=-rig.hp[0]}else hf.x=rig.hf[0];
  AR[s]={sg,lu:u.length(),lf:f.length(),u:u.clone().normalize(),bu:basis(u,u.clone().cross(f)).invert(),bf:basis(f,u.clone().cross(f)).invert(),bh:basis(hf,hn).invert(),cl:JP[IX['ua1'+s]].clone().sub(JP[IX['clav'+s]]).normalize()}}
const twist=(rel,ax)=>{const d=rel.x*ax.x+rel.y*ax.y+rel.z*ax.z,t=new Q4(ax.x*d,ax.y*d,ax.z*d,rel.w);return t.lengthSq()<1e-9?new Q4():t.normalize()};
const HIPX=-.33,hands={R:v(),L:v()},elbows={R:v(),L:v()};let shoulderX=0;
const touch=BODY.touch,tw=v(),ta=v();
function lowest(set){let lo=9;for(let i=0;i<set.p.length/3;i++){tw.set(0,0,0);for(let k=0;k<4;k++){const w=set.w[i*4+k]/255;if(!w)continue;const b=set.i[i*4+k];ta.set(set.p[i*3],set.p[i*3+1],set.p[i*3+2]).sub(JP[b]).applyQuaternion(Q[b]).add(P[b]);tw.addScaledVector(ta,w)}
  lo=Math.min(lo,tw.y-deckY(tw.x,Math.min(.2,Math.abs(tw.z))))}return lo}
function pose(t){
  const c=S.c,rest=mode(),e={R:PADDLE.env(S.stroke,rest,t,'r'),L:PADDLE.env(S.stroke,rest,t,'l')};
  const lg=c.legs,ch=c.chin,rs=e.R.rest*(rest?1:0),sway=S.wob||0,A=x=>x*Math.PI/180;
  const pull=k=>e[k].p1+e[k].p2,bd=PADDLE.torso(S.stroke,rest,t),live=(1-.62*ch)*(1-.5*c.weak)*(1-.35*c.side),roll=A(12.5)*bd.roll*live,bow=A(4.5)*bd.bend*live,lift=bd.arch*live;
  const glance=rest===2?PADDLE.bump(.9,1.5,2.0,2.7,t):0,look=c.look+glance*.75,side=c.side,
    arch=mix(mix(21+rs*6,2,ch),9,side)-lg*2+lift,neck=mix(mix(50-rs*2,31,ch),22,side)-lift*.5+bd.nod*live,turn=A(-(74*look+66*side)),tw=A(-20*look),hip=HIPX-.36*c.back;
  // trunk
  P[0].set(hip,0,0);Q[0].copy(Q0).multiply(aq(new V3(0,1,0),roll*.12-sway*.35));
  const bend=[.12,.2,.25,.25,.18];
  for(let i=1;i<=5;i++){place(i);Q[i].copy(Q[i-1]).multiply(aq(X,-A(arch*bend[i-1]))).multiply(aq(new V3(0,1,0),roll*.2+tw*.2)).multiply(aq(Z,bow*.2))}
  for(let i=6;i<=8;i++){place(i);Q[i].copy(Q[i-1]).multiply(aq(X,-A(neck*[.34,.3,.36][i-6]))).multiply(aq(new V3(0,1,0),-roll*.21+turn*[.27,.3,.43][i-6])).multiply(aq(Z,-bow*.22))}
  // legs: together and long, or bent up
  for(const s of'RL'){const sg=s==='R'?1:-1,k=n=>IX[n+s],hip=q().copy(Q[0]).multiply(aq(Z,sg*A(mix(9.2,8,lg)))).multiply(aq(X,A(mix(1.1,-1.5,lg))));
    place(k('th1'));Q[k('th1')].copy(Q[0]).slerp(hip,.6);place(k('th2'));Q[k('th2')].copy(hip);
    const kn=q().copy(hip).multiply(aq(Z,-sg*A(3.5)+sway*lg*1.9)).multiply(aq(X,A(mix(1.2,91,lg))));
    place(k('ca1'));Q[k('ca1')].copy(kn);place(k('ca2'));Q[k('ca2')].copy(kn);place(k('foot'));Q[k('foot')].copy(kn).multiply(aq(X,A(mix(62,34,lg))))}
  // settle the body onto the deck
  let gap=lowest(touch.torso);gap=Math.min(gap,lowest(touch.legs)+mix(.0,.03,lg));const dy=-gap-.012;for(let i=0;i<NB;i++)P[i].y+=dy;
  shoulderX=hip+.455;
  for(const s of'RL'){
    const a=AR[s],k=n=>IX[n+s],K=PADDLE.arm(S.stroke,rest,t,s.toLowerCase(),c),g=x=>new V3(x[0],x[1],x[2]*a.sg);
    const tgt=new V3(shoulderX+K[0],K[1],K[2]*a.sg),pole=g(K.slice(3,6)),ff=g(K.slice(6,9)),pn=g(K.slice(9,12));
    // shoulder blade follows the hand a little: that is where the extra reach comes from
    place(k('clav'));const base=a.cl.clone().applyQuaternion(Q[5]),want=tgt.clone().sub(P[k('clav')]).normalize();
    const full=new Q4().setFromUnitVectors(base,want),am=2*Math.acos(clamp(Math.abs(full.w))),fr=Math.min(.32,.5/Math.max(am,.01));Q[k('clav')].copy(new Q4().slerp(full,fr)).multiply(Q[5]);
    place(k('ua1'));const sh=P[k('ua1')],to=tgt.clone().sub(sh),full2=a.lu+a.lf;let D=to.length();{const r=D/full2;if(r>.94){const n=.94+.05*(1-Math.exp(-(r-.94)/.05));to.multiplyScalar(n/r);D=n*full2}} // the elbow softens near full reach and never locks
    const dir=to.clone().normalize(),ca=clamp((a.lu*a.lu+D*D-a.lf*a.lf)/(2*a.lu*D),-1,1),pp=pole.addScaledVector(dir,-pole.dot(dir)).normalize();
    const el=sh.clone().addScaledVector(dir,a.lu*ca).addScaledVector(pp,a.lu*Math.sqrt(1-ca*ca)),wr=sh.clone().add(to),du=el.clone().sub(sh).normalize(),df=wr.clone().sub(el).normalize(),hinge=dir.clone().cross(pp).negate();
    const Qu=basis(du,hinge).multiply(a.bu),Qf=basis(df,hinge).multiply(a.bf);
    // spread the arm's turn along its length so the skin does not wring
    const sw=new Q4().setFromUnitVectors(a.u.clone().applyQuaternion(Q[k('clav')]),du).multiply(Q[k('clav')]);
    Q[k('ua1')].copy(sw).slerp(Qu,.5);place(k('ua2'));P[k('ua2')].copy(sh).addScaledVector(du,JP[k('ua2')].distanceTo(JP[k('ua1')]));Q[k('ua2')].copy(sw).slerp(Qu,.85);
    // the hand follows the forearm: a wrist gives a little, it does not fold
    {const f0=ff.normalize(),th=Math.acos(clamp(f0.dot(df),-1,1)),most=.30,lim=most*Math.tanh(th/most);if(th>1e-4){const ax=df.clone().cross(f0).normalize(),turnBack=aq(ax,lim-th);f0.applyQuaternion(turnBack);pn.applyQuaternion(turnBack)}}
    const Qh=basis(ff,pn).multiply(a.bh);
    const rel=Qh.clone().multiply(Qf.clone().invert()),tq=twist(rel,df);if(tq.w<0){tq.x*=-1;tq.y*=-1;tq.z*=-1;tq.w*=-1}
    P[k('la1')].copy(el);Q[k('la1')].copy(new Q4().slerp(tq,.25).multiply(Qf));
    P[k('la2')].copy(el).addScaledVector(df,JP[k('la2')].distanceTo(JP[k('la1')]));Q[k('la2')].copy(new Q4().slerp(tq,.68).multiply(Qf));
    P[k('hand')].copy(wr);Q[k('hand')].copy(Qh);
    elbows[s].copy(el);hands[s].copy(wr).addScaledVector(ff.normalize(),.09);
  }
  for(let i=0;i<NB;i++)bones[i].matrix.compose(P[i],Q[i],one);
  // effort
  const set=(i,r,l)=>{act[i*2]=clamp(r);act[i*2+1]=clamp(l)};
  const f=fn=>[fn(e.R),fn(e.L)],both=x=>[x,x];
  set(1,...f(o=>.08+.92*o.p1+.75*o.p2));set(2,...f(o=>.06+.78*o.p1+.25*o.p2+.12*o.rest));set(3,...f(o=>.06+.3*o.p1+.86*o.p2+.22*o.hold+.25*o.reach+.12*o.rest));
  set(4,...f(o=>.06+.3*o.p1+.62*o.p2+.3*o.hold+.6*o.rec));set(5,...f(o=>.05+.8*o.rec+.25*o.reach));set(6,...f(o=>.05+.5*o.reach+.42*o.rec+.15*o.rest));
  set(7,...f(o=>.08+.5*o.reach+.55*o.rec+.15*o.rest));set(8,...f(o=>.12+.4*o.p1+.5*o.p2+.3*o.hold+.35*o.rec+.22*o.rest));set(9,...f(o=>.12+.3*o.p1+.3*o.p2+.5*o.rec+.18*o.rest));
  set(14,...f(o=>.04+.4*o.p1));set(15,...f(o=>.08+.45*o.p1+.4*o.p2+.1*o.rest));
  const any=Math.max(pull('R'),pull('L'));
  set(10,...both(mix(.55,.1,ch)-rs*.15+.08*lg));set(16,...both(mix(.5,.12,ch)));set(13,...both(.2+.2*any+.3*lg));set(11,...both(.34*(1-lg)*(1-rs*.3)+.08));set(12,...both(mix(.26,.42,lg)));
}

/* ---------- hand path ---------- */
const PC=[0x1391a0,0xe2401f,0xf2b33d,0x8fd0d6];
const trail=new THREE.Group();boat.add(trail);const trailMat=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.9});
const guideMat=new THREE.MeshBasicMaterial({color:0x12a5b5,transparent:true,opacity:.75});
function buildTrail(){
  trail.children.slice().forEach(m=>{m.geometry.dispose();trail.remove(m)});
  const N=130,span=S.stroke==='two'?3.7:3.1,t0=S.stroke==='two'?0:.35,bad=wrong(),keep=S.c,pos=S.pos;
  const run=(guide)=>{const pts={R:[],L:[]},col={R:[],L:[]};S.pos='good';if(guide)S.c={legs:0,back:0,chin:0,short:0,weak:0,wide:0,side:0,look:0,rest:0};
    for(let i=0;i<=N;i++){const t=t0+span*i/N;pose(t);for(const s of'RL'){pts[s].push(hands[s].clone());const b=PADDLE.beat(S.stroke,0,t);col[s].push(S.stroke==='two'?PC[Math.min(3,b)]:hands[s].y<-.01?PC[1]:PC[3])}}
    S.pos=pos;S.c=keep;
    for(const s of'RL'){const cur=new THREE.CatmullRomCurve3(pts[s],false),g=new THREE.TubeGeometry(cur,220,guide?.004:.0055,6,false),n=g.attributes.position.count,c=new Float32Array(n*3),k=new THREE.Color();
      for(let i=0;i<n;i++){k.setHex(bad?PC[1]:col[s][Math.min(N,Math.round(cur.getUtoTmapping(Math.floor(i/7)/220)*N))]).convertSRGBToLinear();k.toArray(c,i*3)}
      g.setAttribute('color',new THREE.BufferAttribute(c,3));trail.add(new THREE.Mesh(g,guide?guideMat:trailMat))}};
  run(false);if(bad)run(true);
}

/* ---------- water: a cut block of ocean, so the hands stay visible ---------- */
const WX=5,WZ=2.8,DEEP=.78;
const wave=`uniform float uT,uS,uWv,uXc;float hill(vec2 p){float d=p.x-uXc+.012*p.y*p.y;float w=d>0.?${PADDLE.WAVE.f.toFixed(2)}:${PADDLE.WAVE.b.toFixed(2)};return ${PADDLE.WAVE.H.toFixed(2)}*exp(-d*d/(w*w));}float hgt(vec2 p){float x=p.x+uS;return uWv*hill(p)+.015*sin(1.25*x+.5*p.y+.9*uT)+.009*sin(1.9*x-1.5*p.y+1.35*uT)+.003*sin(5.*x+3.1*p.y+2.1*uT);}`;
const swell=(x,z,xc)=>PADDLE.hill(x+.012*z*z,xc);
const hgt=(x,z,T,s)=>{x+=s;return .015*Math.sin(1.25*x+.5*z+.9*T)+.009*Math.sin(1.9*x-1.5*z+1.35*T)+.003*Math.sin(5*x+3.1*z+2.1*T)};
const WU={uWv:{value:0},uXc:{value:-30},uT:{value:0},uS:{value:0},uV:{value:0},uA:{value:0},uNight:{value:0},uSee:{value:0},uFar:{value:1},uTop:{value:0},uBig:{value:0},uH:{value:[new THREE.Vector4(),new THREE.Vector4()]},uN:{value:0},uE:{value:Array.from({length:8},()=>new THREE.Vector4(0,0,-1,0))}};
const fade=`uniform float uFar,uBig,uTop;float open(vec2 p){float a=1.39+uBig*4.61,b=1.+uBig*4.2;return (1.-smoothstep(2.5*a,3.55*a,abs(p.x)))*(1.-smoothstep(1.15*b,2.05*b,-uFar*p.y))*(1.-uTop*(1.-uBig)*smoothstep(1.5,2.75,uFar*p.y));}`;
const noise=`float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`;
const surf=new THREE.Mesh(new THREE.PlaneGeometry(WX*2,WZ*2,150,80).rotateX(-Math.PI/2),new THREE.ShaderMaterial({uniforms:WU,transparent:true,depthWrite:false,side:THREE.DoubleSide,
 vertexShader:wave+'varying vec3 w;void main(){vec3 p=position;p.xz*=1.+uWv*vec2(3.32,3.);p.y=hgt(p.xz);w=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
 fragmentShader:'uniform float uV,uA,uNight,uSee;uniform vec4 uH[2],uE[8];uniform int uN;varying vec3 w;'+wave+fade+noise+`
 float hull(float x){float a=clamp(abs(x+.05)/1.60,0.,1.);return .315*pow(max(0.,1.-pow(a,3.2)),.62);}
 float rip(vec2 p){float x=p.x+uS;vec2 q=vec2(x,p.y);float r=.0022*sin(17.*x+6.*p.y+2.6*uT)+.0018*sin(9.*x-21.*p.y+2.2*uT)+.006*(ns(q*7.+uT*.35)-.5)+.003*(ns(q*17.-uT*.5)-.5);
  if(dot(p,p)<14.)for(int i=0;i<uN;i++){vec4 e=uE[i];{float d=length(p-e.xy),k=d-.05-.42*e.z;if(k*k<.055)r+=e.w*.009*sin(k*48.)*exp(-k*k*110.)*exp(-e.z*.95);}}
  r/=1.+uBig*.10*dot(p,p)/(1.+.35*length(p));float s=abs(p.y)-hull(min(p.x,1.5));float aft=max(0.,1.25-p.x);float wk=abs(p.y)-.10-aft*.30;r+=uV*.010*sin(wk*42.)*exp(-wk*wk*90.)*smoothstep(0.,.5,aft)*exp(-aft*.35);return r;}
 void main(){vec2 p=w.xz;float e=.006;float r0=rip(p)+hgt(p);vec3 n=normalize(vec3(r0-rip(p+vec2(e,0.))-hgt(p+vec2(e,0.)),e,r0-rip(p+vec2(0.,e))-hgt(p+vec2(0.,e))));
  vec3 vd=normalize(cameraPosition-w);if(!gl_FrontFacing)n=-n;float fr=pow(1.-clamp(dot(n,vd),0.,1.),3.6);vec3 l=normalize(vec3(1.6,4.2,2.2));
  float sp=pow(max(0.,dot(reflect(-l,n),vd)),90.);float x=p.x+uS;
  vec3 deep=mix(vec3(.0,.30,.38),vec3(.0,.09,.14),uNight),lite=mix(vec3(.05,.62,.62),vec3(.02,.26,.32),uNight),sky=mix(vec3(.72,.93,.96),vec3(.10,.30,.38),uNight);
  vec3 c=mix(deep,lite,.45+.35*ns(vec2(x,p.y)*1.3)+n.x*1.6);c=mix(c,sky,fr*.75);
  float side=abs(p.y)-hull(p.x),fo=0.,g=ns(vec2(x*9.,p.y*16.))*.6+ns(vec2(x*23.,p.y*31.))*.4;
  fo+=uV*exp(-side*side*700.)*step(p.x,1.45)*smoothstep(1.5,.2,p.x)*.75;
  float aft=-1.45-p.x;if(aft>0.)fo+=uV*exp(-pow(p.y/(.16+aft*.12),2.))*exp(-aft*.9)*.85;
  for(int i=0;i<2;i++){float d=length((p-uH[i].xy)*vec2(1.,1.25));fo+=uH[i].z*exp(-d*d*95.)*1.1;}
  if(dot(p,p)<14.)for(int i=0;i<uN;i++){vec4 v=uE[i];{float d=length(p-v.xy);float q=(d-.04-.13*v.z)*13.;if(q*q<6.)fo+=v.w*exp(-q*q)*exp(-v.z*1.5)*.8;}}
  float cr=(p.x-uXc)+.012*p.y*p.y;float up=uWv*exp(-pow((cr-.12-.35*ns(vec2(p.y*1.7,uT*.4)))/.34,2.))*smoothstep(-15.,-5.,uXc);fo+=up*(.45+.6*smoothstep(.3,.65,ns(vec2(p.y*.7+uT*.25,uT*.3))));
  {float hh=clamp(hill(p)/${PADDLE.WAVE.H.toFixed(2)},0.,1.),face=smoothstep(-.3,.9,cr)*smoothstep(4.6,1.6,cr);c=mix(c,mix(deep*1.05,vec3(.10,.72,.66)*(1.-.62*uNight),hh*hh),uWv*.72*face);c=mix(c,sky,uWv*.30*(1.-smoothstep(-2.6,.1,cr))*hh);}
  fo=smoothstep(.34,.80,fo*(.45+1.1*g));
  c=mix(c,mix(vec3(1.),vec3(.62,.80,.84),uNight),fo)+sp*mix(1.1,.5,uNight);
  float a=mix(mix(.52,.80,fr),.95,fo);a*=1.-.38*uSee*(1.-fo);
  a=mix(a,max(a,.86),uWv);a*=open(p);gl_FragColor=vec4(pow(c,vec3(1./2.2))*1.,a*uA);
  gl_FragColor.rgb=mix(c,gl_FragColor.rgb,.55);}`}));
surf.renderOrder=5;
const skirt=(()=>{const p=[],ix=[],N=120,pt=[];const run=(ax,az,bx,bz)=>{for(let i=0;i<N;i++)pt.push([mix(ax,bx,i/N),mix(az,bz,i/N)])};run(-WX,-WZ,WX,-WZ);run(WX,-WZ,WX,WZ);run(WX,WZ,-WX,WZ);run(-WX,WZ,-WX,-WZ);pt.push(pt[0]);
 pt.forEach(([x,z])=>p.push(x,1,z,x,0,z));for(let i=0;i<pt.length-1;i++){const a=i*2;ix.push(a,a+1,a+2,a+2,a+1,a+3)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);
 const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:WU,transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:wave+`varying float d;varying vec2 q;void main(){vec3 p=position;p.xz*=1.+uWv*vec2(3.32,3.);d=1.-p.y;q=p.xz;p.y=mix(-${DEEP},hgt(p.xz),position.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
 fragmentShader:'uniform float uA,uNight,uSee;varying float d;varying vec2 q;'+fade+'void main(){vec3 c=mix(mix(vec3(.22,.74,.76),vec3(.03,.42,.52),d),mix(vec3(.05,.36,.42),vec3(.01,.14,.2),d),uNight);float e=1.-smoothstep(0.,.022,d);gl_FragColor=vec4(mix(c,vec3(.9,1.,1.),e*.7*(1.-.5*uNight)),uA*open(q)*mix(mix(.26,.42,d),.8,e)*(1.-.3*uSee)*(1.-smoothstep(.45,1.,d)));}'}));m.renderOrder=6;m.frustumCulled=false;return m})();
const sand=new THREE.Mesh(new THREE.PlaneGeometry(WX*2,WZ*2,1,1).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({roughness:1,transparent:true}));sand.position.y=-DEEP;sand.receiveShadow=true;
sand.material.onBeforeCompile=s=>{Object.assign(s.uniforms,{uT:WU.uT,uS:WU.uS,uNight:WU.uNight,uFar:WU.uFar,uTop:WU.uTop,uBig:WU.uBig});s.vertexShader='varying vec2 wp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwp=position.xz;');
 s.fragmentShader='uniform float uT,uS,uNight;varying vec2 wp;'+noise+fade+'\n'+s.fragmentShader.replace('#include <map_fragment>',`vec2 p=vec2(wp.x+uS,wp.y);float rp=sin(p.x*13.+ns(p*2.2)*7.+p.y*1.2);float reef=smoothstep(.60,.74,ns(p*.95+4.)*.7+ns(p*3.1)*.3);
 vec3 c=mix(vec3(.80,.72,.52),vec3(.90,.84,.66),.5+.5*rp)*(.92+.16*ns(p*40.));c=mix(c,vec3(.34,.33,.24)*(.7+.6*ns(p*9.)),reef*.8);
 vec2 k=p*4.2;float ca=0.;for(int i=0;i<3;i++){float t=uT*(.5+.15*float(i));k+=vec2(cos(t+k.y*1.3),sin(t*.9+k.x*1.2))*.55;ca+=1./(.12+abs(sin(k.x+t)+cos(k.y-t)));}c*=.80+.075*ca*(1.-uNight*.6);
 c=mix(c,vec3(.10,.55,.58),.38);diffuseColor.rgb=mix(c,c*vec3(.18,.36,.44),uNight);diffuseColor.a*=open(wp)*(1.-smoothstep(${(WZ-1.1).toFixed(2)},${WZ.toFixed(2)},abs(wp.y)));`)};
const pad=new THREE.Mesh(new THREE.PlaneGeometry(9,9).rotateX(-Math.PI/2),new THREE.ShadowMaterial({opacity:.16}));pad.position.y=-DEEP;pad.receiveShadow=true;
const sea=new THREE.Group();sea.add(sand,surf,skirt);scene.add(sea,pad);
const lineG=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([-2.1,0,-.8,2.1,0,-.8,2.1,0,.8,-2.1,0,.8],3));
const level=new THREE.LineLoop(lineG,new THREE.LineBasicMaterial({color:0x1391a0,transparent:true,opacity:.35}));scene.add(level);

/* ---------- speed and splash events ---------- */
let G,Good,ev=[];const peak={};
function plan(){
  const c=target(),m=mode(),keep=G&&G.m===m?S.t/G.T:0,h=HIPX-.36*c.back;
  G=PADDLE.glide(S.stroke,m,c);G.m=m;Good=wrong()?PADDLE.glide(S.stroke,0,{...target(),legs:0,back:0,chin:0,short:0,weak:0,wide:0,side:0,look:0,rest:0}):null;G.loss=Good?Math.round((1-G.mean/Good.mean)*100):0;
  S.t=clamp(keep)*G.T%G.T;ev=[];
  for(const s of['r','l']){let y0=PADDLE.arm(S.stroke,m,0,s,c)[1];for(let i=1;i<=G.T*50;i++){const t=i/50,k=PADDLE.arm(S.stroke,m,Math.min(t,G.T-.001),s,c);if((k[1]<-.01)!==(y0<-.01))ev.push({t,x:h+.455+k[0]+.08*k[6],z:(k[2]+.05*k[8])*(s==='r'?1:-1),w:(k[1]<y0?1:.55)});y0=k[1]}}
  if(!peak[S.stroke]){const g=PADDLE.glide(S.stroke,0,{legs:0,back:0,chin:0,short:0,weak:0,wide:0,side:0,look:0,rest:0});let p=0;for(let i=0;i<=300;i++)p=Math.max(p,g.F(i/300*g.T));peak[S.stroke]=p}
  const N=240,lane=g=>Array.from({length:N},(_,i)=>g.F((i+.5)/N*g.T)/peak[S.stroke]);G.lane=lane(G);if(Good)Good.lane=lane(Good);
  const cc=S.c;S.c=c;S.wob=0;buildTrail();settle();S.c=cc;dirty=true;
}

/* ---------- cameras: every view is fitted to the space the controls leave free ---------- */
const views={front:{n:'Front',d:[1.0,.62,.72],p:[1.0,.95,.50]},side:{n:'Side',d:[.10,.20,1]},over:{n:'Top'},head:{n:'Head on',d:[1,.20,.0]},under:{n:'Under water',d:[.55,-.85,.75],p:[.75,-1,.45]},wave:{n:'Wave',d:[1,.24,.95],p:[1,.23,.66]}};
const orb={th:0,ph:1,r:5,ox:0,oy:0},goal={th:0,ph:1,r:5,ox:0,oy:0},HOME=new V3(0,.05,0);let VW=1,VH=1,wide=false,rcWas=null;
// what must stay in the picture: board tip to tail, fins, head, feet, and the reach of the hands
const KEEP=[[1.68,.07,0],[-1.68,0,0],[.1,0,.33],[.1,0,-.33],[1.1,0,.28],[1.1,0,-.28],[-1.2,0,.24],[-1.2,0,-.24],[-1.45,-.29,0],[.1,.17,.76],[.1,.17,-.76],[.8,.05,.36],[.8,.05,-.36],[.2,-.42,.4],[.2,-.42,-.4],[.42,.5,0]].map(p=>new V3(...p));
const KEEPW=[[1.75,.05,0],[1.6,1.15,0],[-1.75,1.35,0],[.4,1.4,.5],[.4,1.4,-.5],[-3.1,1.05,1],[-3.1,1.05,-1],[0,-.1,.5]].map(p=>new V3(...p)),FEET=new V3(-1.0,.82,0);
const box=e=>({l:e.offsetLeft,t:e.offsetTop,r:e.offsetLeft+e.offsetWidth,b:e.offsetTop+e.offsetHeight});
// phones: the muscle list stands in the free water at the lower left. Wider screens: a column beside the surfer.
function listTop(min){let b=VH;for(const i of['cz','err','adj','rhy'])if(!$(i).hidden)b=Math.min(b,box($(i)).t);return Math.max(min,b-(S.iso?1:5)*39-8)}
function rooms(){ // free rectangles around the controls that are showing
  const seen=i=>{const e=$(i);return e&&!e.hidden&&(!e.classList.contains('menu')||e.classList.contains('open'))},tx=$('top').offsetTop,bar=!$('top').classList.contains('shut');
  let T=bar?tx+$('bar').offsetHeight+10:tx+26,Rr=VW;for(const i of['pCam','pSnd','pSpd'])if(seen(i))T=Math.max(T,box($(i)).b);
  const sheet=$('sheet').classList.contains('open');if(sheet&&wide)Rr=VW-$('sheet').offsetWidth-14;
  const low=[];
  for(const i of['rail','rhy','cz','err','adj','pMode','pErr','pKey'])if(seen(i))low.push(box($(i)));
  if(sheet&&!wide)low.push({l:0,r:VW,t:VH-$('sheet').offsetHeight,b:VH});
  if(S.mus)low.push(wide?{l:0,r:150,t:T,b:VH}:{l:0,r:120,t:listTop(T),b:VH});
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
  else{const o=views[S.view];if(S.view==='over'){goal.th=wide?0:Math.PI*1.5;goal.ph=.001}else{const d=new V3(...(!wide&&o.p||o.d)).normalize();goal.ph=Math.acos(clamp(d.y,-1,1));goal.th=Math.atan2(d.x,d.z)}
    const pts=S.pos==='wave'?KEEPW:S.pos==='legs'?[...KEEP,FEET]:KEEP,b=fit(goal.th,goal.ph,pts,rcs);if(b)Object.assign(goal,b);
    while(goal.th-orb.th>Math.PI)goal.th-=2*Math.PI;while(goal.th-orb.th<-Math.PI)goal.th+=2*Math.PI}
  rcWas=c;slotKey='';dirty=true;
}
document.addEventListener('transitionend',e=>{if(/^(rail|rhy|sheet|err|adj|cz)$/.test(e.target.id)&&/^(bottom|right|left|transform)$/.test(e.propertyName))frameNow()});
const reframe=()=>{frameNow();clearTimeout(reframe.t);reframe.t=setTimeout(frameNow,340)};
function goView(v,quiet){S.view=v;S.manual=false;frameNow();setCam(v);if(!quiet)hint(views[v].n+' view')}
function aim(){const s=Math.sin(orb.ph);cam.position.set(HOME.x+orb.r*s*Math.sin(orb.th),HOME.y+orb.r*Math.cos(orb.ph),HOME.z+orb.r*s*Math.cos(orb.th));cam.up.set(0,1,0);cam.lookAt(HOME);cam.setViewOffset(VW,VH,orb.ox,orb.oy,VW,VH);cam.updateMatrixWorld()}
function size(snap){VW=innerWidth;VH=innerHeight;wide=matchMedia('(min-width:760px),(orientation:landscape) and (max-height:520px)').matches;R.setSize(VW,VH);cam.aspect=VW/VH;layout();if(snap)Object.assign(orb,goal);drawStrip();dirty=true}
// Slow phones: trade a little sharpness for smooth motion, never the other way round mid-lesson
let pf={n:0,t:0,last:0};function pace(now){const d=now-pf.last;pf.last=now;if(!S.play||d>400||d<=0)return;pf.t+=d;if(++pf.n<50)return;const ms=pf.t/pf.n;pf.n=pf.t=0;if(ms>30&&sharp>1){sharp=Math.max(1,sharp*.8);R.setPixelRatio(sharp);R.setSize(VW,VH);dirty=true}}
{ // drag to turn, pinch or wheel to zoom, double tap to restore
  const el=$('view'),pt=new Map();let gap=0,tap=0,moved=0;
  el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);pt.set(e.pointerId,[e.clientX,e.clientY]);gap=0;moved=0;menu(null)});
  el.addEventListener('pointermove',e=>{const p=pt.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];moved+=Math.abs(dx)+Math.abs(dy);if(moved<5&&pt.size===1)return;p[0]=e.clientX;p[1]=e.clientY;
    if(pt.size===1){goal.th-=dx*.0085;goal.ph=clamp(goal.ph-dy*.0075,.02,3.0)}else{const a=[...pt.values()],g=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);if(gap)goal.r=clamp(goal.r*gap/g,1.6,40);gap=g}
    orb.th=goal.th;orb.ph=goal.ph;orb.r=goal.r;own()});
  const up=e=>{pt.delete(e.pointerId);gap=0;if(e.type==='pointerup'&&moved<8){const n=e.timeStamp;if(n-tap<330){goView(S.view,true);hint('Framing restored');tap=0}else tap=n}};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  el.addEventListener('wheel',e=>{e.preventDefault();goal.r=clamp(goal.r*Math.exp(e.deltaY*.0012),1.6,40);own()},{passive:false});
  function own(){if(!S.manual){S.manual=true;setCam('')}slotKey='';dirty=true}
}

/* ---------- labels: calm by design ----------
   Coaching labels sit at the average place of a body part over the whole stroke, so they follow the board and
   the camera but not each joint. Muscle labels keep fixed places; only a faint line follows the muscle, slowly. */
const AN={1:['sp2',[.15,1.22,-.09]],2:['sp1',[.12,1.36,.09]],3:['ua2',[.31,1.28,-.03]],4:['ua1',[.22,1.42,-.03]],5:['ua1',[.25,1.42,.02]],6:['ua1',[.215,1.40,.06]],7:['clav',[.12,1.48,-.02]],8:['sp1',[.05,1.38,-.1]],9:['clav',[.15,1.38,-.09]],10:['sp3',[.03,1.1,-.08]],11:['root',[.09,.95,-.1]],12:['th2',[.13,.7,-.05]],13:['sp3',[.08,1.1,.09]],14:['ua2',[.3,1.29,.05]],15:['la1',[.41,1.18,.05]],16:['nk2',[.02,1.6,-.05]]};
const tagsEl=$('tags'),linesEl=$('lines');
const tags=[0,1,2,3,4].map(()=>{const d=document.createElement('div');d.className='tag';d.style.display='none';d.append(document.createElement('span'),document.createElement('i'));tagsEl.append(d);const p=document.createElementNS('http://www.w3.org/2000/svg','path');linesEl.append(p);return{d,s:d.firstChild,b:d.lastChild,p,x:null,y:0,lx:0,ly:0,w:0,a:0}});
const bp=(bone,p)=>{const i=IX[bone];return new V3(...p).sub(JP[i]).applyQuaternion(Q[i]).add(P[i])};
const waveBeat=()=>S.t<2.8?0:S.t<G.lift?1:S.t<PADDLE.loop(S.stroke,2).hold?2:3;
const calmLabels={spot:{},rank:{R:[],L:[]},side:'R',moving:false,hy:0};let slotKey='';
// average place of each body part, and the busiest muscles, over one loop
function settle(){
  const A={head:()=>bp('head',[0,1.67,.15]),feet:()=>bp('footR',[-.1,.06,.05]).setZ(0),hip:()=>bp('root',[0,.98,-.1]),handR:()=>hands.R.clone(),shR:()=>P[IX.ua1R].clone(),elbowR:()=>elbows.R.clone()},lift={head:[.6,.36,0],feet:[-.1,.3,0],hip:[0,.3,0],handR:[0,.16,.36],shR:[0,.3,.3],elbowR:[.1,-.1,.36]};
  const sum={},n=28,use=new Float32Array(34),m=mode(),L=PADDLE.loop(S.stroke,m);for(const k in A)sum[k]=v();
  for(let i=0;i<n;i++){const t=m===1?L.hold+1.6+i/n*2:i/n*L.T;pose(t);for(const k in A)sum[k].add(A[k]());for(let j=0;j<34;j++)use[j]=Math.max(use[j],act[j])}
  for(const k in A){const q=sum[k].multiplyScalar(1/n),o=lift[k];calmLabels.spot[k]=q.add(new V3(...o))}
  calmLabels.spot.nose=new V3(1.55,.32,0);calmLabels.spot.tail=new V3(-1.6,.34,0);
  for(const[s,o]of[['R',0],['L',1]])calmLabels.rank[s]=COPY.mus.map(x=>x[0]).sort((a,b)=>use[b*2+o]-use[a*2+o]).slice(0,5);slotKey='';
}
const toPx=w=>{w.project(cam);return[(w.x+1)/2*VW,(1-w.y)/2*VH]};
function labels(){
  const k=1-Math.exp(-(S.dt||.016)*5),want=[],C=calmLabels;let mv=false;C.hy+=(boat.position.y-C.hy)*(1-Math.exp(-(S.dt||.016)*2.5));
  const topY=box($('top')).t+64,step=VH<520?35:39;
  const listY=S.mus&&!wide?listTop(topY):topY;
  if(S.mus){
    if(cam.position.z>.35)C.side='R';else if(cam.position.z<-.35)C.side='L';const o=C.side==='R'?0:1,ids=S.iso?[S.iso]:C.rank[C.side],key=C.side+ids+S.view+S.manual+VW+VH+S.pos;
    if(slotKey!==key){slotKey=key;C.order=[...ids].sort((a,b)=>at(a,o)[wide?1:0]-at(b,o)[wide?1:0])}
    C.order.forEach((id,i)=>{const m=COPY.mus.find(x=>x[0]===id);want.push({s:m[4]||m[1],x:wide?16:10,y:listY+i*step,fix:true,line:at(id,o),a:act[id*2+o]})});
  }else{
    const T=S.pos==='wave'?COPY.waveTags[waveBeat()]:S.pos==='legs'&&S.scoot?COPY.tags.scoot:COPY.tags[S.pos];
    if(!(S.pos==='rest'&&PADDLE.beat(S.stroke,1,S.t)!==5))for(const[p,s]of T){const facing=Math.abs(Math.sin(orb.th)*Math.sin(orb.ph))>.93;if(facing&&/feet|hip|tail/.test(p))continue; // looking straight at the nose, the body hides these
      const w=C.spot[p].clone();if(facing&&p==='head')w.z+=wide?.42:.5;if(S.wv>.5){w.applyEuler(new THREE.Euler(0,0,clamp(boat.rotation.z,-.05,.3)))}w.y+=C.hy;const q=toPx(w);want.push({s,x:q[0],y:q[1],c:true})}
    want.sort((a,b)=>a.y-b.y);
  }
  function at(id,o){const[a,p]=AN[id];return toPx(boat.localToWorld(bp(IX[a]===undefined?a+(o?'L':'R'):a,o?p:[-p[0],p[1],p[2]])))}
  let last=null;tags.forEach((T,i)=>{const o=want[i];if(!o){if(T.x!==null){T.x=null;T.d.style.display=T.p.style.display='none'}return}
    if(T.k!==o.s){T.s.textContent=T.k=o.s;T.w=0}if(T.x===null){T.d.style.display='';T.w=0}if(!T.w)T.w=T.d.offsetWidth;T.b.style.display=S.mus?'':'none';T.p.style.display=o.line?'':'none';
    let x=o.x,y=o.y;const h=S.mus?33:26;if(o.c){x=clamp(x-T.w/2,8,VW-T.w-8-getSide());y=clamp(y-h/2,topY,VH-150);if(last&&Math.abs(y-last.y)<h+5&&x<last.x+last.w+6&&x+T.w>last.x-6)y=last.y+h+6;last={x,y,w:T.w}}
    if(T.x===null||S.dt>5||T.was!==o.s){T.x=x;T.y=y;T.go=false}else{const far=Math.hypot(x-T.x,y-T.y);if(far>(T.go?.6:7))T.go=true;else T.go=false;if(T.go){T.x+=(x-T.x)*k;T.y+=(y-T.y)*k;mv=true}} // small wobbles are ignored
    T.d.style.transform=`translate(${T.x.toFixed(1)}px,${T.y.toFixed(1)}px)`;
    if(o.line){T.a+=(o.a-T.a)*Math.min(1,k*1.6);T.b.style.transform=`scaleX(${T.a.toFixed(2)})`;if(T.was!==o.s||S.dt>5){T.lx=o.line[0];T.ly=o.line[1]}else{T.lx+=(o.line[0]-T.lx)*k*.6;T.ly+=(o.line[1]-T.ly)*k*.6}T.p.setAttribute('d',`M${(T.x+T.w+3).toFixed(1)} ${(T.y+h/2).toFixed(1)}L${T.lx.toFixed(1)} ${T.ly.toFixed(1)}`)}
    T.was=o.s});
  C.moving=mv;
}

/* ---------- rhythm bar: color is the modeled push from the hands at that moment ---------- */
const strip=$('strip'),sc=strip.firstElementChild,css=n=>{const e=document.createElement('i');e.style.color=`var(--${n})`;document.body.append(e);const c=getComputedStyle(e).color;e.remove();return c};let pal={};
const vr=()=>root.classList.contains('vr'),STOPS=()=>[[0,pal.night?[226,240,240]:[196,216,218]],[.10,pal.night?[226,240,240]:[196,216,218]],[.28,[47,143,224]],[.55,[244,196,48]],[.78,[240,125,26]],[1,[214,40,30]]];
const heat=x=>{const s=STOPS();x=clamp(x);let i=0;while(i<s.length-2&&x>s[i+1][0])i++;const u=clamp((x-s[i][0])/(s[i+1][0]-s[i][0]));return`rgb(${s[i][1].map((c,j)=>Math.round(mix(c,s[i+1][1][j],u))).join()})`};
function ramp(){$('ramp').style.background=`linear-gradient(90deg,${Array.from({length:21},(_,i)=>heat(i/20)).join()})`}
function fitCanvas(c){const d=Math.min(devicePixelRatio||1,3),w=c.clientWidth,h=c.clientHeight;if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,w,h);return[x,w,h]}
function drawStrip(){
  if(!G||!G.lane)return;let[x,w,h]=fitCanvas(sc);if(vr()){x.translate(w,0);x.rotate(Math.PI/2);[w,h]=[h,w]}
  const N=G.lane.length,pad=5,W=w-pad*2,row=(L,y,t)=>{x.save();x.beginPath();x.roundRect?x.roundRect(pad,y,W,t,t/2):x.rect(pad,y,W,t);x.clip();for(let i=0;i<N;i++){x.fillStyle=heat(L[i]);x.fillRect(pad+i/N*W,y,W/N+.7,t)}x.restore()};
  if(Good){row(Good.lane,h/2-9,4);row(G.lane,h/2-1,8)}else row(G.lane,h/2-4,8);
  const px=pad+S.t/G.T*W;x.fillStyle=pal.ink;x.fillRect(px-1.25,h/2-13,2.5,26);x.beginPath();x.arc(px,h/2+(Good?3:0),5.5,0,7);x.fill();x.fillStyle=pal.dock;x.beginPath();x.arc(px,h/2+(Good?3:0),2.6,0,7);x.fill();
}
function drawCurve(){const[x,w,h]=fitCanvas($('curve')),mx=mode()===2?4.6:.80,mn=mode()===2?0:.18,Y=u=>h-4-(h-22)*clamp((u-mn)/(mx-mn)),line=(g,c,l,d)=>{x.strokeStyle=c;x.lineWidth=l;x.setLineDash(d);x.beginPath();for(let i=0;i<=140;i++)x[i?'lineTo':'moveTo'](i/140*w,Y(g.U(i/140*g.T)));x.stroke();x.setLineDash([])};
  x.font='500 13px "Hanken Grotesk",system-ui,sans-serif';x.fillStyle=pal.mute;x.textBaseline='top';x.fillText(Good?'Board speed. Dashed is good form':'Board speed',0,0);
  if(Good)line(Good,pal.mute,1.5,[3,4]);line(G,pal.ink,2.2,[]);x.fillStyle=pal.hot;x.beginPath();x.arc(S.t/G.T*w,Y(G.U(S.t)),4.5,0,7);x.fill()}

/* ---------- coaching card: slides up from behind the bar, stays still, tucks away ---------- */
let cueK='',cueAt=0;const card={until:0,pin:false,off:false,on:false};
function pokeCard(){card.until=performance.now()+7500;card.off=false;cueK='';cueAt=0;dirty=true}
function cardTick(){const now=performance.now(),on=card.pin||(!card.off&&(now<card.until||!S.play));if(on===card.on)return false;card.on=on;$('card').classList.toggle('on',on);$('bCard').setAttribute('aria-pressed',on);return true}
function cue(){const m=mode(),b=m===2?waveBeat():PADDLE.beat(S.stroke,m,S.t),k=S.stroke+S.pos+S.scoot+(wrong()?G.loss:b);if(k===cueK)return;
  const now=performance.now();if(S.play&&cueK&&now-cueAt<850)return;cueK=k;cueAt=now; // while playing, words stay long enough to read
  if(wrong()){const c=S.pos==='legs'&&S.scoot?COPY.wrong.scoot:COPY.wrong[S.pos];$('cue').textContent=c[0];$('sub').textContent=c[1];$('est').textContent=`About ${G.loss}% slower. Simulation estimate`;return}
  const c=m===2?COPY.wave[b]:COPY.cues[S.stroke][b]||COPY.cues.two[b],n=!m&&S.stroke==='two'&&b<4?b+1+' ':'';$('cue').textContent=n+c[0];$('sub').textContent=c[1];$('est').textContent=''}

/* ---------- breath, count and water sound: all follow the stroke, at any speed ---------- */
const snd={cx:null,last:0,n:0,t:0};
function lungs(){const b=PADDLE.breath(S.stroke,mode(),S.t),on=S.snd.breath,el=$('lung');el.hidden=!on;if(!on)return;const w=b.in>.12?'In':b.out>.12?'Out':'';if(el.dataset.w!==w){el.dataset.w=w;$('lungT').textContent=w}
  // the circle fills on the way in and empties on the way out
  snd.v=snd.v===undefined?.6:clamp(snd.v+(b.in-b.out)*.045*(S.play?S.rate:0),.5,1);$('lungC').style.transform=`scale(${snd.v.toFixed(3)})`}
function startSound(){
  if(snd.cx){snd.cx.resume();return}
  const C=new(window.AudioContext||window.webkitAudioContext)(),out=C.createGain(),comp=C.createDynamicsCompressor();snd.cx=C;out.gain.value=.9;out.connect(comp).connect(C.destination);C.resume();
  const len=C.sampleRate*4,buf=C.createBuffer(1,len,C.sampleRate),d=buf.getChannelData(0);let p=0;for(let i=0;i<len;i++){const w=Math.random()*2-1;p=.55*p+.45*w;d[i]=p*1.3}
  const src=C.createBufferSource();src.buffer=buf;src.loop=true;src.start();
  const G0=(v,to)=>{const g=C.createGain();g.gain.value=v;g.connect(to);return g},F=(type,f,q,to)=>{const b=C.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;b.connect(to);src.connect(b);return b};
  // a throat and mouth shape for each half of the breath
  const voice=(list,g)=>list.map(([f,q,a])=>F('bandpass',f,q,G0(a,g)));
  // the breath sits with the surfer: softened, and placed left or right by where his head is on screen
  const soft=C.createBiquadFilter();soft.type='lowpass';soft.frequency.value=2600;soft.Q.value=.3;snd.near=G0(1,out);snd.pan=C.createStereoPanner?C.createStereoPanner():null;if(snd.pan){soft.connect(snd.pan);snd.pan.connect(snd.near)}else soft.connect(snd.near);
  snd.out=G0(0,soft);snd.in=G0(0,soft);snd.fo=voice([[430,2.6,1.5],[980,3.2,.85],[2350,3.5,.30],[4200,2,.10]],snd.out);snd.fi=voice([[1150,2.2,.38],[2100,3,.55],[3600,2.6,.42],[6200,1.5,.14]],snd.in);
  snd.hand={r:G0(0,out),l:G0(0,out)};snd.hf={r:F('lowpass',700,.8,snd.hand.r),l:F('lowpass',700,.8,snd.hand.l)};
  snd.hull=G0(0,out);F('bandpass',1500,.7,G0(.5,snd.hull));F('bandpass',420,.8,G0(.8,snd.hull));snd.wave=G0(0,out);F('lowpass',260,.5,G0(1.6,snd.wave));F('bandpass',2600,.5,G0(.22,snd.wave));
  snd.words=[];VOICE.forEach((u,i)=>{const b=atob(u.split(',')[1]),a=new Uint8Array(b.length);for(let j=0;j<b.length;j++)a[j]=b.charCodeAt(j);C.decodeAudioData(a.buffer,x=>snd.words[i]=x,()=>{})});
  snd.main=out;
}
function plop(f0,f1,len,vol){const C=snd.cx,o=C.createOscillator(),g=C.createGain(),t=C.currentTime;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+len);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.006);g.gain.exponentialRampToValueAtTime(.0006,t+len);o.connect(g).connect(snd.main);o.start(t);o.stop(t+len+.02)}
function say(n){if(!snd.words[n-1])return;const C=snd.cx,b=C.createBufferSource(),g=C.createGain(),t=C.currentTime;if(snd.word){snd.word.gain.setTargetAtTime(0,t,.03)}b.buffer=snd.words[n-1];g.gain.value=.5;b.connect(g).connect(snd.main);b.start();snd.word=g}
function sound(dt){
  if(!snd.cx)return;const C=snd.cx,t=C.currentTime,live=S.play&&!drag&&!document.hidden,m=mode(),set=(g,v,k)=>g.gain.setTargetAtTime(v,t,k||.05);
  const b=PADDLE.breath(S.stroke,m,S.t),B=S.snd.breath&&live?1:0,fl=1+.10*Math.sin(t*23)+.08*Math.sin(t*37+1),hard=m===2&&S.t>G.lift-2&&S.t<PADDLE.loop(S.stroke,2).hold?1.25:1;
  set(snd.out,B*.24*Math.pow(b.out,1.3)*fl*hard,.05);set(snd.in,B*.17*Math.pow(b.in,1.4)*fl*hard,.05);
  if(B){const h=boat.localToWorld(P[IX.head].clone()).project(cam);snd.near.gain.setTargetAtTime(clamp(6.5/orb.r,.45,1.25),t,.2);if(snd.pan)snd.pan.pan.setTargetAtTime(clamp(h.x*.6,-.6,.6),t,.2)}snd.fo[0].frequency.setTargetAtTime(390+190*b.out,t,.08);snd.fo[1].frequency.setTargetAtTime(860+260*b.out,t,.08);
  const W=S.snd.water&&live?S.w*.7:0,u=G.U(S.t);
  for(const s of['r','l']){const d=.03,k=PADDLE.arm(S.stroke,m,Math.min(S.t,G.T-.04),s,S.c),q=PADDLE.arm(S.stroke,m,Math.min(S.t+d,G.T-.01),s,S.c),v=Math.hypot(q[0]-k[0],q[1]-k[1])/d*S.rate,sub=clamp(-k[1]/.12+.25);set(snd.hand[s],W*sub*clamp(v/1.6,0,1.3)*.20,.05);snd.hf[s].frequency.setTargetAtTime(330+520*clamp(v/1.6),t,.07)}
  set(snd.hull,W*(.018+.030*clamp(u/.8,0,2.6))*(1+.4*Math.sin(t*1.9)+.25*Math.sin(t*5.3)),.12);
  set(snd.wave,W*(m===2?.42*Math.exp(-Math.pow((G.X(S.t)+2)/7,2)):.03),.25);
  if(W>.5&&S.t>snd.t&&S.t-snd.t<.3)for(const e of ev)if(e.t>snd.t&&e.t<=S.t){plop(e.w>.9?330:620,e.w>.9?120:880,.10,.05);if(e.w<.9)for(let i=0;i<3;i++)setTimeout(()=>snd.cx&&plop(900+Math.random()*900,1500+Math.random()*900,.05,.014),60+i*90+Math.random()*50)}
  if(W>.5&&Math.random()<dt*(1.2+3.2*clamp(u,0,3)))plop(420+Math.random()*500,700+Math.random()*900,.03+Math.random()*.05,.006+Math.random()*.012);
  const n=PADDLE.count(S.stroke,m,S.t);if(live&&(n!==snd.n||S.t<snd.t-.5)&&n&&S.snd.count)say(n);snd.n=n;snd.t=S.t;
}

/* ---------- frame ---------- */
const ease=(a,b,dt,k)=>Math.abs(b-a)<.0015?b:a+(b-a)*(1-Math.exp(-dt*k));
function step(t2){let d=G.D(t2)-G.D(S.t);if(S.wrap)d+=G.d[G.N];S.dist+=d;S.t=t2;S.wrap=0}
function advance(dt){ // sim time
  let t=S.t+dt;if(t>=G.T){t-=G.T;S.wrap=1}step(t);S.T+=dt;}
function draw(){
  aim();const lg=S.c.legs,A=Math.PI/180,T=S.T,wob=lg*lg*(1-.35*(1-S.c.back))*(Math.sin(T*4.1)+.35*Math.sin(T*6.7+1)),slip=S.c.look+S.c.side*.45+S.c.wide*.5,bal=S.pos==='rest'?.5*Math.sin(T*1.7)+.3*Math.sin(T*2.9):0;
  S.wob=wob*A*5.2;pose(S.t);
  const rest=mode(),r=PADDLE.env(S.stroke,rest,S.t,'r'),l=PADDLE.env(S.stroke,rest,S.t,'l'),un=S.stroke==='one'?(r.p1+r.p2-l.p1-l.p2):0;
  const xc=rest===2?G.X(S.t):-40,sw=S.w,h=(x,z)=>(hgt(x,z,T,S.dist)+S.wv*swell(x,z,xc))*sw;let hy=(h(.8,0)+h(0,0)+h(-.8,0))/3,pi=(h(1,0)-h(-1,0))/2*.8;
  if(S.wv>.5){pi=(h(1.35,0)-h(-1.35,0))/2.7;hy=mix(hy,Math.max(hy,(h(1.35,0)+h(-1.35,0))/2,h(1.6,0)-pi*1.6),.6)}
  const ro=(h(0,.28)-h(0,-.28))/.56*.6;
  boat.position.set(0,hy,0);boat.rotation.set(-(ro)+un*1.5*A+wob*3.4*A+bal*.6*A-S.c.look*4.2*A+S.c.side*2.4*A,-un*(.7+3.6*S.c.wide)*A+wob*.9*A+S.c.look*5.5*A-S.c.side*3.5*A,pi+(S.c.back*2.7-S.c.chin*.9-lg*.25)*A+(S.stroke==='two'?(r.p1-r.rec*.4)*.25*A:0),'YZX');
  WU.uWv.value=WU.uBig.value=S.wv;WU.uXc.value=xc;WU.uT.value=T;WU.uS.value=S.dist;WU.uV.value=clamp(G.U(S.t)/.62,0,1.35);WU.uA.value=sw;WU.uNight.value=pal.night;WU.uSee.value=S.m;WU.uFar.value=clamp(cam.position.z*1.2,-1,1);WU.uTop.value=ss(.25,.45,cam.position.y/orb.r); // looked at from above, the near edge of the water melts away; from the side it stays a clear cut
  sea.visible=sw>.01;surf.material.visible=sw>.01;sand.material.opacity=sw*(1-S.wv);sand.visible=cam.position.y>-DEEP&&S.wv<.98;skirt.visible=S.wv<.5;trail.visible=S.wv<.5;pad.visible=sw<.99&&sand.visible;pad.material.opacity=.17*(1-sw);level.material.opacity=.4*(1-sw);level.visible=sw<.98;
  if(sw>.01){let i=0;WU.uN.value=0;const E=ev.map(e=>{let a=S.t-e.t;if(a<0)a+=G.T;return{e,a}}).sort((a,b)=>a.a-b.a);for(;i<8;i++){const o=E[i],u=WU.uE.value[i];if(o&&o.a<3.2){WU.uN.value=i+1;let d=G.D(S.t)-G.D(o.e.t);if(S.t<o.e.t)d+=G.d[G.N];u.set(o.e.x-d,o.e.z,o.a,o.e.w)}else u.set(0,0,-1,0)}
    ['R','L'].forEach((s,j)=>{const p=boat.localToWorld(hands[s].clone()),e=j?l:r;WU.uH.value[j].set(p.x-.05,p.z,clamp(1-Math.abs(p.y+.02)/.11)*clamp(e.p1+e.p2+(S.c.chin*e.rec)+.12),0)})}
  boardMat.opacity=mix(1,cam.position.y<0?.3:.62,S.m);U.uM.value=S.m;U.uIso.value=S.iso;shorts.visible=S.m<.4;trailMat.opacity=mix(.9,.35,Math.max(S.m,sw*(wrong()?0:.55)));guideMat.opacity=S.m>.5?.3:.75;R.domElement.style.opacity=rest===2&&S.play&&!drag?clamp(Math.min(S.t/.3,(G.T-S.t)/.3)):1; // the loop fade only runs while playing, so a paused wave always shows
  $('view').classList.toggle('wet',S.water);R.render(scene,cam);labels();cue();lungs();drawStrip();if(openMenu==='pKey')drawCurve();bars();
  const pc=Math.round(S.t/G.T*100);if(pc!==S.pc){S.pc=pc;$('strip').setAttribute('aria-valuenow',pc);$('strip').setAttribute('aria-valuetext',$('cue').textContent)}
}
let last=0;
function frame(now){
  requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000||0);last=now;let mv=false;
  const c=S.c,g=(o,k,to,sp)=>{const n=ease(o[k],to,dt,sp);if(n!==o[k]){o[k]=n;mv=true}};
  const to=target();for(const k in to)g(c,k,to[k],5);g(S,'wv',S.pos==='wave'?1:0,6);g(S,'w',S.water?1:0,4);g(S,'m',S.mus?1:0,7);
  for(const k of['th','ph','r'])g(orb,k,goal[k],6);for(const k of['ox','oy'])if(Math.abs(orb[k]-goal[k])>.3){orb[k]+=(goal[k]-orb[k])*(1-Math.exp(-dt*7));mv=true}
  if(cardTick())mv=true;pace(now);
  if(S.play&&!drag){advance(dt*S.rate);mv=true}
  S.dt=dt;sound(dt);if(mv||dirty||calmLabels.moving){dirty=false;draw()}
}

/* ---------- controls ---------- */
let drag=false,openMenu=null,topUsed=false,hintT;
const getSide=()=>wide&&$('sheet').classList.contains('open')?$('sheet').offsetWidth+12:0;
function hint(s){const h=$('hint');h.textContent=s;h.classList.add('on');clearTimeout(hintT);hintT=setTimeout(()=>h.classList.remove('on'),1500)}
const OWNER={pCam:'bView',pSnd:'bSnd',pSpd:'bSlow',pMode:'bMode',pErr:'err',pKey:'bKey'};
// one menu at a time; each opens from its own button and closes back into it
function menu(id,back){if(openMenu===id&&id)id=null;const was=openMenu;openMenu=id;for(const k in OWNER){$(k).classList.toggle('open',k===id);$(OWNER[k]).setAttribute('aria-expanded',k===id)}
  if(id){const e=$(id);if(['pCam','pSnd','pSpd'].includes(id)){const b=$(OWNER[id]).getBoundingClientRect(),w=e.offsetWidth,x=clamp(b.left+b.width/2-w/2,8,VW-w-8);e.style.left=x+'px';e.style.transformOrigin=(b.left+b.width/2-x)+'px -8px'}(e.querySelector('[aria-checked=true]')||e.querySelector('button')).focus({preventScroll:true})}
  if(back&&was)$(OWNER[was]).focus({preventScroll:true});if(was!==id){layout();slotKey='';if(id==='pKey')dirty=true}}
for(const k in OWNER)$(OWNER[k]).addEventListener('click',()=>menu(k));
document.addEventListener('pointerdown',e=>{if(openMenu&&!e.target.closest('.menu')&&!e.target.closest('#'+OWNER[openMenu]))menu(null)},true);
const seg=(id,cur,fn)=>{const el=$(id),bs=[...el.querySelectorAll('[role=radio]')],set=v=>bs.forEach((b,i)=>{const on=b.dataset.v===v;b.setAttribute('aria-checked',on);b.tabIndex=on||(!bs.some(x=>x.dataset.v===v)&&!i)?0:-1});set(cur);
  el.addEventListener('click',e=>{const b=e.target.closest('[role=radio]');if(b){set(b.dataset.v);fn(b.dataset.v,e)}});
  el.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(d){e.preventDefault();e.stopPropagation();const i=(bs.indexOf(document.activeElement)+d+bs.length)%bs.length;set(bs[i].dataset.v);bs[i].focus();fn(bs[i].dataset.v,{key:1})}});return set};
// layout: which contextual pieces show, then re-frame the surfer around them
function layout(){
  const sh=$('sheet').classList.contains('open');root.style.setProperty('--lift',sh&&!wide?$('sheet').offsetHeight+'px':'0px');root.style.setProperty('--side',getSide()+'px');
  $('cz').hidden=sh||openMenu==='pKey'&&!wide;root.style.setProperty('--cz',sh||wide?'0px':'82px');
  root.classList.toggle('bad',wrong()||S.pos==='legs');root.classList.toggle('beside',sh&&wide);$('err').hidden=!wrong();$('adj').hidden=S.pos!=='legs'||openMenu==='pErr'||openMenu==='pMode'&&!wide;reframe()}
function go(p){const was=S.pos;S.pos=p;cueK='';if(wrong()){S.err=p;const bs=[...$('pErr').children],i=bs.findIndex(b=>b.dataset.v===p);$('errN').textContent=bs[i].textContent;$('errC').textContent=i+1+' of 7'}
  if(p==='wave'&&!S.water){S.water=true;$('bWater').setAttribute('aria-pressed',true)}if(p==='wave')S.t=0;
  plan();if(p==='wave'){S.manual=false;S.view='wave';setCam('wave')}else if(was==='wave'&&S.view==='wave'&&!S.manual){S.view='front';setCam('front')}
  layout();sheet();adjust();pokeCard()}
seg('sStroke','two',v=>{S.stroke=v;plan();sheet();pokeCard()});
const setMode=seg('pMode','good',(v,e)=>{go(v==='mist'?S.err:v);if(!e.key){if(v==='mist'){openMenu=null;$('pMode').classList.remove('open');$('bMode').setAttribute('aria-expanded',false);menu('pErr')}else menu(null,true)}});
seg('pErr','legs',(v,e)=>{go(v);if(!e.key)menu(null,true)});
const setCam=seg('sCam','front',(v,e)=>{goView(v);if(!e.key)menu(null,true)});
$('bFit').addEventListener('click',()=>{goView(S.view,true);hint('Framing restored');menu(null,true)});
const RN={'.25':'¼×','.5':'½×','1':'1×','1.5':'1.5×','2':'2×'};seg('pSpd','1',(v,e)=>{S.rate=+v;$('needle').style.transform=`rotate(${{'.25':-64,'.5':-36,'1':0,'1.5':36,'2':64}[v]}deg)`;$('bSlow').setAttribute('aria-label','Speed, '+RN[v]);$('bSlow').title='Speed, '+RN[v];hint('Speed '+RN[v]);if(!e.key)menu(null,true)});
function adjust(){const v=S.lift,d=Math.round(v*90);$('liftV').textContent=d<2?'½ inch':d+'°';$('liftR').setAttribute('aria-valuetext',d<2?'half an inch':d+' degrees');$('liftN').textContent=d<2?'Low feet. The board stays quiet':d<40?'A little rocking':'Higher feet, more rocking';$('posV').textContent=S.scoot?'right spot':'too far back';$('scoot').textContent=S.scoot?'Slide back':'Scoot up'}
$('scoot').addEventListener('click',()=>{S.scoot=!S.scoot;plan();sheet();adjust();pokeCard()});
$('liftR').addEventListener('input',e=>{S.lift=e.target.value/100;adjust();plan()});
const press=(id,k,name,fn)=>$(id).addEventListener('click',()=>{S[k]=!S[k];fn&&fn();$(id).setAttribute('aria-pressed',S[k]);hint(name+(S[k]?' on':' off'));dirty=true});
press('bWater','water','Water',()=>{if(!S.water&&S.pos==='wave')S.water=true});press('bMus','mus','Muscles',()=>{S.iso=0;slotKey='';if(S.mus)tab='mus'});
const ICON={a:'M7 5h3.500v14H7zM13.500 5H17v14h-3.500z',b:'M8 4.500v15l12-7.500z'};
function playing(on){S.play=on;const p=$('play');p.setAttribute('aria-label',on?'Pause':'Play');p.title=on?'Pause':'Play';p.querySelector('path').setAttribute('d',on?ICON.a:ICON.b);if(on&&!card.pin&&performance.now()>card.until)card.off=false;dirty=true}
$('play').addEventListener('click',()=>playing(!S.play));
// opening the sound menu makes no sound; only the switches do
{const pop=$('pSnd'),paint=()=>{const any=Object.values(S.snd).some(Boolean);$('bSnd').setAttribute('aria-pressed',any);pop.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',S.snd[x.dataset.k]));dirty=true};
 pop.addEventListener('click',e=>{const x=e.target.closest('button');if(!x)return;startSound();const k=x.dataset.k;S.snd[k]=!S.snd[k];if(k==='water'&&S.snd.water&&!S.water)$('bWater').click();snd.n=0;paint()});
 document.addEventListener('visibilitychange',()=>{if(snd.cx)document.hidden?snd.cx.suspend():snd.cx.resume()})}
// header: tap the handle to tuck the tools away or bring them back
function tools(on){$('top').classList.toggle('shut',!on);$('grip').setAttribute('aria-expanded',on);$('grip').setAttribute('aria-label',on?'Hide the tools':'Show the tools');if(!on&&['pCam','pSnd','pSpd'].includes(openMenu))menu(null);reframe()}
$('grip').addEventListener('click',()=>{topUsed=true;tools($('top').classList.contains('shut'))});$('bar').addEventListener('pointerdown',()=>topUsed=true);$('bar').addEventListener('focusin',()=>topUsed=true);
$('bCard').addEventListener('click',()=>{if(card.on){card.pin=false;card.until=0;card.off=true}else{card.pin=true;card.off=false;cueK=''}dirty=true});$('card').addEventListener('click',()=>{card.pin=false;card.until=0;card.off=true});
$('bSide').addEventListener('click',()=>{const on=root.classList.toggle('vr');$('bSide').textContent=on?'Put the bar back at the bottom':'Try the bar on the left side';menu(null);layout()});
{const go=e=>{const b=strip.getBoundingClientRect(),u=vr()?(e.clientY-b.top-5)/(b.height-10):(e.clientX-b.left-5)/(b.width-10),t=clamp(u,0,.9995)*G.T;S.T+=t-S.t;step(t);cueAt=0;dirty=true};
 strip.addEventListener('pointerdown',e=>{drag=true;strip.setPointerCapture(e.pointerId);card.off=false;playing(false);go(e)});strip.addEventListener('pointermove',e=>drag&&go(e));for(const n of['pointerup','pointercancel'])strip.addEventListener(n,()=>drag=false);
 strip.addEventListener('keydown',e=>{const d={ArrowRight:.1,ArrowLeft:-.1,ArrowDown:.1,ArrowUp:-.1}[e.key];if(d){e.preventDefault();card.off=false;playing(false);const t=clamp(S.t+d,0,G.T*.9995);S.T+=t-S.t;step(t);dirty=true}})}
addEventListener('keydown',e=>{if(e.key===' '&&!/BUTTON|INPUT/.test(document.activeElement.tagName)){e.preventDefault();playing(!S.play)}if(e.key==='Escape'){if(openMenu)menu(null,true);else if($('sheet').classList.contains('open'))show(false)}});

/* ---------- coach notes: sits beside the simulator, never on top of it ---------- */
let tab='coach';const setTab=seg('sTab','coach',v=>{tab=v;sheet();$('scroll').scrollTop=0});let barEls=[];
function sheet(){
  const el=$('scroll'),n=o=>`<h2>${o.h}</h2><h3>What is happening</h3><p>${o.a}</p><h3>What to do</h3><p>${o.b}</p>${o.c?`<h3>Worth knowing</h3><p>${o.c}</p>`:''}`;barEls=[];
  $('keyT').textContent=Good?`The thin line on top is good form. The thick line is this one, about ${G.loss}% slower.`:'The bar follows one full loop. Drag along it to stop at any moment.';
  if(tab==='coach')el.innerHTML=n(COPY.pos[S.pos])+n(COPY.stroke[S.stroke])+(wrong()?`<p style="margin-top:12px;color:var(--mute)">About ${G.loss}% slower than good form. This is a simulation estimate, not a measurement. Teal path is good form, red is this one.</p>`:'');
  else if(tab==='mus'){el.innerHTML='<h2>Muscles at work</h2><p>Bars show estimated effort at this moment. Tap one to see it alone.</p>'+COPY.mus.map(m=>`<button class="mus" data-i="${m[0]}" aria-pressed="${S.iso===m[0]}"><b>${m[1]}</b><u><i></i></u><span>${m[2]} Connects: ${m[3]}.</span></button>`).join('');
    barEls=[...el.querySelectorAll('.mus')].map(b=>[+b.dataset.i,b.querySelector('u i')]);
    el.querySelectorAll('.mus').forEach(b=>b.addEventListener('click',()=>{const i=+b.dataset.i;S.iso=S.iso===i?0:i;S.mus=true;$('bMus').setAttribute('aria-pressed',true);slotKey='';el.querySelectorAll('.mus').forEach(o=>o.setAttribute('aria-pressed',+o.dataset.i===S.iso));if(S.iso)goView([2,13].includes(S.iso)?'under':[15,14,6].includes(S.iso)?'front':'over');dirty=true}))}
  else{el.innerHTML=COPY.about+'<div class="row"><button class="btn" id="bDay"></button></div><p style="margin-top:14px;color:var(--mute)">Version 1.3, Phase 03A preview</p>';const b=$('bDay'),nm=()=>b.textContent=dark()?'Switch to day':'Switch to night';nm();b.addEventListener('click',()=>{root.dataset.theme=dark()?'light':'dark';store.set('theme',root.dataset.theme);theme();nm()})}
}
function bars(){if(!$('sheet').classList.contains('open'))return;for(const[i,e]of barEls)e.style.transform=`scaleX(${Math.max(act[i*2],act[i*2+1]).toFixed(2)})`}
function show(on){menu(null);$('sheet').classList.toggle('open',on);$('sheet').style.transform='';$('bNotes').setAttribute('aria-expanded',on);if(on){setTab(tab);sheet()}layout();(on?$('bShut'):$('top').classList.contains('shut')?$('grip'):$('bNotes')).focus({preventScroll:true})}
$('bNotes').addEventListener('click',()=>show(!$('sheet').classList.contains('open')));$('bShut').addEventListener('click',()=>show(false));
{let y0=null;const g=$('grab'),s=$('sheet');g.addEventListener('pointerdown',e=>{if(!wide)y0=e.clientY});addEventListener('pointermove',e=>{if(y0!==null){const d=Math.max(0,e.clientY-y0);if(d>6){s.style.transition='none';s.style.transform=`translateY(${d}px)`}}});addEventListener('pointerup',e=>{if(y0===null)return;const d=e.clientY-y0;y0=null;s.style.transition='';s.style.transform='';if(d>90)show(false)})}

function theme(){pal={ink:css('ink'),mute:css('mute'),hot:css('hot'),dock:css('dock'),night:dark()?1:0};ramp();hemi.intensity=dark()?.5:.72;sun.intensity=dark()?1.4:1.7;R.toneMappingExposure=dark()?.86:.9;dirty=true}
new MutationObserver(theme).observe(root,{attributes:true,attributeFilter:['data-theme']});matchMedia('(prefers-color-scheme:dark)').addEventListener('change',theme);
theme();plan();size(true);if(!S.play)playing(false);pokeCard();addEventListener('resize',()=>size());document.fonts&&document.fonts.ready.then(()=>size());
$('wait').remove();if(!matchMedia('(prefers-reduced-motion:reduce)').matches)setTimeout(()=>{if(!topUsed&&!openMenu)tools(false)},7000);
window.__spt={S,go,G:()=>G,boat,hgt,swell,sound,snd,orb,goal,goView,draw,plan,advance,pose,P,IX,Q,hands,elbows,lowest,touch,frameNow,tags,cam,LU,R,setT(t){S.T+=t-S.t;step(t);S.c=target();S.wv=S.pos==='wave'?1:0;S.w=S.water?1:0;S.m=S.mus?1:0;frameNow();Object.assign(orb,goal);S.dt=9;draw();draw();cardTick()}};
if(!window.__still)requestAnimationFrame(frame);
}
