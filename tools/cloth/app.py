# the private test copy: preview 27 with the Blender-made folds, contact shading and clean hems. The app itself is not touched.
import json,shutil,re,os
def R(s,a,b,n=1):
    assert s.count(a)==n,(a[:90],s.count(a));return s.replace(a,b)
shutil.rmtree('site-bl',ignore_errors=True);shutil.copytree('site-v1.3p27','site-bl');T=json.load(open('bl2/test.json'))
# cloth ends at its hem, so nothing unseen hangs below it and throws a shadow on the skin
import base64,numpy as np
_b=open('site-v1.3p27/body-data.js').read();OFF=np.array(json.loads(_b[_b.index('{'):_b.rindex('}')+1])['rig']['off'])
def trim(k,planes):
    p=np.frombuffer(base64.b64decode(T[k]['p']),np.int16).reshape(-1,3)/32000+OFF;q=p*[1,1,1];sg=np.where(q[:,:1]<0,-1.,1.);q=q*np.c_[sg,np.ones((len(q),2))]
    for sel,K,A,inset in planes:
        A=np.array(A)/np.linalg.norm(A);d=(q-K)@A-inset;m=sel(q)&(d<-.001);q[m]-=((d[m]+.001)[:,None])*A;print(k,'points brought up to the hem',int(m.sum()))
    q=q*np.c_[sg,np.ones((len(q),2))];T[k]['p']=base64.b64encode(np.round((q-OFF)*32000).astype(np.int16).tobytes()).decode()
low=lambda q:q[:,1]<.8
trim('jay_shorts',[(low,(0,.6379,0),(0,1,0),0)]);trim('red_shorts',[(low,(0,.6190,0),(0,1,0),0)])
trim('mia_suit',[(low,(.1187,.6502,.0483),(-.036,.9988,-.0336),.007),(lambda q:(q[:,0]>.17)&(q[:,1]<1.33)&(q[:,1]>1),(.2665,1.2242,.0159),(-.7005,.7133,.0218),.006)])
trim('jay_top',[(lambda q:(q[:,0]>.24)&(q[:,1]>1.1),(.3041,1.2744,.0201),(-.6599,.7511,.0201),0)])
def data(f,fn):
    s=open('site-bl/'+f).read();i=s.index('{');e=s.rindex('}')+1;D=json.loads(s[i:e]);fn(D);open('site-bl/'+f,'w').write(s[:i]+json.dumps(D,separators=(',',':'))+s[e:])
def fj(D):D['top']=T['jay_top'];D['shorts']=T['jay_shorts'];D['ao']=T['jay_ao']
def fb(D):D['shorts']=T['red_shorts'];D['ao']=T['red_ao']
def fm(D):D['suit']=T['mia_suit'];D['ao']=T['mia_ao']
data('jay-data.js',fj);data('body-data.js',fb);data('mia-data.js',fm)
s=open('site-bl/app.js').read()
# skin: soft contact shade
s=R(s,"const mkBody=(src,waist,shirt)=>{","const mkBody=(src,waist,shirt,ao)=>{const aoT=mapOf(ao);")
s=R(s,"Object.assign(s.uniforms,U,{uWet:WET});if(waist)","Object.assign(s.uniforms,U,{uWet:WET,uAo:{value:aoT}});if(waist)")
s=R(s,"s.fragmentShader=(waist?BUMPM:'')+'varying float vK;","s.fragmentShader=(waist?BUMPM:'')+'uniform sampler2D uAo;varying float vK;")
s=R(s,"mGlow=vec3(0.);diffuseColor.rgb*=1.-.10*uWet;","mGlow=vec3(0.);diffuseColor.rgb*=1.-.10*uWet;{float a=smoothstep(.05,.80,texture2D(uAo,vUv).b);diffuseColor.rgb*=mix(vec3(1.),vec3(.50,.40,.37)+vec3(.50,.60,.63)*a,1.-uM);}")
s=re.sub(r"mkBody\(BODY\.skin,([\d.]+)\)",r"mkBody(BODY.skin,\1,0,BODY.ao)",s);s=re.sub(r"mkBody\(JAY\.skin,([\d.]+),1\.13\)",r"mkBody(JAY.skin,\1,1.13,JAY.ao)",s);s=R(s,"mkBody(MIA.skin)","mkBody(MIA.skin,0,0,MIA.ao)")
# cloth: the image holds the slope of the folds, so the light bends and nothing is added to draw. Two images are blended by where the arms are.
s=R(s,"const cloth=(p,body,cut,tx,bump)=>{","const cloth=(p,body,cut,tx,bump,map)=>{const mt=map&&mapOf(map.map),mt2=map&&map.map2?mapOf(map.map2):mt;")
s=R(s,"{uWords:{value:tx||wt},uWet:WET});","{uWords:{value:tx||wt},uWet:WET});if(map)Object.assign(s.uniforms,{uMap:{value:mt},uMap2:{value:mt2},uMg:{value:map.g},uArm:{value:ARMB}});")
s=R(s,"s.vertexShader='attribute vec3 rp;varying vec3 vR,vQ;varying vec4 vC;","s.vertexShader=(map?'varying vec2 vMu;':'')+'attribute vec3 rp;varying vec3 vR,vQ;varying vec4 vC;")
s=R(s,"\\nvR=rp;vC=color;vQ=position;'","\\nvR=rp;vC=color;vQ=position;'+(map?'vMu=uv;':'')")
CL="'vec3 fold(vec2 u,float x){return mix(texture2D(uMap,u).rgb,texture2D(uMap2,u).rgb,mix(uArm.x,uArm.y,smoothstep(-.02,.02,x)));}'"
s=R(s,"varying vec4 vC;'+BUMPF+'float hs(","varying vec4 vC;'+BUMPF+(map?BUMPM+'varying vec2 vMu;'+"+CL+":'')+'float hs(")
s=R(s,"+body+'diffuseColor.rgb=c*(1.-.22*uWet);}'","+body+(map?'c*=mix(1.,smoothstep(-.25,.85,fold(vMu,vQ.x).b),.60);':'')+'diffuseColor.rgb=c*(1.-.22*uWet);}'")
s=R(s,"+(bump?'{vec3 Q=vQ;'","+(map?'{vec2 g=(fold(vMu,vQ.x).rg*2.-1.)*uMg;normal=bmm(-vViewPosition,normal,vec2(dot(g,dFdx(vMu)),dot(g,dFdy(vMu))));}':'')+(bump?'{vec3 Q=vQ;'")
s=R(s,"m.customProgramCacheKey=()=>body+(bump||'');","m.customProgramCacheKey=()=>body+(bump||'')+(map?'m':'');")
s=R(s,"+')discard;',null,TUG),JSK)","+')discard;',null,null,JAY.top),JSK)")
# clean hems: both pairs of shorts stop on a level line, with a stitched edge
JH,RH=.6379,.6190
s=R(s,"`,'if(vC.a<.5)discard;',null,FOLD),JSK)","{float h=vQ.y-%.4f;c*=1.-.34*ln(h-.0225,.0009);c*=.78+.22*smoothstep(0.,.0035,h);}`,'if(vQ.y<.8?vQ.y<%.4f:vC.a<.5)discard;',null,null,JAY.shorts),JSK)"%(JH,JH))
i=s.index("const sh=skin(BODY.shorts,");j=s.index("o.all=[manEyes(),",i);b=s[i:j]
b=R(b,"s.uniforms.uB={value:t};","s.uniforms.uB={value:t};s.uniforms.uMap={value:mt};s.uniforms.uMg={value:BODY.shorts.g};");b=R(b,"(m=>{const t=artTex('badge');","(m=>{const t=artTex('badge'),mt=mapOf(BODY.shorts.map);")
b=R(b,"s.vertexShader='varying vec3 vP;\\n'","s.vertexShader='varying vec2 vMu;varying vec3 vP;\\n'");b=R(b,"\\nvP=position;')","\\nvP=position;vMu=uv;')")
b=R(b,"uniform sampler2D uB;\\n'+BUMPF+","uniform sampler2D uB;varying vec2 vMu;\\n'+BUMPF+BUMPM+")
k=b.index("{vec3 Q=vP;");e=b.index("normal=bmp(-vViewPosition,normal,h);}",k)+len("normal=bmp(-vViewPosition,normal,h);}");b=b[:k]+"{vec2 g=(texture2D(uMap,vMu).rg*2.-1.)*uMg;normal=bmm(-vViewPosition,normal,vec2(dot(g,dFdx(vMu)),dot(g,dFdy(vMu))));}"+b[e:]
b=R(b,"`#include <color_fragment>\n","`\n#include <color_fragment>\nif(vP.y<.8){if(vP.y<%.4f)discard;diffuseColor.a=1.;float h=vP.y-%.4f,w=fwidth(h);diffuseColor.rgb*=(1.-.34*(1.-smoothstep(.0009-w,.0009+w,abs(h-.0225))))*(.78+.22*smoothstep(0.,.0035,h));}diffuseColor.rgb*=mix(1.,smoothstep(-.25,.85,texture2D(uMap,vMu).b),.60);\n"%(RH,RH))
s=s[:i]+b+s[j:]
s=R(s,"artTex('back')),sk)]","artTex('back'),null,MIA.suit),sk)]")
# Diajour: leg and sleeve edges drawn as true lines instead of following the mesh
s=R(s,"ln((vC.r-.5)*.06-.010,.0009)","ln(hf-.010,.0009)")
i=s.index("RIDERS.mia,J=MIA");k=s.index("'if(vC.r<.5)discard;'",i);s=s[:k]+"'float hf=(vC.r-.5)*.06;{vec3 q=vec3(abs(vQ.x),vQ.yz);if(q.y<.85)hf=dot(q-vec3(.1187,.6502,.0483),vec3(-.036,.9988,-.0336))-.007;else if(q.x>.17&&q.y<1.33&&vC.r<.97)hf=-dot(q-vec3(.2665,1.2242,.0159),vec3(.7005,-.7133,-.0218))-.006;hf=clamp(hf,-.03,.03);}if(hf<0.)discard;'"+s[k+len("'if(vC.r<.5)discard;'"):]
open('site-bl/app.js','w').write(s)
h=open('site-bl/index.html').read();h=R(h,'preview 27','Blender test 2');open('site-bl/index.html','w').write(h)
