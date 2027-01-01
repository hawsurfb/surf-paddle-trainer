# preview 28: the approved Blender clothes, and muscles that glow on real skin and through the clothes
import json,shutil,base64,re
def R(s,a,b,n=1):
    assert s.count(a)==n,(a[:90],s.count(a));return s.replace(a,b)
shutil.rmtree('site',ignore_errors=True);shutil.copytree('site-bl','site');T=json.load(open('bl2/mus2.json'))
def data(f,fn):
    s=open('site/'+f).read();i=s.index('{');e=s.rindex('}')+1;D=json.loads(s[i:e]);fn(D);open('site/'+f,'w').write(s[:i]+json.dumps(D,separators=(',',':'))+s[e:])
data('jay-data.js',lambda D:(D['top'].update(T['jay_top']),D['shorts'].update(T['jay_shorts'])));enc=lambda f,t:f'data:image/{t};base64,'+base64.b64encode(open(f,'rb').read()).decode()
data('body-data.js',lambda D:(D['shorts'].update(T['red_shorts']),D.update(id=enc('bl2/id3.png','png'),fib=enc('bl2/fib2.jpg','jpeg'))));data('mia-data.js',lambda D:D['suit'].update(T['mia_suit']))
s=open('site/app.js').read()
MUSG=r"""// The muscle view: every muscle shows in a resting red, warms to bright when it works and fades back. Between the muscles it is the surfer's own skin.
const MUSG=`uniform float uAct[36];uniform float uM,uIso;vec3 mGlow;
  void muscle(inout vec3 c,float idv,float f,float cloth){mGlow=vec3(0.);if(uM<.001)return;int k=int(floor(idv*255./4.+.5));if(k<2)return;
   float a=.24+.76*uAct[k],on=smoothstep(.06,.30,f);if(uIso>.5&&abs(floor(float(k)/2.)-uIso)>.1)return;
   vec3 rest=vec3(.30,.065,.055),hot=vec3(.95,.055,.008),m=mix(rest,hot,smoothstep(.20,.98,a))*(.40+.80*f);
   c=mix(c,m,on*uM);mGlow=hot*on*f*a*a*.32*uM;}`;
const idOf=src=>{const t=mapOf(src);t.minFilter=t.magFilter=THREE.NearestFilter;t.generateMipmaps=false;return t};
"""
s=R(s,"const mkBody=(src,waist,shirt,ao)=>{",MUSG+"const mkBody=(src,waist,shirt,ao)=>{")
s=R(s,"uniform float uWet;uniform float uAct[34];uniform float uM,uIso;uniform sampler2D uId,uFib;vec3 mGlow;\\n'+WETN","uniform float uWet;uniform sampler2D uId,uFib;\\n'+MUSG+WETN")
s=R(s,"if(vK>.93&&uM<.4)discard;${waist?`if(uM<.4&&abs(vH.x)<.27&&vH.y<${(shirt||WB0+.012).toFixed(4)}","if(vK>.93${shirt?'&&uM<.02':''})discard;${waist?`if(abs(vH.x)<.27&&vH.y<(uM<.02?${(shirt||WB0+.012).toFixed(4)}:${(WB0+.012).toFixed(4)})")
s=R(s,"mGlow=vec3(0.);diffuseColor.rgb*=1.-.10*uWet;","diffuseColor.rgb*=1.-.10*uWet;");s=R(s,"vec3(.50,.60,.63)*a,1.-uM);}","vec3(.50,.60,.63)*a,1.);}");s=R(s,"step(abs(vH.x),.24)*(1.-uM)*(","step(abs(vH.x),.24)*(")
i=s.index("    if(uM>.001){int k=");j=s.index("`)\n  .replace('#include <roughnessmap_fragment>'",i);s=s[:i]+"    muscle(diffuseColor.rgb,texture2D(uId,vUv).r,texture2D(uFib,vUv).r,0.);"+s[j:]
s=R(s,"mix(.20,.46,w),uWet*(1.-uM));}","mix(.20,.46,w),uWet);}")
# clothes
s=R(s,"Object.assign(s.uniforms,{uMap:{value:mt},","Object.assign(s.uniforms,U,{uMid:{value:mid},uMf:{value:mfi},uMap:{value:mt},")
s=R(s,"mt2=map&&map.map2?mapOf(map.map2):mt;","mt2=map&&map.map2?mapOf(map.map2):mt,mid=map&&idOf(map.mid),mfi=map&&mapOf(map.mfib);")
s=R(s,"(map?BUMPM+'varying vec2 vMu;'+","(map?BUMPM+MUSG+'uniform sampler2D uMid,uMf;varying vec2 vMu;'+")
s=R(s,"diffuseColor.rgb=c*(1.-.22*uWet);}'","'+(map?'{vec2 mi=texture2D(uMid,vMu).rg,mf=texture2D(uMf,vMu).rg;bool tr=abs(vQ.x)<.185;muscle(c,tr?mi.r:mi.g,tr?mf.r:mf.g,1.);}':'')+'diffuseColor.rgb=c*(1.-.22*uWet);}'")
k=s.index("'#include <roughnessmap_fragment>\\nroughnessFactor=mix(roughnessFactor,.50,uWet*.8);')");e=k+len("'#include <roughnessmap_fragment>\\nroughnessFactor=mix(roughnessFactor,.50,uWet*.8);')");s=s[:e]+".replace('#include <emissivemap_fragment>',map?'totalEmissiveRadiance+=mGlow;':'')"+s[e:]
i=s.index("const sh=skin(BODY.shorts,");j=s.index("o.all=[manEyes(),",i);b=s[i:j]
b=R(b,"s.uniforms.uB={value:t};","Object.assign(s.uniforms,U,{uMid:{value:mid},uMf:{value:mfi}});s.uniforms.uB={value:t};");b=R(b,"mt=mapOf(BODY.shorts.map);","mt=mapOf(BODY.shorts.map),mid=idOf(BODY.shorts.mid),mfi=mapOf(BODY.shorts.mfib);")
b=R(b,"uniform sampler2D uB;varying vec2 vMu;\\n'+","uniform sampler2D uB,uMid,uMf;varying vec2 vMu;\\n'+MUSG+")
k=b.index(".replace('#include <dithering_fragment>'");z=b.rindex("`)",0,k);b=b[:z]+"\nmuscle(diffuseColor.rgb,texture2D(uMid,vMu).r,texture2D(uMf,vMu).r,1.);`).replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=mGlow;')"+b[z+2:]
s=s[:i]+b+s[j:]
s=R(s,"for(const m of RIDERS[k].cloth)m.visible=k===S.who&&S.m<.4;","for(const m of RIDERS[k].cloth)m.visible=k===S.who;")
# how bright each muscle glows: nothing at its own quiet level, full when it works hardest. Muscles that only hold steady never rise above their quiet level, so they stay dark.
s=R(s,"  effort={tab,N,T}}","  const lo=new Float32Array(36).fill(9);for(let i=0;i<=N;i++)for(let k=0;k<36;k++)lo[k]=Math.min(lo[k],tab[i*36+k]);effort={tab,N,T,lo}}\n// Low back and neck hold the chest and head up the whole time, so they keep a soft, even glow. Everything else fades fully off.\nconst STEADY=new Set([10,16]),glow=new Float32Array(36);U.uAct.value=glow;")
s=R(s,"act[k]=mix(A[i*34+k],A[(i+1)*34+k],u)}","{act[k]=mix(A[i*36+k],A[(i+1)*36+k],u);glow[k]=S.iso?ss(.34,.90,act[k]):STEADY.has(k>>1)?.36*ss(.34,.52,act[k]):ss(Math.max(.52,effort.lo[k]+.10),.93,act[k])}}")
s=R(s,"fix:true,a:act[id*2+o]}","fix:true,a:glow[id*2+o]}")
# the names brighten and dim with the glow
s=R(s,"T.b.style.opacity=(.18+.82*T.a).toFixed(2)}","const e=T.a;T.b.style.opacity=e.toFixed(2);T.s.style.opacity=(.50+.50*e).toFixed(2)}else T.s.style.opacity=1")
s=R(s,'window.__spt={feelOf,','window.__spt={glow,feelOf,')
s=s.replace("new Float32Array(34)","new Float32Array(36)").replace("Float32Array((N+1)*34)","Float32Array((N+1)*36)").replace("tab[i*34+k]","tab[i*36+k]").replace("k<34;k++","k<36;k++").replace("j<34;j++","j<36;j++");left=[s[m.start()-60:m.end()+20] for m in re.finditer(r"Act\[34\]|\*34[+)\]]|\(34\)|<34;",s)];assert not left,left
s=R(s,"  set(14,...f(o=>.04+.4*o.p1));","  set(17,...f(o=>.10+.78*o.reach+.25*o.p1+.35*o.rec));set(14,...f(o=>.04+.4*o.p1));")
s=R(s,"16:['nk2',[.02,1.6,-.05]]}","16:['nk2',[.02,1.6,-.05]],17:['sp2',[.14,1.25,.05]]}")
s=R(s,"'if(vC.r<.5||vQ.y<'+(WB0+.008).toFixed(4)+')discard;'","'if(vC.r<.5||vQ.y<'+(WB0+.008).toFixed(4)+')discard;if(uM>.02&&hs(gl_FragCoord.xy)<smoothstep(.04,.80,uM))discard;'") # Jay's top fades away in the muscle view
s=R(s,"c=mix(c,vec3(.03),zip);c*=.93+.14*hs(floor(vR.xy*900.)+floor(vR.z*900.));`","c=mix(c,vec3(.03),zip);c=mix(c,INKY,uM);c*=.93+.14*hs(floor(vR.xy*900.)+floor(vR.z*900.));`") # her suit goes plain dark in the muscle view, so the muscles read clearly
open('site/app.js','w').write(s)
c=open('site/content.js').read();c=R(c," [9,'Rotator cuff',"," [17,'Serratus','Slides the shoulder blade forward around the ribs, so the arm can reach long.','Side of the ribs to the inside edge of the shoulder blade'],\n  [9,'Rotator cuff',");open('site/content.js','w').write(c)
h=open('site/index.html').read();h=R(h,'Blender test 2','preview 31');open('site/index.html','w').write(h)
