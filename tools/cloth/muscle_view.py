# preview 28: the approved Blender clothes, and muscles that glow on real skin and through the clothes
import json,shutil
def R(s,a,b,n=1):
    assert s.count(a)==n,(a[:90],s.count(a));return s.replace(a,b)
shutil.rmtree('site',ignore_errors=True);shutil.copytree('site-bl','site');T=json.load(open('bl2/mus.json'))
def data(f,fn):
    s=open('site/'+f).read();i=s.index('{');e=s.rindex('}')+1;D=json.loads(s[i:e]);fn(D);open('site/'+f,'w').write(s[:i]+json.dumps(D,separators=(',',':'))+s[e:])
data('jay-data.js',lambda D:(D['top'].update(T['jay_top']),D['shorts'].update(T['jay_shorts'])));data('body-data.js',lambda D:D['shorts'].update(T['red_shorts']));data('mia-data.js',lambda D:D['suit'].update(T['mia_suit']))
s=open('site/app.js').read()
MUSG=r"""// Muscles light up on the surfer's own skin, and through the clothes. The glow fades fully out when a muscle stops working, even while the next one lights up.
const MUSG=`uniform float uAct[34];uniform float uM,uIso;vec3 mGlow;
  void muscle(inout vec3 c,float idv,float f,float cloth){mGlow=vec3(0.);if(uM<.001)return;int k=int(floor(idv*255./4.+.5));c=mix(c,c*.82,uM*cloth);if(k<2)return;
   float a=uAct[k],on=smoothstep(.06,.30,f),other=(uIso>.5&&abs(floor(float(k)/2.)-uIso)>.1)?1.:0.;
   float e=a*(1.-other),s=(.50+.70*f);
   c=mix(c,vec3(.60,.008,.012)*s,uM*on*.85*e);
   mGlow=vec3(.80,.016,.014)*uM*on*(.35+.65*f)*e*e*.55;}`;
const idOf=src=>{const t=mapOf(src);t.minFilter=t.magFilter=THREE.NearestFilter;t.generateMipmaps=false;return t};
"""
s=R(s,"const mkBody=(src,waist,shirt,ao)=>{",MUSG+"const mkBody=(src,waist,shirt,ao)=>{")
s=R(s,"uniform float uWet;uniform float uAct[34];uniform float uM,uIso;uniform sampler2D uId,uFib;vec3 mGlow;\\n'+WETN","uniform float uWet;uniform sampler2D uId,uFib;\\n'+MUSG+WETN")
s=R(s,"if(vK>.93&&uM<.4)discard;${waist?`if(uM<.4&&abs","if(vK>.93)discard;${waist?`if(abs")
s=R(s,"mGlow=vec3(0.);diffuseColor.rgb*=1.-.10*uWet;","diffuseColor.rgb*=1.-.10*uWet;");s=R(s,"vec3(.50,.60,.63)*a,1.-uM);}","vec3(.50,.60,.63)*a,1.);}");s=R(s,"step(abs(vH.x),.24)*(1.-uM)*(","step(abs(vH.x),.24)*(")
i=s.index("    if(uM>.001){int k=");j=s.index("`)\n  .replace('#include <roughnessmap_fragment>'",i);s=s[:i]+"    muscle(diffuseColor.rgb,texture2D(uId,vUv).r,texture2D(uFib,vUv).r,0.);"+s[j:]
s=R(s,"mix(.20,.46,w),uWet*(1.-uM));}","mix(.20,.46,w),uWet);}")
# clothes
s=R(s,"Object.assign(s.uniforms,{uMap:{value:mt},","Object.assign(s.uniforms,U,{uMid:{value:mid},uMf:{value:mfi},uMap:{value:mt},")
s=R(s,"mt2=map&&map.map2?mapOf(map.map2):mt;","mt2=map&&map.map2?mapOf(map.map2):mt,mid=map&&idOf(map.mid),mfi=map&&mapOf(map.mfib);")
s=R(s,"(map?BUMPM+'varying vec2 vMu;'+","(map?BUMPM+MUSG+'uniform sampler2D uMid,uMf;varying vec2 vMu;'+")
s=R(s,"diffuseColor.rgb=c*(1.-.22*uWet);}'","'+(map?'muscle(c,texture2D(uMid,vMu).r,texture2D(uMf,vMu).r,1.);':'')+'diffuseColor.rgb=c*(1.-.22*uWet);}'")
k=s.index("'#include <roughnessmap_fragment>\\nroughnessFactor=mix(roughnessFactor,.50,uWet*.8);')");e=k+len("'#include <roughnessmap_fragment>\\nroughnessFactor=mix(roughnessFactor,.50,uWet*.8);')");s=s[:e]+".replace('#include <emissivemap_fragment>',map?'totalEmissiveRadiance+=mGlow;':'')"+s[e:]
i=s.index("const sh=skin(BODY.shorts,");j=s.index("o.all=[manEyes(),",i);b=s[i:j]
b=R(b,"s.uniforms.uB={value:t};","Object.assign(s.uniforms,U,{uMid:{value:mid},uMf:{value:mfi}});s.uniforms.uB={value:t};");b=R(b,"mt=mapOf(BODY.shorts.map);","mt=mapOf(BODY.shorts.map),mid=idOf(BODY.shorts.mid),mfi=mapOf(BODY.shorts.mfib);")
b=R(b,"uniform sampler2D uB;varying vec2 vMu;\\n'+","uniform sampler2D uB,uMid,uMf;varying vec2 vMu;\\n'+MUSG+")
k=b.index(".replace('#include <dithering_fragment>'");z=b.rindex("`)",0,k);b=b[:z]+"\nmuscle(diffuseColor.rgb,texture2D(uMid,vMu).r,texture2D(uMf,vMu).r,1.);`).replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=mGlow;')"+b[z+2:]
s=s[:i]+b+s[j:]
s=R(s,"for(const m of RIDERS[k].cloth)m.visible=k===S.who&&S.m<.4;","for(const m of RIDERS[k].cloth)m.visible=k===S.who;")
# how bright each muscle glows: nothing at its own quiet level, full when it works hardest. Muscles that only hold steady never rise above their quiet level, so they stay dark.
s=R(s,"  effort={tab,N,T}}","  const lo=new Float32Array(34).fill(9);for(let i=0;i<=N;i++)for(let k=0;k<34;k++)lo[k]=Math.min(lo[k],tab[i*34+k]);effort={tab,N,T,lo}}\nconst glow=new Float32Array(34);U.uAct.value=glow;")
s=R(s,"act[k]=mix(A[i*34+k],A[(i+1)*34+k],u)}","{act[k]=mix(A[i*34+k],A[(i+1)*34+k],u);glow[k]=S.iso?ss(.34,.90,act[k]):ss(Math.max(.52,effort.lo[k]+.10),.93,act[k])}}")
s=R(s,"fix:true,a:act[id*2+o]}","fix:true,a:glow[id*2+o]}")
# the names brighten and dim with the glow
s=R(s,"T.b.style.opacity=(.18+.82*T.a).toFixed(2)}","const e=T.a;T.b.style.opacity=e.toFixed(2);T.s.style.opacity=(.50+.50*e).toFixed(2)}else T.s.style.opacity=1")
s=R(s,'window.__spt={feelOf,','window.__spt={glow,feelOf,')
open('site/app.js','w').write(s)
h=open('site/index.html').read();h=R(h,'Blender test 2','preview 29');open('site/index.html','w').write(h)
