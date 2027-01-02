// A few small reef fish under the surfer. They mostly hold their place over the reef, so the board glides past them.
// They dart away from a hand, keep clear of the board and the sand, and now and then one swims along for a while.
// They are meant to be found, not expected: the water starts empty, and they turn up by chance, never the same way twice.
const REEF=(()=>{
  const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t;
  let seed=1+Math.floor(Math.random()*2e9);const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647},R=(a,b)=>a+(b-a)*rnd();
  // body outline from nose to tail: [place along the body, half height, half width]. fin: how far the back and belly fins stand out
  const KIND={
    manini:{len:.17,out:[[0,.012,.008],[.05,.06,.03],[.14,.125,.056],[.28,.19,.074],[.44,.205,.076],[.58,.17,.062],[.70,.095,.038],[.79,.040,.016]],fin:[[.24,.02],[.36,.065],[.6,.075],[.72,.05],[.77,.004]],fork:.05,tall:.17},
    lauipala:{len:.19,out:[[0,.012,.010],[.07,.045,.024],[.15,.13,.046],[.28,.215,.062],[.44,.24,.062],[.58,.20,.052],[.70,.11,.034],[.79,.045,.014]],fin:[[.20,.02],[.30,.11],[.55,.16],[.70,.16],[.78,.01]],fork:.02,tall:.16},
    kihikihi:{len:.205,out:[[0,.012,.010],[.07,.032,.020],[.14,.10,.036],[.25,.225,.052],[.40,.285,.058],[.56,.255,.050],[.69,.14,.034],[.78,.050,.014]],fin:[[.24,.02],[.34,.13],[.55,.15],[.70,.14],[.77,.01]],fork:.015,tall:.15,flag:true}};
  const curve=(P,n)=>{const o=[];for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)];for(let j=0;j<n;j++){const t=j/n,t2=t*t,t3=t2*t;o.push(b.map((_,q)=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t2+(3*b[q]-a[q]-3*c[q]+d[q])*t3)))}}o.push(P[P.length-1]);return o};
  for(const k in KIND){const q=KIND[k];q.out=curve(q.out,3).map(a=>[a[0],Math.max(.004,a[1]),Math.max(.004,a[2])]);q.fin=curve(q.fin,4).map(a=>[a[0],Math.max(.002,a[1])])}
  function shape(k){const p=[],ix=[],part=[],N=12,M=k.out.length,add=(x,y,z,w=0)=>{p.push(x,y,z);part.push(w);return p.length/3-1};
    for(const[t,h,w]of k.out)for(let j=0;j<N;j++){const a=j/N*Math.PI*2,c=Math.cos(a),s=Math.sin(a);add(.5-t,h*c,w*Math.sign(s)*Math.pow(Math.abs(s),.8))}
    for(let i=0;i<M-1;i++)for(let j=0;j<N;j++){const a=i*N+j,b=i*N+(j+1)%N;ix.push(a,a+N,b,b,a+N,b+N)}
    const hAt=t=>{let i=0;while(i<M-2&&k.out[i+1][0]<t)i++;const a=k.out[i],b=k.out[i+1];return lerp(a[1],b[1],clamp((t-a[0])/(b[0]-a[0])))};
    for(const sgn of[1,-1]){let q=null;for(const[t,f]of k.fin){if(sgn<0&&t<.3)continue;const h=hAt(t)*.94,a=add(.5-t,sgn*h,0),b=add(.5-t-f*.35,sgn*(h+f),0,1);if(q)ix.push(q[0],a,q[1],q[1],a,b);q=[a,b]}}
    if(k.flag){let q=null;for(const[t,y,w]of curve([[.30,.34,.07],[.40,.50,.042],[.58,.64,.024],[.84,.72,.012],[1.15,.72,.002]],4)){const a=add(.5-t,y-w,0,1),b=add(.5-t,y+w*.3,0,1);if(q)ix.push(q[0],a,q[1],q[1],a,b);q=[a,b]}}
    {let q=null;for(let i=0;i<=8;i++){const v=i/4-1,a=add(-.272,v*.040,0,1),b=add(-.5+k.fork*(1-v*v)+.012*Math.pow(Math.abs(v),6),v*k.tall,0,1);if(q)ix.push(q[0],q[1],a,a,q[1],b);q=[a,b]}}
    for(const s of[1,-1]){const w=.050*s,o=add(.185,-.030,w,2);let q=null;for(let i=0;i<=6;i++){const a=-.25-i/6*1.35,r=.115*(.72+.28*Math.sin(i/6*Math.PI)),b=add(.185-Math.cos(a)*r,-.030+Math.sin(a)*r*.62,w+r*.62*s,2);if(q!==null)ix.push(o,q,b);q=b}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('part',new THREE.Float32BufferAttribute(part,1));g.setIndex(ix);g.computeVertexNormals();return g}
  // color by place on the body: x runs from .5 at the nose to -.5 at the tail
  const PAINT={
    manini:`c=mix(vec3(.50,.58,.36),vec3(.74,.76,.62),smoothstep(.06,-.14,p.y));float s=0.;for(int i=0;i<6;i++){float a=.335-float(i)*.118;s=max(s,1.-smoothstep(.009,.016,abs(p.x-a+p.y*p.y*.35)));}c=mix(c,vec3(.03,.035,.03),s*step(-.285,p.x));if(w>.5)c=mix(c,vec3(.55,.60,.44),.5);`,
    lauipala:`c=mix(vec3(.90,.50,.0),vec3(.96,.66,.005),smoothstep(-.2,.2,p.y));c=mix(c,vec3(1.,.40,.0),.75*uUp);if(w>.5)c*=.94;c=mix(c,vec3(1.,.97,.85),(1.-smoothstep(.004,.012,abs(p.y)))*step(-.27,p.x)*step(p.x,-.20));`,
    kihikihi:`c=mix(vec3(.93,.90,.72),vec3(.95,.76,.14),smoothstep(.02,-.18,p.x));float b1=smoothstep(.30,.285,p.x)*smoothstep(.095,.11,p.x),b2=smoothstep(-.135,-.15,p.x)*smoothstep(-.245,-.23,p.x);bool flag=w>.5&&p.y>.33+.5*max(0.,p.x);if(!flag)c=mix(c,vec3(.02,.02,.025),max(b1,b2));else c=vec3(.95,.93,.85);if(p.x<-.275&&!flag)c=mix(vec3(.02,.02,.025),vec3(.85,.87,.8),smoothstep(-.475,-.49,p.x));c=mix(c,vec3(.95,.52,.08),smoothstep(.022,.014,abs(p.y-.018))*step(.385,p.x)*step(p.x,.45));`};
  const group=new THREE.Group(),sets={},all=[],U={uDim:{value:0},uUp:{value:1},uDark:{value:0}};
  for(const[name,n]of[['manini',6],['lauipala',4],['kihikihi',2]]){const k=KIND[name],g=shape(k),st=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);st.setUsage(THREE.DynamicDrawUsage);g.setAttribute('sw',st);
    const mat=new THREE.MeshStandardMaterial({roughness:.5,side:THREE.DoubleSide});
    // sw: beat, how wide it swims, turn, how solid it is
    const swim=`vec3 transformed=position;vF=position;vW=part;vA=sw.w;{float b=.5-position.x;transformed.z+=sw.y*sin(sw.x-b*4.6)*(.012+.14*b*b)+sw.z*b*b*.22;if(part>1.5){float f=.45+.55*sin(sw.x*.55+1.);transformed.z+=sign(position.z)*(abs(position.z)-.052)*(f*.9-.35);}}`;
    mat.onBeforeCompile=s=>{Object.assign(s.uniforms,U);Object.assign(s.uniforms,api.water.uniforms);s.vertexShader='attribute vec4 sw;attribute float part;varying vec3 vF;varying float vW,vA;varying vec3 vO;\n'+s.vertexShader.replace('#include <begin_vertex>',swim).replace('#include <project_vertex>','#include <project_vertex>\nvO=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;');
      s.fragmentShader=api.water.fade+'uniform float uDim,uUp,uDark;varying vec3 vF;varying float vW,vA;varying vec3 vO;\n'+s.fragmentShader.replace('#include <map_fragment>',`float dd=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));float op=vA*open(vO.xz);if(cameraPosition.y<vO.y-.02){vec3 w=mix(cameraPosition,vO,clamp(-cameraPosition.y/(vO.y-cameraPosition.y),0.,9.));op*=smoothstep(.25,.75,open(w.xz));}if(vW>1.5)op*=.62;if(dd>op||op<.02)discard;
        {vec3 p=vF,c;float w=vW;${PAINT[name]}float e=length((p.xy-vec2(${name==='kihikihi'?'.345,.045':name==='lauipala'?'.335,.055':'.375,.045'}))*vec2(1.,1.));if(w<.5){c=mix(c,vec3(.92,.90,.78),smoothstep(.028,.022,e)*.8);c=mix(c,vec3(.01),smoothstep(.020,.015,e));}diffuseColor.rgb=c*mix(vec3(1.),vec3(.62,.90,.98),uDim);}`).replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*(.16+.34*uUp)*(1.-.88*uDark);')};
    mat.customProgramCacheKey=()=>'fish'+name;
    const m=new THREE.InstancedMesh(g,mat,n);m.frustumCulled=false;m.castShadow=true;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);group.add(m);sets[name]={m,st};
    for(let i=0;i<n;i++)all.push({name,i,len:k.len*R(.88,1.12),p:new THREE.Vector3(),v:new THREE.Vector3(),head:new THREE.Vector3(1,0,0),q:new THREE.Quaternion(),roll:0,turn:0,beat:R(0,6),amp:.5,solid:0,wait:0,away:0,calm:0,along:0,slot:new THREE.Vector3(),drift:R(0,9),hush:0,ease:1,cross:0})}
  const EDGE=3.7,SIDE=1.75,FLOOR=-.70,lastH=[new THREE.Vector3(),new THREE.Vector3()],want=new THREE.Vector3(),d=new THREE.Vector3(),a=new THREE.Vector3(),mtx=new THREE.Matrix4(),sc=new THREE.Vector3(),Y=new THREE.Vector3(0,1,0),side=new THREE.Vector3(),up=new THREE.Vector3(),q=new THREE.Quaternion();
  const AWAY=1e9;all.forEach(f=>{f.wait=AWAY});
  const enter=(f,x,y,z)=>{f.p.set(x,y,z);f.v.set(0,0,0);f.head.set(rnd()<.5?1:-1,0,R(-.6,.6)).normalize();f.solid=0;f.wait=0;f.along=f.away=f.cross=0;f.hush=R(1,5);f.calm=0};
  // one meeting: who comes, how many, and from where
  function visit(){const free=n=>all.filter(f=>f.name===n&&f.wait===AWAY),r=rnd();let who;
    if(r<.34)who=free(['manini','manini','lauipala','lauipala','kihikihi'][Math.floor(rnd()*5)]).slice(0,1);
    else if(r<.56)who=free(rnd()<.5?'manini':'lauipala').slice(0,2);
    else if(r<.82)who=free('manini').slice(0,Math.floor(R(3,6.99)));
    else if(r<.92)who=free('kihikihi').slice(0,2);
    else who=[...free('lauipala').slice(0,Math.floor(R(2,4.99))),...free('manini').slice(0,Math.floor(R(1,4.99)))];
    const s=rnd()<.5?-1:1,y=R(-.60,-.26),z=s*R(.35,1.35),w=rnd(),way=w<.62?'ahead':w<.85?'side':'behind';
    who.forEach((f,i)=>{const o=()=>R(-.28,.28)*Math.min(1,i);
      if(way==='ahead')enter(f,EDGE-i*R(.05,.22),clamp(y+o()*.5,FLOOR,-.2),clamp(z+o(),-SIDE,SIDE));
      else if(way==='side'){enter(f,R(.2,2.2)+o(),clamp(y+o()*.5,FLOOR,-.2),s*(SIDE-.02));f.cross=R(2.5,5);f.head.set(.5,0,-s).normalize()}
      else{enter(f,-EDGE+1,clamp(y+o()*.5,FLOOR,-.2),clamp(s*R(.8,1.3)+o(),-SIDE,SIDE));f.along=R(6,12);f.slot.set(R(-.4,1.4),y,f.p.z);f.head.set(1,0,0)}});
    log.visits++;return who.length}
  let next=R(9,30);
  let riding=0,started=false;const log={darts:0,rides:0,visits:0};
  // one small step. flow: how fast the reef slides back under the board. hands: world places. ceil: just under the surface
  function tick(dt,flow,hands,ceil,board){
    next-=dt;if(next<0){visit();next=rnd()<.15?R(3,9):R(24,70)} // mostly a good wait, now and then another right behind
    riding=0;for(const f of all)if(f.along>0)riding++;
    for(const f of all){
      if(f.wait>0)continue;
      f.drift+=dt;f.hush-=dt;f.calm-=dt;f.away-=dt;
      // what it would like to do: hover and wander over the reef, or keep pace with the board
      if(f.along>0){f.along-=dt;want.copy(f.slot).sub(f.p).multiplyScalar(.9);want.x+=.10*Math.sin(f.drift*.7);want.clampLength(0,.8);if(f.along<=0){f.hush=R(8,16);f.v.z+=Math.sign(f.p.z)*.25}}
      else{if(f.cross>0)f.cross-=dt;want.set(-flow*(f.cross>0?.45:1)+.10*Math.sin(f.drift*.31+f.i*2.1),.030*Math.sin(f.drift*.5+f.i),.11*Math.sin(f.drift*.23+f.i*1.7)-(f.cross>0?Math.sign(f.p.z)*.34:0));
        if(f.hush<0&&riding<2&&f.p.x>-.2&&f.p.x<2.2&&flow>.15){f.hush=R(6,12);if(rnd()<.2){f.along=R(7,13);riding++;log.rides++;f.slot.set(R(-.5,1.5),R(-.48,-.28),Math.sign(f.p.z||1)*R(.85,1.25))}}}
      // others: a little room, and the same kind keeps loosely together
      for(const o of all){if(o===f||o.wait>0)continue;d.copy(f.p).sub(o.p);const r=d.length()||.01;if(r<.34)want.addScaledVector(d,(.34-r)*5/r);else if(o.name===f.name&&r<1.3&&f.along<=0)want.addScaledVector(d,-.05/r)}
      // the board and the body above: pass underneath, not through
      const bx=clamp((f.p.x-board.tail)/.5)*clamp((board.nose-f.p.x)/.3),near=clamp(1-Math.abs(f.p.z)/.55)*bx;if(near>0&&f.p.y>-.34)want.y-=near*(f.p.y+.34)*3.2;
      // hands: ease off early, and dart if one comes close
      for(let j=0;j<2;j++){const h=hands[j];if(h.p.y>.06)continue;d.copy(f.p).sub(h.p);const r=d.length()||.01,sp=h.s;
        if(r<.85)want.addScaledVector(d,(.85-r)*(.5+.5*Math.min(sp,2))/r);
        if(r<.34+.13*Math.min(sp,1.6)&&f.calm<0){f.calm=.9;f.away=R(.28,.42);f.along=0;f.hush=R(5,10);log.darts++;a.copy(d).multiplyScalar(1/r);a.y=a.y*.3-.18;a.z+=Math.sign(f.p.z||h.p.z)*.7;a.x-=.15;a.normalize();f.dart=a.clone().multiplyScalar(R(1.5,2.0))}}
      let grip=2.4;if(f.away>0){want.copy(f.dart);grip=15}
      // stay in the water, off the sand, inside the scene
      const top=ceil-.05;if(f.p.y>top)want.y-=(f.p.y-top)*6;if(f.p.y<FLOOR+.06)want.y+=(FLOOR+.06-f.p.y)*6;if(Math.abs(f.p.z)>SIDE-.35)want.z-=Math.sign(f.p.z)*(Math.abs(f.p.z)-SIDE+.35)*3;if(f.p.x>EDGE-1)want.x-=.1;
      const e=1-Math.exp(-dt*grip);f.v.lerp(want,e);f.p.addScaledVector(f.v,dt);f.p.y=clamp(f.p.y,FLOOR,ceil);f.p.z=clamp(f.p.z,-SIDE,SIDE);f.p.x=Math.min(f.p.x,EDGE);
      // it faces the way it swims through the water, which is not the way it drifts past the board
      d.copy(f.v);d.x+=flow;const s=d.length();d.y*=.6;if(s>.04){d.normalize();const was=Math.atan2(f.head.z,f.head.x),now=Math.atan2(d.z,d.x);let t=now-was;t=Math.atan2(Math.sin(t),Math.cos(t));const rate=f.away>0?16:1.2+3*clamp(s/.5),st=clamp(t*(1-Math.exp(-dt*rate)),-11*dt,11*dt),ang=was+st,py=lerp(f.head.y,clamp(d.y,-.5,.5),1-Math.exp(-dt*4)),c=Math.sqrt(1-py*py);f.head.set(Math.cos(ang)*c,py,Math.sin(ang)*c);const tr=clamp(st/Math.max(dt,1e-3)*.22,-1,1);f.turn+=(tr-f.turn)*(1-Math.exp(-dt*8))}
      else f.turn*=Math.exp(-dt*4);
      f.ease+=((f.away>0?0:1)-f.ease)*(1-Math.exp(-dt*3));const beat=3.2+s*15;f.beat+=beat*dt;f.amp+=((.35+.75*clamp(s/.9))-f.amp)*(1-Math.exp(-dt*6));
      const gone=f.p.x<-EDGE+.8;f.solid=clamp(f.solid+(gone?-1:1)*dt*.9);if(gone&&f.solid<=0||f.p.x<-EDGE-.4)f.wait=AWAY}
  }
  const H=[{p:new THREE.Vector3(),s:0},{p:new THREE.Vector3(),s:0}];
  const api={group,all,log,
    // for the checks: a fixed roll of the dice, and everyone out at once
    deal(n){seed=n;next=R(9,30);log.visits=0;all.forEach(f=>{f.wait=AWAY})},gather(){all.forEach(f=>{enter(f,R(-2.4,2.9),R(-.6,-.28),(rnd()<.5?-1:1)*R(.35,1.4));f.solid=1})},water:{fade:'float open(vec2 p){return 1.;}',uniforms:{}},
    // dt: seconds of paddling since the last picture. strength: how much water there is, 0 to 1
    update(dt,flow,hands,ceil,board,strength,dim,above,night){
      U.uDim.value=dim*(1-.6*above);U.uUp.value=above;U.uDark.value=night;group.visible=strength>.02;if(!group.visible)return;
      const live=dt>0&&dt<1;if(live){const n=Math.ceil(dt/.034);for(let j=0;j<2;j++){const v=started?lastH[j].distanceTo(hands[j])/dt:0;H[j].s+=(Math.min(v,3)-H[j].s)*.5}
        for(let k=1;k<=n;k++){for(let j=0;j<2;j++)H[j].p.copy(lastH[j]).lerp(hands[j],started?k/n:1);tick(dt/n,flow,H,ceil,board)}}
      for(let j=0;j<2;j++)lastH[j].copy(hands[j]);started=true;
      for(const f of all){const S=sets[f.name];side.crossVectors(f.head,Y).normalize();up.crossVectors(side,f.head);mtx.makeBasis(f.head,up,side);f.q.setFromRotationMatrix(mtx);q.setFromAxisAngle(sc.set(1,0,0),f.turn*.45+.5*Math.sin(f.drift*.43+f.i*2.6)*f.ease);f.q.multiply(q);
        const on=f.wait>0?0:f.solid*strength;mtx.compose(f.p,f.q,sc.setScalar(on>0?f.len:0));S.m.setMatrixAt(f.i,mtx);S.st.setXYZW(f.i,f.beat%(Math.PI*40),f.amp,f.turn,on)}
      for(const k in sets){sets[k].m.instanceMatrix.needsUpdate=true;sets[k].st.needsUpdate=true}}};return api;
})();
