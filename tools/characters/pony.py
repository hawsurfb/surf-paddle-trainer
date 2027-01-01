# keep Diajour's ponytail lying on her back with the shorter neck: push it out of the suit in nine poses, then carry that back to its resting shape
import sys;sys.path.insert(0,'/home/claude/surf/bl')
from common import *
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix,diags
raw=open('site/mia-data.js').read();i=raw.index('{');j=raw.rindex('}')+1;M=json.loads(raw[i:j]);IN=.0254
MB9=json.load(open('bl/b9.json'));BM=[np.array(v).reshape(-1,4,4).transpose(0,2,1) for v in MB9.values()]
T=M['pony'];p=P(T['p']);w=W(T);f=F(T);S=M['suit'];sp=P(S['p']);sw=W(S);sf=F(S);bp=P(M['body']['p']);bw=W({**B['body'],**{k:M['body'][k] for k in('i','w') if k in M['body']}});bf=F(B['body'])
back=lambda q:q
def nrm(v,t):
    u,inv=np.unique(np.round(v,6),axis=0,return_inverse=True);inv=inv.reshape(-1);c=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]);a=np.zeros((len(u),3))
    for k in range(3):np.add.at(a,inv[t[:,k]],c)
    a=a[inv];return a/(np.linalg.norm(a,axis=1,keepdims=True)+1e-12)
u,ix,inv=np.unique(np.round(p,5),axis=0,return_index=True,return_inverse=True);inv=inv.reshape(-1);g=inv[f];e=np.concatenate([g[:,[0,1]],g[:,[1,2]],g[:,[2,0]]]);e=np.concatenate([e,e[:,::-1]]);A=coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(len(u),)*2).tocsr();A.data[:]=1;A=diags(1/np.maximum(1,np.asarray(A.sum(1)).ravel()))@A
def depth(q0,show=False):
    worst=[];out=[]
    for m in BM:
        q=skin(q0,w,m);s=np.concatenate([skin(sp,sw,m),skin(bp,bw,m)]);n=np.concatenate([nrm(s[:len(sp)],sf),nrm(s[len(sp):],bf)]);k=s[:,1]>-9
        d,i_=cKDTree(s).query(q,k=5);h=((q[:,None]-s[i_])*n[i_]).sum(2);ww=1/(d+.003)**2;ww/=ww.sum(1,keepdims=True);H=(h*ww).sum(1);H[d[:,0]>.05]=.05;Nn=(n[i_]*ww[...,None]).sum(1);Nn/=np.linalg.norm(Nn,axis=1,keepdims=True);worst.append(H);out.append((H,Nn))
    return worst,out
U=(M['pony'].get('uv'));v=b64(U,np.uint16).reshape(-1,2)[:,1]/65535. if U else None;print('tail points',len(p),'bones',{names[k]:round(float(w[:,k].mean()),2) for k in range(NB) if w[:,k].max()>.05})
a,_=depth(p);print('before: deepest in per pose',[round(float(-x.min()/IN),2) for x in a],'share under',[round(float((x<0).mean()),2) for x in a])
q0=p.copy()
for it in range(14):
    _,o=depth(q0);D=np.zeros_like(q0);C=np.zeros(len(q0))
    for m,(H,N) in zip(BM,o):
        need=np.maximum(0,.0045-H);R=np.einsum('vb,bij->vij',w,m)[:,:3,:3];D+=np.linalg.solve(R,(N*need[:,None])[...,None])[...,0]*need[:,None];C+=need
    D=np.where(C[:,None]>0,D/np.maximum(C,1e-9)[:,None],0);d=D[ix]
    for k in range(10):d=.45*d+.55*np.asarray(A@d)
    q0=q0+d[inv]*1.5
a,_=depth(q0);print('after: deepest in per pose',[round(float(-x.min()/IN),2) for x in a],'share under',[round(float((x<0).mean()),2) for x in a],'moved at most in',round(float(np.linalg.norm(q0-p,axis=1).max()/IN),2))
c=np.round((q0-off)*32000);assert abs(c).max()<32767;T['p']=base64.b64encode(c.astype(np.int16).tobytes()).decode()
n0=nrm(p,f);old=b64(T['nr'],np.int8).reshape(len(p),-1);n1=nrm(q0,f);sg=np.sign((n0*old[:,:3]).sum(1))[:,None];sg[sg==0]=1;r=old.copy();r[:,:3]=np.clip(np.round(n1*sg*127),-127,127);T['nr']=base64.b64encode(r.tobytes()).decode()
open('site-dj/mia-data.js','w').write(raw[:i]+json.dumps(M,separators=(',',':'))+raw[j:])
