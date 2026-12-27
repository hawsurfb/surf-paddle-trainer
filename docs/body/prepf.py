import numpy as np, json, pickle
R='/home/claude/mh/src/makehuman/data/'
V=[];VT=[];groups={};g=None
for l in open(R+'3dobjs/base.obj'):
    p=l.split()
    if not p: continue
    if p[0]=='v': V.append([float(x) for x in p[1:4]])
    elif p[0]=='vt': VT.append([float(x) for x in p[1:3]])
    elif p[0]=='g': g=p[1]
    elif p[0]=='f': groups.setdefault(g,[]).append([[int(a or 0)-1 for a in q.split('/')[:2]] for q in p[1:]])
V=np.array(V);VT=np.array(VT)
def tgt(n,w):
    for l in open(R+'targets/macrodetails/'+n+'.target'):
        if l[0]=='#': continue
        p=l.split()
        if len(p)==4: V[int(p[0])]+=w*np.array([float(x) for x in p[1:]])
import os
tgt('asian-female-young',1.);cw=float(os.environ.get('LEAN','.45'))
tgt('universal-female-young-averagemuscle-averageweight',1-cw);tgt('universal-female-young-averagemuscle-minweight',cw)
tgt('proportions/female-young-averagemuscle-averageweight-idealproportions',.55*(1-cw));tgt('proportions/female-young-averagemuscle-minweight-idealproportions',.55*cw)
CUP=.18
tgt('../breast/female-young-averagemuscle-averageweight-maxcup-averagefirmness',CUP*(1-cw));tgt('../breast/female-young-averagemuscle-minweight-maxcup-averagefirmness',CUP*cw)
sk=json.load(open(R+'rigs/default.mhskel')); W=json.load(open(R+'rigs/default_weights.mhw'))['weights']
body=groups['body']; bv=sorted({a[0] for f in body for a in f})
lo=V[bv].min(0);hi=V[bv].max(0); s=1.702/(hi[1]-lo[1]); V=(V-[0,lo[1],0])*s
J={k:V[v].mean(0) for k,v in sk['joints'].items()}
# paddle hand: bring the fingers and thumb together
def rot(ax,a):
    ax=ax/np.linalg.norm(ax);K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
B=sk['bones']
for S in 'RL':
    jt=lambda n,e:J[B[n+'.'+S][e]]
    mc=[jt(f'metacarpal{i}','tail') for i in(1,2,3,4)];w0=jt('wrist','head')
    f0=(mc[1]+mc[2])/2-w0;f0/=np.linalg.norm(f0);pn=np.cross(f0,mc[0]-mc[3]);pn/=np.linalg.norm(pn)
    for i in (1,2,3,4,5):
        bs=[f'finger{i}-{k}.{S}' for k in(1,2,3)];o=J[B[bs[0]]['head']] if i>1 else J[B[bs[1]]['head']]
        d=J[B[bs[2]]['tail']]-o;d-=d@pn*pn;d/=np.linalg.norm(d)
        a=np.arctan2(np.cross(d,f0)@pn,d@f0)*(.9 if i>1 else .62);M=rot(pn,a);wt=np.zeros(len(V))
        for n in (bs if i>1 else bs[1:]):
            for v,w in W.get(n,[]):wt[v]+=w
        wt=np.clip(wt,0,1)[:,None];V=V+wt*((V-o)@M.T+o-V)
# reduced skeleton
names=['root','sp5','sp4','sp3','sp2','sp1','nk1','nk2','head']
par=[-1,0,1,2,3,4,5,6,7]
src=['root','spine05','spine04','spine03','spine02','spine01','neck01','neck03','head']
for S in 'RL':
    b=len(names)
    names+= [n+S for n in ['clav','ua1','ua2','la1','la2','hand','th1','th2','ca1','ca2','foot']]
    par+= [5,b,b+1,b+2,b+3,b+4,0,b+6,b+7,b+8,b+9]
    src+= [n+'.'+S for n in ['clavicle','upperarm01','upperarm02','lowerarm01','lowerarm02','wrist','upperleg01','upperleg02','lowerleg01','lowerleg02','foot']]
idx={a:i for i,a in enumerate(src)}
def mp(n):
    while n not in idx:
        if n.startswith('shoulder01'): return idx['clavicle.'+n[-1]]
        if n.startswith('neck02'): return idx['neck01']
        n=sk['bones'][n]['parent']
        if n is None: return 0
    return idx[n]
jp=np.array([J[sk['bones'][n]['head']] for n in src])
tails={n:J[sk['bones'][m]['tail']].tolist() for n,m in zip(names,src)}
WM=np.zeros((len(V),len(names)))
for b,l in W.items():
    i=mp(b)
    for v,w in l: WM[v,i]+=w
WM/=np.maximum(WM.sum(1,keepdims=True),1e-9)
pickle.dump(dict(V=V,VT=VT,groups=groups,names=names,par=par,jp=jp,tails=tails,WM=WM),open('mf.pkl','wb'))
for n,p in zip(names,jp): print(n,p.round(3))
print('tail hand',tails['handR'], 'bbox',V[bv].min(0),V[bv].max(0),len(bv),len(body))
T=np.array([[f[0][0],f[i][0],f[i+1][0]] for f in body for i in range(1,len(f)-1)]);vol=np.einsum('ij,ij->i',V[T[:,0]],np.cross(V[T[:,1]],V[T[:,2]])).sum()/6
print('height in',(V[bv][:,1].max()-V[bv][:,1].min())*39.37,'weight lb',abs(vol)*1010*2.2046)
def girth(y,mx=.2):
    from scipy.spatial import ConvexHull
    E=np.vstack([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]);A,B_=V[E[:,0]],V[E[:,1]];k=(A[:,1]-y)*(B_[:,1]-y)<0;t=((y-A[k,1])/(B_[k,1]-A[k,1]))[:,None];p=(A[k]+(B_[k]-A[k])*t)[:,[0,2]];p=p[np.abs(p[:,0])<mx];return ConvexHull(p).area*39.37
g=[(round(y,3),round(girth(y),1)) for y in np.arange(.78,1.36,.02)];print(g)
u=np.array([VT[a[1]] for f in body for a in f]);print('uv',u.min(0),u.max(0))
