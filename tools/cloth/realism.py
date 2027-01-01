# real muscle look: strands, tendon, rounding and a wet sheen, in the group colors
import json,base64
p='/home/claude/surf/site/';T=json.load(open('/home/claude/surf/bl2/mus3.json'));rel=json.load(open('/home/claude/surf/bl2/mrel.json'))
def data(f,fn):
    s=open(p+f).read();i=s.index('{');e=s.rindex('}')+1;D=json.loads(s[i:e]);fn(D);open(p+f,'w').write(s[:i]+json.dumps(D,separators=(',',':'))+s[e:])
fib='data:image/jpeg;base64,'+base64.b64encode(open('/home/claude/surf/bl2/fib3.jpg','rb').read()).decode()
data('body-data.js',lambda D:(D['shorts'].update(T['red_shorts']),D.update(fib=fib,mrel=rel)));data('jay-data.js',lambda D:(D['top'].update(T['jay_top']),D['shorts'].update(T['jay_shorts'])));data('mia-data.js',lambda D:D['suit'].update(T['mia_suit']))
s=open(p+'app.js').read()
def R(a,b,n=1):
    global s;assert s.count(a)==n,(a[:90],s.count(a));s=s.replace(a,b)
i=s.index("const MUSG=`");j=s.index("}`;",i)+3
s=s[:i]+"""const MUSG=`uniform float uAct[36];uniform vec3 uRest[18],uHot[18];uniform float uM,uIso,uMk;uniform sampler2D uMr;vec3 mGlow;float mOn=0.,mH=0.,mR=.5;vec2 mS=vec2(0.);
  // d: edge, strands, tendon. u: where we are on the image
  void muscle(inout vec3 c,float idv,vec3 d,vec2 u){mGlow=vec3(0.);if(uM<.001)return;vec2 ux=dFdx(u),uy=dFdy(u),g=(texture2D(uMr,u).rg*2.-1.)*uMk*.0052;int k=int(floor(idv*255./4.+.5));
   if(k<2){float b=smoothstep(.06,.92,d.b);if(b<.01)return;c=mix(c,mix(vec3(.15,.085,.045),vec3(.56,.44,.28),smoothstep(.20,.68,d.g)),b*uM);mOn=b;mS=vec2(dot(g,ux),dot(g,uy))*b*uM*1.3;mH=0.;mR=.50;return;} // bone
   if(uIso>.5&&abs(floor(float(k)/2.)-uIso)>.1)return;
   float a=.24+.76*uAct[k],on=smoothstep(.10,.55,d.r),st=clamp((d.g-.5)*1.35+.5,0.,1.),tn=d.b*.88;
   vec3 hot=uHot[k/2],m=mix(uRest[k/2],hot,smoothstep(.20,.98,a));
   m*=(.34+1.20*st)*mix(.55,1.,smoothstep(.25,1.,d.r));m=mix(m,m.grb*.35+m*.65,.10*(1.-st));               // dark grooves between the strands and along the edges
   m=mix(m,mix(vec3(.52,.42,.33),hot,.18)*(.50+.85*st),tn);                                                // tendon: pale and streaky
   c=mix(c,m,on*uM);mOn=on;mH=on*uM*(st*.0006+.0006*on);mS=vec2(dot(g,ux),dot(g,uy))*on*uM;mR=mix(.54,.38,st)-.04*tn;
   mGlow=hot*vec3(1.,.35,.35)*on*uM*a*a*.13*(.35+1.1*st)*(1.-tn);}
  vec3 mBump(vec3 p,vec3 n){vec2 h=mS+vec2(dFdx(mH),dFdy(mH));vec3 sx=dFdx(p),sy=dFdy(p),r1=cross(sy,n),r2=cross(n,sx);float q=dot(sx,r1);return normalize(abs(q)*n-sign(q)*(h.x*r1+h.y*r2));}`;"""+s[j:]
R("muscle(diffuseColor.rgb,texture2D(uId,vUv).r,texture2D(uFib,vUv).r,0.);","muscle(diffuseColor.rgb,texture2D(uId,vUv).r,texture2D(uFib,vUv).rgb,vUv);")
R("muscle(diffuseColor.rgb,texture2D(uMid,vMu).r,texture2D(uMf,vMu).r,1.);","muscle(diffuseColor.rgb,texture2D(uMid,vMu).r,texture2D(uMf,vMu).rgb,vMu);")
R("{vec2 mi=texture2D(uMid,vMu).rg,mf=texture2D(uMf,vMu).rg;bool tr=abs(vQ.x)<.185;muscle(c,tr?mi.r:mi.g,tr?mf.r:mf.g,1.);}","{vec2 mi=texture2D(uMid,vMu).rg;muscle(c,abs(vQ.x)<.185?mi.r:mi.g,texture2D(uMf,vMu).rgb,vMu);}")
R("'roughnessFactor=mix(roughnessFactor,.92,uM*(1.-mOn));\\n#include <lights_physical_fragment>'","(own?'if(mOn>0.){normal=mBump(-vViewPosition,normal);roughnessFactor=mix(roughnessFactor,mR,uM*mOn);}':'')+'roughnessFactor=mix(roughnessFactor,.92,uM*(1.-mOn));\\n#include <lights_physical_fragment>'")
R("uFib:{value:tex(BODY.fib)}}","uFib:{value:tex(BODY.fib)},uMr:{value:null},uMk:{value:BODY.mrel.g}}")
R("const mkBody=(src,waist,shirt,ao)=>{","U.uMr.value=mapOf(BODY.mrel.map);\nconst mkBody=(src,waist,shirt,ao)=>{")
R("{uMid:{value:mid},uMf:{value:mfi},uMap:{value:mt},","{uMid:{value:mid},uMf:{value:mfi},uMr:{value:mrl},uMk:{value:map&&map.mk},uMap:{value:mt},")
R("mfi=map&&mapOf(map.mfib);","mfi=map&&mapOf(map.mfib),mrl=map&&mapOf(map.mrel);")
R("Object.assign(s.uniforms,U,{uMid:{value:mid},uMf:{value:mfi}});","Object.assign(s.uniforms,U,{uMid:{value:mid},uMf:{value:mfi},uMr:{value:mapOf(BODY.shorts.mrel)},uMk:{value:BODY.shorts.mk}});")
open(p+'app.js','w').write(s)
