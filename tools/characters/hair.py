# Tadeo's surf hair: locks that grow from the scalp, fall from the crown, and clump like damp hair
import sys;sys.path[:0]=['/home/claude/surf','/home/claude/surf/bl']
from common import *
from scipy.spatial import cKDTree
m=json.load(open('body/men.json'));J0=load('../jay-data.p18.js') if 0 else None
s=open('jay-data.p18.js').read();JH=json.loads(s[s.index('{'):s.rindex('}')+1])['hair'];IN=.0254
q=P(m['red']['hair']['p'])/IN;f=F(JH);c=np.frombuffer(base64.b64decode(m['red']['hair']['c']),np.uint8).reshape(len(q),-1)[:,3]/255.;u,inv=np.unique(np.round(q,4),axis=0,return_inverse=True);inv=inv.reshape(-1);g=inv[f]
n=np.zeros_like(u);cr=np.cross(u[g[:,1]]-u[g[:,0]],u[g[:,2]]-u[g[:,0]])
for k in range(3):np.add.at(n,g[:,k],cr)
n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9;mid=np.array([0,u[:,1].max()-3.5,u[:,2].mean()]);n*=np.sign((n*(u-mid)).sum(1))[:,None];cu=np.zeros(len(u));cu[inv]=c
T=cKDTree(u);top=u[:,1].max();zm=(u[:,2].max()+u[:,2].min())/2;print('scalp: top',round(top,1),'front-back',u[:,2].min().round(1),u[:,2].max().round(1),'wide',np.ptp(u[:,0]).round(1),'points',len(u))
def surf(x):
    d,i=T.query(x,k=6);w=1/(d+.05)**2;w/=w.sum();b=(u[i]*w[:,None]).sum(0);N=(n[i]*w[:,None]).sum(0);N/=np.linalg.norm(N);return (x-b)@N,N
rng=np.random.default_rng(7);A=np.linalg.norm(cr,axis=1);on=(cu[g].min(1)>.515);pr=np.where(on,A,0);pr/=pr.sum();crown=np.array([.35,top,zm-1.6])
def sample(k,gap):
    out=[]
    for _ in range(40000):
        t=rng.choice(len(g),p=pr);a,b=rng.random(2)
        if a+b>1:a,b=1-a,1-b
        x=u[g[t,0]]+a*(u[g[t,1]]-u[g[t,0]])+b*(u[g[t,2]]-u[g[t,0]])
        if all(np.linalg.norm(x-y)>gap for y in out):out.append(x)
        if len(out)>=k:break
    return out
roots=sample(360,.38);V=[];UV=[];ID=[];TR=[];SEG=7
for r,x0 in enumerate(roots):
    x=x0.copy();h,N=surf(x);z=(x[2]-zm);hi=np.clip((x[1]-(top-3.2))/3.0,0,1);front=np.clip((x[2]-zm-.6)/3,0,1)*hi
    L=(1.45+1.6*hi-.25*front)*rng.uniform(.8,1.2);w=rng.uniform(.42,.78);lay=rng.uniform(.05,.34)*(.45+.55*hi);bend=rng.normal(0,.42);ph=rng.uniform(0,6.28);ds=L/SEG
    d=x-crown;d-=d@N*N;d/=np.linalg.norm(d)+1e-6;side=np.sign(x[0]) if abs(x[0])>.6 else rng.choice([-1,1]);pts=[x.copy()];ns=[N]
    for s_ in range(SEG):
        t=(s_+1)/SEG;fl=d+np.array([side*.62*front+.10*np.sin(ph+x[2]*1.3),-.35-.5*(1-hi)*1.,(.25*front-.35*(1-hi))])*(.35+.5*t)
        b=np.cross(N,fl);b/=np.linalg.norm(b)+1e-9;fl=fl+b*(bend*.45+.35*np.sin(ph+t*4.5));fl-=fl@N*N;fl/=np.linalg.norm(fl);d=.45*d+.55*fl;d/=np.linalg.norm(d);x=x+d*ds
        h,N=surf(x);want=.10+lay+(.30*hi+.16)*np.sin(np.pi*min(1,t*.8))+.10*t*hi;x=x+N*(want-h);pts.append(x.copy());ns.append(N)
    pts=np.array(pts);pts[0]-=ns[0]*.03;tn=np.gradient(pts,axis=0);tn/=np.linalg.norm(tn,axis=1,keepdims=True)
    for k,(a,t_,N_) in enumerate(zip(pts,tn,ns)):
        v=k/SEG;b=np.cross(t_,N_);b/=np.linalg.norm(b)+1e-9;up=np.cross(b,t_);W_=w*(.62+.5*v)*(1-v**2.2)+.025
        for e in(-1,0,1):
            V.append(a+b*e*W_*.5+up*(.085*(1-v*.6) if e==0 else -.05));UV.append(((e+1)/2,v));ID.append(r)
    o=r*(SEG+1)*3
    for k in range(SEG):
        for e in(0,1):i=o+k*3+e;TR+=[(i,i+3,i+1),(i+1,i+3,i+4)]
V=np.array(V)*IN;TR=np.array(TR);N=np.zeros_like(V);cc=np.cross(V[TR[:,1]]-V[TR[:,0]],V[TR[:,2]]-V[TR[:,0]])
for k in range(3):np.add.at(N,TR[:,k],cc)
N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-12;out=np.array([surf(x/IN)[1] for x in V]);fl_=(cc*out[TR].sum(1)).sum(1)<0;TR[fl_]=TR[fl_][:,::-1];N*=np.where((N*out).sum(1)<0,-1,1)[:,None];N=.55*N+.45*out;N/=np.linalg.norm(N,axis=1,keepdims=True)
e=lambda a,t:base64.b64encode(np.ascontiguousarray(a).astype(t).tobytes()).decode()
m['locks']=dict(p=e(np.round((V-off)*32000),np.int16),n=e(np.round(N*127),np.int8),uv=e(np.round(np.array(UV)*255),np.uint8),id=e(np.array(ID)%251,np.uint8),f=e(TR,np.uint16));json.dump(m,open('body/men.json','w'));print('locks',len(roots),'triangles',len(TR),'KB',len(json.dumps(m['locks']))//1024)
