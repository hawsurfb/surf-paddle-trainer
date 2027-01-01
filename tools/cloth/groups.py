# muscle view: five color groups by job. Color says which group, brightness says how hard it works. Only reachable with no water.
import numpy as np,json,sys
M1=np.array([[4.0767416621,-3.3077115913,.2309699292],[-1.2684380046,2.6097574011,-.3413193965],[-.0041960863,-.7034186147,1.7076147010]])
def lch(L,C,h):
    while True:
        a,b=C*np.cos(np.radians(h)),C*np.sin(np.radians(h));l=np.array([L+.3963377774*a+.2158037573*b,L-.1055613458*a-.0638541728*b,L-.0894841775*a-1.2914855480*b])**3;r=M1@l
        if r.min()>=-1e-4 and r.max()<=1.0001:return r.clip(0,1)
        C-=.002
G=[('Pull','Drag the board past your hands.',30,[1,2]),('Arms','Finish the pull and keep the hand firm.',84,[3,15,14]),('Shoulders','Carry the arm out and around.',258,[4,5,6,9]),('Shoulder blades','Slide and set the blade for a long reach.',330,[17,7,8]),('Holding steady','Keep the chest, head and legs up.',172,[10,16,13,11,12])]
RL=.30;HL={30:.63,84:.77,258:.63,330:.66,172:.74}
rest={};hot={}
REST,HOT=lch(.335,.105,26),lch(.505,.175,27) # natural muscle tissue: deep red at rest, fresh bright red at work. One color for all, the groups stay in the list.
for n,d,h,ids in G:
    for i in ids:rest[i]=REST;hot[i]=HOT
srgb=lambda r:'#%02x%02x%02x'%tuple(int(round(255*(12.92*x if x<=.0031308 else 1.055*x**(1/2.4)-.055))) for x in r)
if __name__=='__main__':
    p='/home/claude/surf/site/';s=open(p+'app.js').read()
    def R(a,b,n=1):
        global s;assert s.count(a)==n,(a[:90],s.count(a));s=s.replace(a,b)
    V=lambda d:'['+','.join('new THREE.Vector3(%s)'%','.join('%.4f'%x for x in d.get(i,np.zeros(3))) for i in range(18))+']'
    R("U={uAct:{value:act},","U={uRest:{value:"+V(rest)+"},uHot:{value:"+V(hot)+"},uAct:{value:act},")
    R("uniform float uAct[36];uniform float uM,uIso;","uniform float uAct[36];uniform vec3 uRest[18],uHot[18];uniform float uM,uIso;")
    R("vec3 rest=vec3(.30,.030,.027),hot=vec3(.98,.070,.006),m=mix(rest,hot,smoothstep(.20,.98,a))*(.20+1.02*f);","vec3 rest=uRest[k/2],hot=uHot[k/2],m=mix(rest,hot,smoothstep(.20,.98,a))*(.30+.85*f);")
    R("mGlow=on*uM*f*(hot*a*a*.34+rest*.07);","mGlow=on*uM*f*hot*a*a*.20;")
    # names and bars take the color of their group
    R("fix:true,a:glow[id*2+o]}","fix:true,a:glow[id*2+o],col:GCOL[id]}")
    R("T.b.style.opacity=e.toFixed(2);T.s","T.b.style.background=o.col;T.b.style.opacity=(.35+.65*e).toFixed(2);T.s")
    R("const tagsEl=$('tags')","const GCOL={};for(const[,,col,ids]of COPY.groups)for(const i of ids)GCOL[i]=col;\nconst tagsEl=$('tags')")
    R("'<h2>Muscles at work</h2><p>Bars show estimated effort at this moment. Tap one to see it alone.</p>'+COPY.mus.map(m=>`<button","'<h2>Muscles at work</h2><p>Brighter red means working harder, by our estimate. Tap one to see it alone.</p>'+COPY.groups.map(([gn,gd,col,ids])=>`<h3 class=\"mg\">${gn}</h3><p class=\"mgd\">${gd}</p>`+ids.map(id=>COPY.mus.find(m=>m[0]===id)).map(m=>`<button")
    R("<b>${m[1]}</b><u><i></i></u><span>${m[2]} Connects: ${m[3]}.</span></button>`).join('');","<b>${m[1]}</b><u><i style=\"background:${col}\"></i></u><span>${m[2]} Connects: ${m[3]}.</span></button>`).join('')).join('');")
    # only with no water
    R("b.title='Water: '+SEAS[v][0];dirty=true;","b.title='Water: '+SEAS[v][0];dirty=true;\n  // the muscle view lives only here, with no water: its button and its notes are gone everywhere else\n  {const on=v==='dry';$('bMus').hidden=!on;$('sTab').querySelector('[data-v=mus]').hidden=!on;if(!on){if(S.mus){S.mus=false;S.iso=0;slotKey='';$('bMus').setAttribute('aria-pressed',false)}if(S.notes)S.notes()}}")
    R("let barEls=[];","let barEls=[];S.notes=()=>{if(tab==='mus'){tab='coach';setTab(tab);if($('sheet').classList.contains('open'))sheet()}};")
    R('window.__spt={glow,','window.__spt={setSea,glow,')
    open(p+'app.js','w').write(s)
    c=open(p+'content.js').read();a=" // id, name, what it does, where it connects\n";assert c.count(a)==1
    c=c.replace(a," // group, what it does, color, muscles in it\n groups:"+json.dumps([[n,d,srgb(HOT),ids] for n,d,h,ids in G],separators=(',',':'))+",\n"+a);open(p+'content.js','w').write(c)
    h=open(p+'index.html').read();a=".mus b{font-weight:600}";assert h.count(a)==1
    h=h.replace(a,"#bMus[hidden],#sTab [hidden]{display:none}.mg{display:flex;align-items:center;gap:9px;margin:22px 0 0;font-size:18px;font-weight:600}.mg i{width:14px;height:14px;border-radius:50%;flex:none}.mgd{margin:2px 0 6px;color:var(--mute)}"+a).replace('preview 32','preview 34');open(p+'index.html','w').write(h)
    print([(n,srgb(rest[i[0]]),srgb(hot[i[0]])) for n,_,_,i in G])
