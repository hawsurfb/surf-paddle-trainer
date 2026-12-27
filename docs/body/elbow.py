# Red shorts: give the arms real shape. Blend in arm muscle, then add the point of the elbow and the hollow above it.
import json,re,base64,numpy as np
g=lambda f,n:json.loads(re.search(r'window\.'+n+r'=(\{.*\});?\s*$',open(f).read(),re.S).group(1))
b=g('site-v1.3p1/body-data.js','BODY');j=g('site/jay-data.js','JAY');O=np.array(b['rig']['off'])
D=lambda s,t,w:np.frombuffer(base64.b64decode(s),t).reshape(-1,w);E=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
P=D(b['body']['p'],np.int16,3)/32000+O;Q=D(j['body']['p'],np.int16,3)/32000+O;F=D(b['body']['f'],np.uint16,3).astype(int)
N0=D(b['body']['nr'],np.int8,3)/127.;jp=dict(zip(b['rig']['names'],np.array(b['rig']['jp'])))
i=D(b['body']['i'],np.uint8,4);w=D(b['body']['w'],np.uint8,4)/255.;A=[b['rig']['names'].index(n+s) for n in('ua1','ua2','la1','la2') for s in'RL'];arm=(w*np.isin(i,A)).sum(1)
V=P+(Q-P)*(.62*np.clip(arm*1.3,0,1))[:,None]
for s in'RL':
    e=jp['la1'+s];u=e-jp['ua1'+s];u/=np.linalg.norm(u);back=np.array([0,0,-1.]);back-=back@u*u;back/=np.linalg.norm(back);r=V-e;t=r@u;pe=r-t[:,None]*u;c=(pe@back)/(np.linalg.norm(pe,axis=1)+1e-9);near=(np.linalg.norm(r,axis=1)<.14)&(arm>.5);sd=pe-(pe@back)[:,None]*back;lat=np.linalg.norm(sd,axis=1)
    f=near*np.clip(c,0,1)**1.5
    V=V+N0*(f*(.0085*np.exp(-((t+.004)/.019)**2)*np.exp(-(lat/.019)**2)-.0038*np.exp(-((t+.047)/.022)**2)*np.exp(-(lat/.022)**2)))[:,None]
    q=near*np.clip(1-np.abs(c),0,1);V=V+N0*(q*.0036*np.exp(-((t+.008)/.018)**2))[:,None] # the two bony sides
k,inv=np.unique(np.round(P*20000).astype(int),axis=0,return_inverse=True);inv=inv.ravel();fm=inv[F];n=np.zeros((len(k),3));c=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);[np.add.at(n,fm[:,x],c) for x in range(3)];n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12;N=n[inv]
if (N*N0).sum()<0:N=-N
b['body']['p']=E(np.round((V-O)*32000).astype(np.int16));b['body']['nr']=E(np.round(N*127).astype(np.int8))
open('site/body-data.js','w').write('// Surfer body: MakeHuman base mesh (CC0), reshaped, re-rigged and muscle-mapped for this page.\nwindow.BODY='+json.dumps(b,separators=(',',':'))+';\n');print('max move mm',np.linalg.norm(V-P,axis=1).max()*1000)
