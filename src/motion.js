// Motion model for the paddle. Everything here is a pure function of loop time, so pausing and
// scrubbing always show exactly the same moment. Units: metres and seconds.
// Board frame: x toward the nose, y up (0 = waterline), z toward the surfer's right hand.
(() => {
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x, mix=(a,b,t)=>a+(b-a)*t, ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const bump=(a,b,c,d,x)=>ss(a,b,x)*(1-ss(c,d,x));

// Smooth curve through keys. Two equal keys in a row are a hold and really stop; everywhere else
// the hand keeps moving. loop=true joins the end to the start so there is no pause at the wrap.
function track(ts,vs,loop){
  const n=ts.length,k=vs[0].length,m=vs.map(()=>new Array(k).fill(0)),T=ts[n-1]-ts[0];
  const same=(a,b)=>a.every((x,i)=>Math.abs(x-b[i])<1e-9);
  for(let i=0;i<n;i++){
    let p=i-1,q=i+1,tp=ts[p],tq=ts[q];
    if(i===0){if(!loop)continue;p=n-2;tp=ts[p]-T}
    if(i===n-1){if(!loop)continue;q=1;tq=ts[1]+T}
    if(same(vs[i],vs[p])||same(vs[i],vs[q]))continue;
    const h0=ts[i]-tp,h1=tq-ts[i];
    for(let j=0;j<k;j++){const d0=(vs[i][j]-vs[p][j])/h0,d1=(vs[q][j]-vs[i][j])/h1;m[i][j]=(d0*h1+d1*h0)/(h0+h1)}
  }
  return t=>{
    if(t<=ts[0])return vs[0].slice(); if(t>=ts[n-1])return vs[n-1].slice();
    let i=0;while(t>ts[i+1])i++;
    const h=ts[i+1]-ts[i],u=(t-ts[i])/h,u2=u*u,u3=u2*u,o=[];
    for(let j=0;j<k;j++)o.push((2*u3-3*u2+1)*vs[i][j]+(u3-2*u2+u)*h*m[i][j]+(3*u2-2*u3)*vs[i+1][j]+(u3-u2)*h*m[i+1][j]);
    return o;
  };
}
// key = wrist [x from shoulder, y above water, z out from the stringer], elbow direction, finger direction, palm direction
const K=(x,y,z,p,f,n)=>[x,y,z,...p,...f,...n];
const FRONT0=K(.535,.085,.405,[-.1,.9,.7],[1,-.1,.03],[0,-1,0]),
      FRONT =K(.575,.03,.345,[0,.8,.9],[1,-.16,0],[-.1,-1,0]),
      ENTRY =K(.505,-.055,.345,[.05,.85,1],[.93,-.36,0],[-.36,-.93,0]),
      CATCH =K(.36,-.165,.365,[.12,.8,1],[.45,-.9,0],[-.9,-.45,0]),
      MID1  =K(.10,-.205,.365,[.05,.7,1],[.1,-1,0],[-1,-.1,0]),
      MID2  =K(-.17,-.185,.36,[-.1,.7,1],[-.2,-1,0],[-1,.2,0]),
      PUSH  =K(-.425,-.085,.335,[-.15,.8,.9],[-.75,-.66,0],[-.66,.75,0]),
      BACK  =K(-.545,.022,.295,[-.2,1,.7],[-1,-.18,.02],[-.18,1,0]),
      FLIP  =K(-.475,.065,.39,[-.25,1,.5],[-.92,-.1,.38],[-.25,-.1,-.95]);
// The return, drawn as an arc around the shoulder so the arm stays long and easy: wide and low, like big wings.
const arc=(deg,r,y,p,n)=>{const a=deg*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return K(r*c,y,.205+r*s,p,[c,-.12,s],n)};
const WING=[arc(131,.50,.115,[-.3,1,.3],[-.12,-.8,-.55]),arc(98,.50,.155,[-.3,1,.25],[-.05,-1,-.1]),arc(66,.51,.16,[-.25,1,.35],[0,-1,0]),arc(38,.535,.125,[-.15,1,.5],[0,-1,0])];
// single-arm return: elbow leads, forearm hangs loose under it, hand just clears the water
const CRAWL=[K(-.29,.115,.475,[-.45,1,.35],[-.55,-.45,.7],[-.4,-.75,-.45]),K(-.02,.145,.555,[-.45,1,.35],[.25,-.45,.85],[-.1,-1,-.1]),K(.23,.145,.525,[-.35,1,.5],[.8,-.35,.5],[-.1,-1,0])];
const REST=K(.335,.075,.09,[-.12,-.85,.8],[.8,-.03,-.6],[0,-1,0]), RESTVIA=K(.0,.17,.52,[-.3,1,.3],[.3,0,1],[0,-1,0]), RESTUP=K(.36,.12,.27,[0,.4,1],[1,0,-.1],[0,-1,0]);

const two=track([0,.55,.85,1.08,1.32,1.54,1.74,1.95,2.45,2.70,2.93,3.13,3.33,3.52,3.7],[FRONT0,FRONT,ENTRY,CATCH,MID1,MID2,PUSH,BACK,BACK,FLIP,...WING,FRONT0],true);
const one=track([0,.10,.19,.27,.35,.43,.50,.575,.645,.735,.835,.925,1],[FRONT0,FRONT,ENTRY,CATCH,MID1,MID2,PUSH,BACK,FLIP,...CRAWL,FRONT0],true);
const crawl=track([0,.55,.85,1.08,1.32,1.54,1.74,1.95,2.45,2.70,3.0,3.3,3.52,3.7],[FRONT0,FRONT,ENTRY,CATCH,MID1,MID2,PUSH,BACK,BACK,FLIP,...CRAWL,FRONT0],true);
const READY=K(-.06,.065,.245,[-.7,1,.35],[1,-.065,-.05],[-.065,-1,0]);   // hands flat by the chest, ready to stand
const T2=3.7, C1=3.1, GLIDE=2.4, RESTT=5.6, RIDE=4.8;
// mode: 0 paddle paddle glide, 1 rest, 2 paddle for a wave
// For a wave the strokes start easy and build. Table turns loop time into stroke time.
const PACE=[0];for(let i=1;i<=900;i++){const t=i*.02;PACE.push(PACE[i-1]+.02*(1+.62*ss(4.2,8.2,t)))}
const paced=t=>{const x=clamp(t/.02,0,899),i=x|0;return mix(PACE[i],PACE[i+1],x-i)};
const unpace=m=>{let i=0;while(PACE[i]<m)i++;return (i-1+(m-PACE[i-1])/(PACE[i]-PACE[i-1]))*.02};
const WM={two:3*T2+2.2,one:4*C1}, WH={two:unpace(WM.two),one:unpace(WM.one)};WH.fol=WH.two;

// Small bumps coming at you, one crest every P seconds, L metres apart. CT is when the first crest is under the chest.
const BUMP={H:.29,w:1.65,L:36,P:9,CT:4.3};
function bumpAt(x,xc){const L=BUMP.L,d=((x-xc+L/2)%L+L)%L-L/2;return BUMP.H*Math.exp(-d*d/(BUMP.w*BUMP.w))}
const crest=t=>{const L=BUMP.L,x=(BUMP.CT-t)/BUMP.P*L;return ((x+L/2)%L+L)%L-L/2}; // where the nearest crest is, metres ahead of the chest

// A stroke is played through its own clock. The plain one runs at even pace. The long one reaches further into the
// hold: a slow deep pull, hands left at the back while the board runs, then the arms whip round to the front.
function clock(ts,us){ // even, never backwards
  const n=ts.length,d=[],g=[];for(let i=0;i<n-1;i++)d.push((us[i+1]-us[i])/(ts[i+1]-ts[i]));
  for(let i=0;i<n;i++)g.push(i===0?d[0]:i===n-1?d[n-2]:d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]));
  return t=>{if(t<=ts[0])return us[0];if(t>=ts[n-1])return us[n-1];let i=0;while(t>ts[i+1])i++;const h=ts[i+1]-ts[i],x=(t-ts[i])/h,x2=x*x,x3=x2*x;return (2*x3-3*x2+1)*us[i]+(x3-2*x2+x)*h*g[i]+(3*x2-2*x3)*us[i+1]+(x3-x2)*h*g[i+1]}}
const LONG=5.35,WHIP=.72;
const mk=(at,dur,hold,whip,o)=>{ // pull to u=1.95, stay for "hold" seconds, come round in "whip" seconds
  const p=dur-hold-whip;return Object.assign({at,dur,f:clock([0,p*.36,p*.7,p,p+hold,p+hold+whip*.4,dur],[0,.70,1.36,1.95,2.45,2.96,T2]),h0:at+p,h1:at+p+hold,feet:1,deep:0,whip:0},o)};
const PLAIN=(at,o)=>Object.assign({at,dur:T2,f:t=>t,h0:at+1.95,h1:at+2.45,feet:1,deep:0,whip:0},o);
const TWO={0:[PLAIN(0),PLAIN(T2,{feet:0}),mk(2*T2,LONG,2.35,WHIP,{feet:.1,deep:1,whip:1})]};
for(const k in TWO)TWO[k].forEach((s,i,a)=>s.pre=1-a[(i+a.length-1)%a.length].feet);
const strokeAt=(mode,t)=>{const L=TWO[mode];let i=L.length-1;while(i&&t<L[i].at)i--;return L[i]};

// Small waves. Each line is [seconds, stroke clock]: 0 reaching, 1.95 finished at the back, 2.45 leaving the back, 3.7 in front again.
// Crests pass under the chest at 4.3 and 13.3 s. The boost goes in about half a second later, as the nose lands.
const A=BUMP.CT,B=BUMP.CT+BUMP.P,TS=2*BUMP.P;
const turn=(a,o)=>a.map(([t,u])=>[t,u+o*T2]);
const pull=(a,b)=>[[a,0],[a+(b-a)*.36,.70],[a+(b-a)*.7,1.36],[b,1.95]];
const boost=(c,d)=>[[c-.12+d*.5,.05],[c+.24+d,.52],[c+.50+d,1.08],[c+.78+d,1.54],[c+1.18+d,1.95]]; // still travelling over the nose, then in and all the way back
const LAG=.24;
function program(turns){const P=[];turns.forEach((x,i)=>P.push(...turn(x,i)));const n=turns.length*T2,q=[...P.slice(-4).map(([t,u])=>[t-TS,u-n]),...P,...P.slice(0,4).map(([t,u])=>[t+TS,u+n])];return clock(q.map(x=>x[0]),q.map(x=>x[1]))}
const both=program([[...pull(.3,1.8),[2.95,2.45]],[...boost(A,0),[A+2.0,2.45]],[...pull(A+3.05,A+4.5),[A+4.8,2.45]],[...pull(A+5.95,A+7.4),[A+7.7,2.45]],[...boost(B,0),[B+3.55,2.45]]]);
// One at a time to build speed, then both come round together. The left hand follows the right one in.
const FOL=.5; // how far the second hand follows
const SM={two:{r:both,l:both},fol:{r:both,
  l:program([[...pull(.8,2.3),[2.98,2.45]],[...boost(A,LAG),[A+2.35,2.45]],[...pull(A+3.55,A+4.95),[A+5.2,2.45]],[...pull(A+6.4,A+7.75),[A+7.95,2.45]],[...boost(B,LAG),[B+4.0,2.45]]])},one:{
  r:program([[...pull(.0,1.45),[2.35,2.45]],[...boost(A,0),[A+1.8,2.45]],[...pull(A+2.75,A+4.05),[A+4.25,2.45]],[...pull(A+5.2,A+6.5),[A+7.35,2.45]],[...boost(B,0),[B+3.0,2.45]]]),
  l:program([[...pull(1.4,2.85),[3.0,2.45]],[...boost(A,LAG),[A+3.0,2.45]],[...pull(A+4.0,A+5.3),[A+5.5,2.45]],[...pull(A+6.35,A+7.55),[A+7.7,2.45]],[...boost(B,LAG),[B+4.2,2.45]]])}};
const around=(t,c)=>((t-c+TS/2)%TS+TS)%TS-TS/2;
// 0 build speed, 1 roll up with the arms coming round, 2 boost, 3 let it run
function part(t){for(const c of[A,B]){const d=around(t,c);if(d>-1.45&&d<=.42)return 1;if(d>.42&&d<=1.3)return 2;if(d>1.3&&d<=(c===A?2.7:4.2))return 3}return 0}
function smallWave(st,t){const w=p=>((p(t)%T2)+T2)%T2,r=w(SM[st].r),l=w(SM[st].l),k=part(t);let deep=0,g=0;
  for(const c of[A,B]){const d=around(t,c);if(d>-.1&&d<(c===A?3:4.6))deep=1;const e=c===A?0:1;if(e&&d>1.3&&d<3.4)g=(d-1.3)/2.1}
  let over=0;for(const c of[A,B])over=Math.max(over,bump(-.75,-.15,.20,.50,around(t,c))); // arms high and long while the board tips over the top
  return {duo:true,r,l,n:Math.floor(SM[st].r(t)/T2),nl:Math.floor(SM[st].l(t)/T2),feet:0,down:1,deep,glide:g>0,g,over}}

// Loop: paddle, paddle, one long paddle and glide.   Rest swaps the glide for elbows on the deck.
function loop(stroke,rest){
  if(stroke==='fol'){const L=loop('two',rest);return rest===1||rest===true?{...L,T:L.T+FOL,hold:L.hold+FOL,segs:L.segs.map((s,i)=>i===2?[s[0],s[1]+FOL,s[2]+FOL]:s)}:L}
  const tail=rest?RESTT:GLIDE;
  if(rest===2){const h=WH[stroke],a=h-2.2;return {T:h+RIDE,segs:[['Paddle',0,a],['Dig',a,h],['Glide',h,h+RIDE]],hold:h}}
  if(rest===3)return {T:TS,segs:[['1',0,BUMP.P],['2',BUMP.P,TS]],hold:B+1.3};
  if(stroke==='two'){
    const h=T2+2.35;                       // moment of the second hold at the back
    if(rest)return {T:h+tail,segs:[['Paddle',0,T2],['Paddle',T2,h],['Rest',h,h+tail]],hold:h};
    const z=TWO[0][2];return {T:z.at+z.dur,segs:[['Paddle',0,T2],['Paddle',T2,2*T2],['Long',2*T2,z.h0],['Glide',z.h0,z.at+z.dur]],hold:z.h0};
  }
  const p=2*C1+.35;
  return {T:p+tail,segs:[['1',0,p*.25],['2',p*.25,p*.5],['3',p*.5,p*.75],['4',p*.75,p],[rest?'Rest':'Glide',p,p+tail]],hold:p};
}
const U0=.10;                              // one hand reaching, the other finishing
const none={rest:-1,glide:false,feet:1,deep:0,whip:0,down:0};
function phase(stroke,rest,t){             // where each arm is in its own stroke
  if(rest===3)return {...none,...smallWave(stroke,t)};
  if(stroke==='fol'){const late=ss(0,1.3,t);let p,q;
    if(!rest){const T=loop('two',0).T;p=phase('two',0,t);q=phase('two',0,((t-FOL)%T+T)%T)}
    else if(rest===2){const h=loop('two',2).hold;p=phase('two',2,t);q=t>h?p:phase('two',2,t-FOL*late*(1-ss(h-1.9,h-.25,t)))} // the last dig closes up, so both hands finish together
    else{const h=loop('two',1).hold,e=h-1e-6;p=phase('two',1,t>h+FOL?t-FOL:Math.min(t,e));q=t>h+FOL?p:phase('two',1,Math.min(t-FOL*late,e))}
    return {...p,l:q.l,q,duo:true,glide:p.glide&&q.glide,g:Math.min(p.g||0,q.g||0)}}
  const L=loop(stroke,rest);
  if(rest===2){const M=paced(Math.min(t,L.hold)),ride=t>L.hold;if(stroke==='two'){const u=Math.min(M,WM.two)%T2;return {...none,r:u,l:u,n:Math.floor(Math.min(M,WM.two)/T2),rest:ride?t-L.hold:-1,ride}}const x=(M/C1+U0)%1;return {...none,r:x,l:(x+.5)%1,rest:ride?t-L.hold:-1,ride}}
  if(stroke==='two'&&!rest){
    const S=strokeAt(rest||0,t),u=Math.min(T2-1e-6,S.f(t-S.at));
    return {...none,r:u,l:u,n:TWO[rest||0].indexOf(S),glide:S.h1-S.h0>1&&t>S.h0&&t<S.h1,g:S.h1-S.h0>1?clamp((t-S.h0)/(S.h1-S.h0)):0,feet:S.feet,deep:S.deep,whip:S.whip,down:mix(S.pre,1-S.feet,ss(.15,1.15,u))};
  }
  if(stroke==='two'){
    let u=t<T2?t:t-T2;if(t>=T2)u=Math.min(u,2.35);
    return {...none,r:u,l:u,n:t<T2?0:1,rest:t>L.hold?t-L.hold:-1,feet:t<T2?1:0,down:ss(T2-.2,T2+.9,t)*(1-ss(L.T-1.1,L.T,t))};
  }
  const p=L.hold,e=.35; let x=clamp(t/p)*p, u;
  // constant pace with a soft start and a soft stop
  const v=2/(p-e); u= x<e? v*x*x/(2*e) : x>p-e? 2-v*(p-x)*(p-x)/(2*e) : v*(x-e/2);
  const m=u+U0,g=!rest&&t>p; return {...none,r:m%1,l:(m+.5)%1,rest:rest&&t>p?t-p:-1,glide:g,g:g?clamp((t-p)/GLIDE):0,feet:1-ss(.85,1.15,u),down:ss(.85,1.25,u)*(1-ss(L.T-1.3,L.T,t)),deep:.6*bump(.9,1.2,1.75,2,u)*(1-ss(.5,1.6,t-p))};
}
function restTrack(S,E){
  const side=S[0]<0,ts=[0],vs=[S];
  if(side){ts.push(.45,.85);vs.push(WING[0],RESTVIA)}else{ts.push(.7);vs.push(RESTUP)}
  ts.push(1.5,RESTT-1.5);vs.push(REST,REST);
  if(E[0]<0){ts.push(RESTT-.8);vs.push(RESTVIA)}else{ts.push(RESTT-.65);vs.push(RESTUP)}
  ts.push(RESTT);vs.push(E);return track(ts,vs);
}
function rideTrack(S){return S[0]<0?track([0,.4,.8,1.35,RIDE],[S,WING[0],RESTVIA,READY,READY]):track([0,.6,1.35,RIDE],[S,RESTUP,READY,READY])}
const key=(st,u)=>st==='one'?one(u):two(u);
const rt={}; for(const st of['two','one','fol']){const L=loop(st,true),a=phase(st,true,L.hold-1e-6),b=phase(st,true,0);rt[st]={r:restTrack(key(st,a.r),key(st,b.r)),l:restTrack(key(st,a.l),key(st,b.l))};const h=phase(st,2,WH[st]-1e-6);rt[st+2]={r:rideTrack(key(st,h.r)),l:rideTrack(key(st,h.l))}}

// c = {legs 0..1, chin 0..1}
function arm(st,rest,t,s,c){
  const ph=phase(st,rest,t);
  let k=ph.rest>=0?rt[ph.ride?st+2:st][s](ph.rest):ph.duo?(st==='one'?crawl:two)(ph[s]):key(st,ph[s]);
  if(ph.over){k[0]+=.03*ph.over;k[1]+=.075*ph.over;k[2]-=.03*ph.over}
  const r=ph.ride?1:ph.rest>=0?bump(.6,1.5,RESTT-1.5,RESTT-.5,ph.rest):0;
  const wh=s==='l'&&ph.q?ph.q.whip:ph.whip;if(wh&&st!=='one'){const w=wh*bump(2.45,2.85,3.25,3.68,ph[s]),q=wh*bump(1.25,1.8,2.45,2.7,ph[s]);k[1]+=.085*w;k[2]+=.05*w;k[6]-=.75*w;k[7]-=.25*w;k[0]-=.035*q}
  if(c.legs)k[0]*=1-.13*c.legs*(1-r);
  if(c.chin){const w=c.chin*(1-r);if(k[1]>0)k[1]=mix(k[1],k[1]*.16-.012,w*ss(0,.06,k[1])); if(k[0]>0)k[0]*=1-.1*w}
  // the common mistakes, each one a change to the same good stroke
  if(c.short&&k[0]>-.05)k[0]=mix(k[0],-.05+(k[0]+.05)*.42,c.short);                       // hands go in beside the head
  if(c.weak){if(k[1]<0)k[1]*=1-.58*c.weak;if(k[0]<0)k[0]*=1-.34*c.weak;k[9]*=1-.72*c.weak;k[10]=mix(k[10],-Math.max(.55,Math.abs(k[10])),c.weak*(k[1]<0?1:0))} // shallow, soft hand, quits early
  if(c.wide){k[2]+=.27*c.wide;k[0]*=1-.24*c.wide;if(k[1]<0)k[1]*=1-.42*c.wide}            // hands far from the rail
  if(c.side){k[0]*=1-.10*c.side;if(s==='r'&&k[0]>0)k[0]*=1-.16*c.side}
  if(c.look){k[0]*=1-.10*c.look;if(s==='r'){if(k[0]>0)k[0]*=1-.34*c.look;if(k[1]<0)k[1]*=1-.35*c.look}}
  return k;
}
function beat(st,rest,t){                  // 0 reach, 1 pull, 2 hold, 3 come back, 4 glide, 5 rest
  const ph=phase(st,rest,t);
  if(ph.ride)return 11;
  if(ph.rest>=0)return ph.rest<.9||ph.rest>RESTT-.9?(st!=='one'&&ph.rest<.4?2:5):5;
  if(ph.glide)return 4;
  if(ph.duo&&st==='one'){const p=u=>u>.7&&u<1.9,a=p(ph.r),b=p(ph.l);return a&&b?1:a?6:b?7:0}
  if(st!=='one'){const u=ph.r;return u<.7?0:u<1.9?1:u<2.5?2:3}
  const p=x=>x>.17&&x<.56;return p(ph.r)?6:p(ph.l)?7:0;
}
// 0..1 effort envelopes for one arm
function env(st,rest,t,s){
  const ph=phase(st,rest,t),u=st==='two'||ph.duo?ph[s]:null,x=ph[s],o={reach:0,p1:0,p2:0,hold:0,rec:0,rest:0};
  if(ph.ride){o.rest=ss(.7,1.5,ph.rest);o.rec=bump(.05,.35,.7,1.3,ph.rest)*.7;return o}
  if(ph.rest>=0){o.rest=bump(.8,1.5,RESTT-1.6,RESTT-.9,ph.rest);o.rec=bump(.05,.35,.7,1.3,ph.rest)*.7+bump(RESTT-1.4,RESTT-1,RESTT-.3,RESTT,ph.rest)*.7;return o}
  if(st==='two'||ph.duo){o.reach=bump(-.1,.25,.65,1,u)+ss(3.4,3.7,u);o.p1=bump(.75,1.08,1.3,1.6,u);o.p2=bump(1.2,1.5,1.72,1.98,u);o.hold=bump(1.75,2,2.4,2.65,u);o.rec=bump(2.4,2.75,3.3,3.68,u)}
  else{o.reach=bump(-.03,.05,.14,.24,x)+ss(.93,1,x);o.p1=bump(.17,.27,.36,.45,x);o.p2=bump(.32,.42,.5,.57,x);o.hold=bump(.5,.57,.6,.66,x);o.rec=bump(.58,.68,.88,.98,x)}
  return o;
}
// Board speed over one settled loop. Hands push water back, water drags on the board.
// Real drag law, rounded inputs: good for comparing, not for quoting a speed.
function glide(st,rest,c,x0){
  const wv=rest===2;
  if(wv&&x0===undefined){ // time the wave so the tail lifts before the last stroke
    let a=-34,b=-6;for(let i=0;i<14;i++){const m=(a+b)/2,g=glide(st,rest,c,m);g.lift>loop(st,rest).hold-2.2?a=m:b=m}return glide(st,rest,c,(a+b)/2)}
  const T=loop(st,rest).T,N=Math.round(T*60),dt=T/N,H=[];
  for(const s of['r','l']){const a=[];for(let i=0;i<N;i++){const k=arm(st,rest,i*dt,s,c);a.push([k[0]+.09*k[6],k[1]+.09*k[7],Math.abs(k[9])])}H.push(a)}
  let U=.62,xc=x0,lift=99;const X=new Float32Array(N+1),f=new Float32Array(N+1),u=new Float32Array(N+1),d=new Float32Array(N+1);
  const kd=8.5*(1+.22*c.legs+.34*c.back+.10*c.chin+.16*c.wide+.10*c.side+.26*c.look);
  for(let n=0;n<(wv?1:12);n++)for(let i=0;i<N;i++){
    let F=0;for(const a of H){const j=wv?Math.min(N-1,i+1):(i+1)%N,v=(a[j][0]-a[i][0])/dt,sub=(1-ss(-.13,.02,a[i][1])),w=-v-U;F+=640*.040*sub*Math.max(.22,a[i][2])*w*Math.abs(w)}
    u[i]=U;X[i]=xc;f[i]=Math.max(0,F);                    // push from the hands only, before the wave helps
    if(wv){let g=0;for(const o of[-1.1,-.4,.4,1.1])g+=(hill(o+.05,xc)-hill(o-.05,xc))/.4;F-=80*9.8*g;if(xc>-3.4&&lift>98)lift=i*dt;xc+=(WAVE.c-U)*dt}
    if(rest===3){const cx=crest((i+.5)*dt);let g=0;for(const o of[-1.2,-.7,-.2,.3,.8,1.3])g+=(bumpAt(o+.05,cx)-bumpAt(o-.05,cx))/.6;F-=80*9.8*g;X[i]=cx}
    U=Math.max(.05,U+(F-kd*U*U/(1+.35*Math.max(0,U-1))-1.2*U)/95*dt);
  }
  u[N]=wv?U:u[0];X[N]=xc;for(let i=0;i<N;i++)d[i+1]=d[i]+(u[i]+u[i+1])*.5*dt;
  f[N]=wv?0:f[0];const at=(A,t)=>{const x=clamp(t/T)*N,i=Math.min(N-1,x|0);return mix(A[i],A[i+1],x-i)};
  return {T,u,d,N,lift,mean:d[N]/T,U:t=>at(u,t),D:t=>at(d,t),X:rest===3?crest:t=>at(X,t),
    F:t=>{let a=0;for(let i=-3;i<=3;i++)a+=at(f,wv?t+i*.03:(t+i*.03+T)%T);return a/7}};
}
// A soft Waikiki roller: long back, slightly steeper front. Speed is about right for waist-deep to head-deep reef.
const WAVE={H:.88,c:3.2,f:2.6,b:3.9};
function hill(x,xc){const d=x-xc,w=d>0?WAVE.f:WAVE.b;return WAVE.H*Math.exp(-d*d/(w*w))}
// Breathing, matched to the effort: out on the pull, in as the arms come back.
function breath(st,mode,t){
  const ph=phase(st,mode,t);let o=0,i=0;
  if(ph.ride){const g=ph.rest;o=bump(0,.35,.9,1.5,g)+bump(3.0,3.4,3.9,4.5,g)*.7;i=bump(1.7,2.0,2.5,2.9,g)*.8}
  else if(ph.rest>=0){const g=ph.rest;i=bump(.2,.5,1.0,1.4,g)+bump(3.0,3.3,3.8,4.2,g);o=bump(1.5,1.9,2.5,2.95,g)+bump(4.3,4.6,5.1,5.55,g);i*=.8;o*=.8}
  else if(st==='two'||ph.duo){const u=ph.r,L=loop(st,mode),g=-1;if(!mode&&g>0&&g<GLIDE){i=bump(.45,.75,1.0,1.3,g)*.7;o=bump(1.35,1.65,2.0,2.4,g)*.6}
    else{o=bump(.72,.98,1.75,2.3,u);i=bump(2.5,2.78,3.25,3.65,u)}}
  else{const x=ph.r,L=loop(st,mode),g=t-L.hold;if(!mode&&g>0){o=bump(.1,.4,.8,1.15,g)*.6;i=bump(1.3,1.6,1.95,2.3,g)*.7}else{o=bump(.16,.25,.42,.58,x);i=bump(.64,.73,.88,.99,x)}}
  return {in:clamp(i),out:clamp(o)};
}
// Which number is being called: 0 for none, else 1..4
function count(st,mode,t){
  const ph=phase(st,mode,t),L=loop(st,mode);if(ph.rest>=0)return 0;
  if(st==='two'||ph.duo){const u=ph.r;return u<.7?1:u<1.9?2:u<2.5?3:4}
  if(ph.glide||(!mode&&t>L.hold-.05))return 0;const m=(mode===2?paced(t)/C1:(()=>{let n=0;for(const s of L.segs)if(t>=s[1])n++;return (n-1)/2})());return (Math.floor(m*2+1e-6)%4)+1;
}
// The body moves around its middle, like the neck of a goose: low and long is home. It sinks when the hands pull hard, comes
// back through the glide, and rises as the arms come round. How far it rises depends on the stroke: most are small, the long
// one before the whip is the tall one. One arm at a time hardly moves it. Degrees, added to the resting posture.
const MID=-8.5,plU=u=>bump(.75,1.25,1.5,2.1,u),rcU=u=>bump(2.5,2.95,3.2,3.65,u);
// one clock for both kinds of stroke: where a single arm is, told in two-hand time
const asTwo=clock([0,.10,.19,.27,.35,.43,.50,.575,.645,.735,.835,.925,1],[0,.55,.85,1.08,1.32,1.54,1.74,1.95,2.62,2.95,3.25,3.50,T2]);
function hands2(st,mode,t){const p=phase(st,mode,t),f=st==='one'&&!p.duo?asTwo:x=>x;return {p,r:f(p.r),l:f(p.l)}}
// which shoulder is down, and which one is ahead (+ right)
function swayRaw(st,mode,t){const{r,l}=hands2(st,mode,t);return {roll:plU(r)-plU(l)+.55*(rcU(l)-rcU(r)),yaw:(two(r)[0]-two(l)[0])/1.1}}
// One arm at a time: the shoulders stay steady. They turn slowly, only far enough to bring one arm back while the other goes
// forward, like a swimmer. The shoulder blades do the rest.
const CALM=.36,CALMW=[1,2,3,4,3,2,1];
function sway(st,mode,t){if(st==='two')return {roll:0,yaw:0,one:0};if(st==='fol')return {...swayRaw(st,mode,t),one:0};
  const L=loop(st,mode),T=L.T,top=mode===2?L.hold-1e-4:L.hold-1e-6,fix=x=>mode===0||mode===3?((x%T)+T)%T:clamp(x,0,top);let r=0,y=0;CALMW.forEach((w,i)=>{const q=swayRaw(st,mode,fix(t+(i-3)*.17));r+=w*q.roll/16;y+=w*q.yaw/16});return {roll:CALM*r,yaw:.8*y,one:1}}
// how high each foot is held off the board, in metres. Home is toes down. They take turns, and never a lot together.
function feetAt(h,st){const o={R:0,L:0};if(st==='one'&&!h.p.duo){const f=u=>.017*bump(.74,1.22,1.42,2.02,u);o.L=f(h.r);o.R=f(h.l);return o}
  const p=h.p,W=p.whip,V=p.q?p.q.whip:W,nl=p.q?p.q.n:p.nl===undefined?p.n:p.nl,u=p.n%2?'L':'R',v=nl%2?'R':'L'; // the first hand lifts one foot, the last hand home brings up the other
  const a=mix(.024,.034,W)*ss(.92,1.68,h.r)*(1-ss(1.97,2.46,Math.min(h.r,h.l<1.95&&h.r>2.5?h.r:h.l))),b=mix(.010,.020,V)*bump(2.45,2.95,3.10,3.66,h.l);
  o[u]=a;o[v]=Math.max(o[v],b);return o}
function torso(st,mode,t){
  const hard=(mode===2?mix(1,1.3,ss(4.2,8.2,t)):1),at=(h,w,g)=>{const p=h.p,c=st==='one',n=s=>mix(mode?.55:.38,1,s==='l'&&p.q?p.q.whip:p.whip);let dip=0,up=0;
    for(const s of'rl'){const u=h[s];dip+=(c?2:6.2)*hard*bump(.62,1.34,1.72,2.46,u)/2;up+=(c?1.8:13*n(s))*(bump(2.42,3.02,3.16,3.72,u)+(c?0:.16*bump(1.95,2.3,2.45,2.9,u)))/2}
    const d=p.deep*(c&&!p.duo?.8:bump(.70,1.45,2.20,2.72,p.r)),k=st==='fol'?(mode===2?.55:.8):1,hk=st==='fol'?.7:1;
    return{arch:MID-dip+up-3.2*d,nod:1.5-.10*up,roll:1.2*k*w.roll,bend:1.5*k*w.yaw,hip:hk*g.roll,hipYaw:hk*g.yaw,tuck:.85*dip+6*d}};
  const go=x=>{const T=loop(st,mode).T,y=mode===0||mode===3?((x-.16)%T+T)%T:Math.max(0,x-.16);return at(hands2(st,mode,x),sway(st,mode,x),sway(st,mode,y))},h=hands2(st,mode,t),ph=h.p,o=go(t),f=feetAt(h,st);let work=1;
  if(ph.rest>=0){ // settle, then gather for the next stroke
    const g=ph.rest,w=1-ss(0,1.4,g),z=ph.ride?0:ss(RESTT-1.3,RESTT,g),s=ph.ride?null:go(0),br=(1-w)*(1-z)*Math.sin(2*Math.PI*(g-.35)/2.8);
    for(const k in o)o[k]=o[k]*w+(s?s[k]*z:0);o.arch+=1.6*br;o.nod+=1.4*br;work=Math.max(w,z);
  }else if(ph.over){o.arch+=3*ph.over;o.nod-=2*ph.over}
  const thr=u=>bump(.62,1.02,1.7,2.6,u);o.slide=ph.rest<0?(st==='one'?.008:.022)*(thr(h.r)+thr(h.l))/2+.02*(ph.over||0):0; // the throw forward over the hands
  o.toes={R:f.R*work,L:f.L*work};o.blade=st==='one'?work:0;
  o.on=ph.ride?ss(.30,.85,ph.rest):ph.rest>=0?bump(.35,.9,RESTT-1.4,RESTT-.75,ph.rest):0;o.flat=ph.ride?ss(.6,1.3,ph.rest):0; // over the deck; palms flat on it
  return o;
}
window.PADDLE={sway,bumpAt,crest,BUMP,TWO,part,torso,clamp,mix,ss,bump,loop,arm,beat,env,glide,phase,breath,count,hill,WAVE,RESTT,RIDE};
})();
