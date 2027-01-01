# A clean athletic man from MakeHuman's own public-domain anatomy shapes, in the same point order as the app's bodies.
import numpy as np,json,pickle,base64
from scipy.spatial import cKDTree
R='/home/claude/mh/src/makehuman/data/'
_V0=[];_g=None
for l in open(R+'3dobjs/base.obj'):
    if l.startswith('v '):_V0.append([float(x) for x in l.split()[1:4]])
_V0=np.array(_V0);_m=pickle.load(open('/home/claude/surf/build/m.pkl','rb'));_bv=sorted({a[0] for f in _m['groups']['body'] for a in f});_sk=json.load(open(R+'rigs/default.mhskel'));_W=json.load(open(R+'rigs/default_weights.mhw'))['weights'];_c={}
def _t(n):
    if n not in _c:
        i=[];d=[]
        for l in open(R+'targets/'+n+'.target'):
            p=l.split()
            if len(p)==4 and l[0]!='#':i.append(int(p[0]));d.append([float(x) for x in p[1:]])
        _c[n]=(np.array(i,int),np.array(d,float).reshape(-1,3))
    return _c[n]
_src=['root','spine05','spine04','spine03','spine02','spine01','neck01','neck03','head']+[n+'.'+S for S in 'RL' for n in ['clavicle','upperarm01','upperarm02','lowerarm01','lowerarm02','wrist','upperleg01','upperleg02','lowerleg01','lowerleg02','foot']]
def _rot(ax,a):
    ax=ax/np.linalg.norm(ax);K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
def build(race,muscle,lean,ideal,extra,height=1.77):
    V=_V0.copy()
    def T(n,w):
        if abs(w)>1e-6:i,d=_t(n);V[i]+=w*d
    for r,w in race.items():T(f'macrodetails/{r}-male-young',w)
    for mu,a in(('maxmuscle',muscle),('averagemuscle',1-muscle)):
        for we,b in(('averageweight',1-lean),('minweight',lean)):
            T(f'macrodetails/universal-male-young-{mu}-{we}',a*b);T(f'macrodetails/proportions/male-young-{mu}-{we}-idealproportions',ideal*a*b)
    for n,w in extra.items():
        for q in ([n.replace('l-','l-',1),n.replace('/l-','/r-')] if '/l-' in n else [n]):T(q,w)
    lo=V[_bv].min(0);hi=V[_bv].max(0);V=(V-[0,lo[1],0])*height/(hi[1]-lo[1]);J={k:V[v].mean(0) for k,v in _sk['joints'].items()};B=_sk['bones']
    for S in 'RL':
        jt=lambda n,e:J[B[n+'.'+S][e]]
        mc=[jt(f'metacarpal{i}','tail') for i in(1,2,3,4)];w0=jt('wrist','head');f0=(mc[1]+mc[2])/2-w0;f0/=np.linalg.norm(f0);pn=np.cross(f0,mc[0]-mc[3]);pn/=np.linalg.norm(pn)
        for i in(1,2,3,4,5):
            bs=[f'finger{i}-{k}.{S}' for k in(1,2,3)];o=J[B[bs[0]]['head']] if i>1 else J[B[bs[1]]['head']];d=J[B[bs[2]]['tail']]-o;d-=d@pn*pn;d/=np.linalg.norm(d);a=np.arctan2(np.cross(d,f0)@pn,d@f0)*(.9 if i>1 else .62);M=_rot(pn,a);wt=np.zeros(len(V))
            for n in(bs if i>1 else bs[1:]):
                for v,w in _W.get(n,[]):wt[v]+=w
            wt=np.clip(wt,0,1)[:,None];V=V+wt*((V-o)@M.T+o-V)
    return V,np.array([J[B[n]['head']] for n in _src])
def load(f):
    s=open(f).read();return json.loads(s[s.index('{'):s.rindex('}')+1])
_B=load('/home/claude/surf/body-data.orig.js');_off=np.array(_B['rig']['off']);_P=np.frombuffer(base64.b64decode(_B['body']['p']),np.int16).reshape(-1,3)/32000+_off
_d,_i=cKDTree(_m['V'][_bv]).query(_P);ORDER=np.array(_bv)[_i]
if __name__=='__main__':
    print('match to the app body, mm: median',round(np.median(_d)*1000,2),'max',round(_d.max()*1000,1),'points used',len(np.unique(ORDER)),'of',len(_bv));jm=np.array(_B['rig']['jp']);V,j=build({'asian':1/3,'african':1/3,'caucasian':1/3},.55,0,.5,{});print('same recipe error mm',round(abs(V[ORDER]-_P).max()*1000,1),'joints',round(abs(j-jm).max()*1000,1))
