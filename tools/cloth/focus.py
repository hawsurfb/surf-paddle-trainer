# muscle view: muscles come forward, skin and clothes keep their own color and sit back a little
import shutil,sys
src,dst,sk,cl=sys.argv[1:5]
if src!=dst:shutil.rmtree(dst,ignore_errors=True);shutil.copytree(src,dst)
s=open(dst+'/app.js').read()
def R(a,b):
    global s;assert s.count(a)==1,(a[:80],s.count(a));s=s.replace(a,b)
R("uniform float uM,uIso;vec3 mGlow;","uniform float uM,uIso;vec3 mGlow;float mOn=0.;")
i=s.index("   vec3 rest=vec3(.30,.065,.055)");j=s.index("}`;",i)
s=s[:i]+"""   vec3 rest=vec3(.30,.030,.027),hot=vec3(.98,.070,.006),m=mix(rest,hot,smoothstep(.20,.98,a))*(.20+1.02*f);
   c=mix(c,m,on*uM);mOn=on;mGlow=on*uM*f*(hot*a*a*.34+rest*.07);"""+s[j:]
R("const THUMB=.42;function wear(k){","""// In the muscle view skin, hair and clothes keep their own color but sit back a little: less shine, a touch darker. The muscles come forward.
{const done=new Set();for(const k in RIDERS)for(const[set,dim]of[[RIDERS[k].all,"""+sk+"""],[RIDERS[k].cloth,"""+cl+"""]])for(const r of set)r.traverse(o=>{const a=o.material;if(!o.isMesh||done.has(a))return;done.add(a);const was=a.onBeforeCompile,key=a.customProgramCacheKey;
  a.onBeforeCompile=(s,r)=>{was.call(a,s,r);s.uniforms.uM=U.uM;const own=s.fragmentShader.includes('float mOn'),i=s.fragmentShader.lastIndexOf('}');
    s.fragmentShader=(own?'':'uniform float uM;float mOn=0.;\\n')+s.fragmentShader.slice(0,i).replace('#include <lights_physical_fragment>','roughnessFactor=mix(roughnessFactor,.92,uM*(1.-mOn));\\n#include <lights_physical_fragment>')+`{float g=uM*(1.-mOn),l=dot(gl_FragColor.rgb,vec3(.3,.6,.1));gl_FragColor.rgb=mix(gl_FragColor.rgb,max(vec3(0.),mix(vec3(l),gl_FragColor.rgb,1.10))*${dim.toFixed(2)},g);}\\n}`};
  a.customProgramCacheKey=()=>'back'+dim+(key===THREE.Material.prototype.customProgramCacheKey?was.toString():key.call(a))})}
const THUMB=.42;function wear(k){""")
open(dst+'/app.js','w').write(s)
