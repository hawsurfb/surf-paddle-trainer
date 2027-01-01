# arms to natural length and thickness, then the torso to an even taper from shoulder blades to waist
_u,_ix,_inv=np.unique(np.round(pm['red'],5),axis=0,return_index=True,return_inverse=True);_inv=_inv.reshape(-1);_g=_inv[F];_e=np.concatenate([_g[:,[0,1]],_g[:,[1,2]],_g[:,[2,0]]]);_e=np.concatenate([_e,_e[:,::-1]]);_A=coo_matrix((np.ones(len(_e)),(_e[:,0],_e[:,1])),shape=(len(_u),)*2).tocsr();_A.data[:]=1;_A=diags(1/np.asarray(_A.sum(1)).ravel())@_A
def spread(x,n,w=None):
    x=x[_ix];x=x if x.ndim>1 else x[:,None]
    for i in range(n):y=.4*x+.6*(_A@x);x=y if w is None else x+(y-x)*w[_ix][:,None]
    return x[_inv]
ARMS=np.clip(spread(arm,26)[:,0],0,1)
def girths(k,p):
    for side in 'R':
        ok=W1(*LR('ua1','ua2','la1','la2','hand'))*(p[:,0]<0);S_,E_,H_=[jn[IX[n+side]] for n in('ua1','la1','hand')];print(k,'arm round',{q:round(tri_girth(p,S_+(E_-S_)*q if q<1 else E_+(H_-E_)*(q-1),(E_-S_ if q<1 else H_-E_)/np.linalg.norm(E_-S_ if q<1 else H_-E_),ok>.5),1) for q in(.3,.45,.62,.85,.97,1.1,1.2,1.3,1.5,1.7,1.85,1.95)})
def craft(k,p,c):
    a=c['arm'];p=p.copy();d=np.zeros_like(p);girths(k+' base',p)
    for side in 'RL':
        o=[jn[IX[n+side]].copy() for n in('ua1','ua2','la1','la2','hand')];u=o[2]-o[0];u/=np.linalg.norm(u);f=o[4]-o[2];f/=np.linalg.norm(f);fu,ff,fh=a['len'];n=[o[0],o[0]+fu*(o[1]-o[0]),None,None,None];n[2]=o[0]+fu*(o[2]-o[0]);n[3]=n[2]+ff*(o[3]-o[2]);n[4]=n[2]+ff*(o[4]-o[2])
        for i,b in enumerate(('ua1','ua2','la1','la2','hand')):
            v=p-o[i];ax,g=(u,fu) if i<2 else (f,ff);t=(g-1)*(v@ax)[:,None]*ax if i<4 else (fh-1)*v
            d+=W1(b+side)[:,None]*(n[i]-o[i]+t);jn[IX[b+side]]=n[i]
    # shoulders a little narrower and lower: the collar bone is shortened, and the arm rides along
    for side,sg in(('R',-1),('L',1)):
        c0=jn[IX['clav'+side]].copy();s0=jn[IX['ua1'+side]].copy();mv=np.array([-sg*a['in'],-a['drop'],0.])*IN;v=s0-c0;t=np.clip((p-c0)@v/(v@v),0,1.0);aw=sum(W1(b+side) for b in('ua1','ua2','la1','la2','hand'));d+=((aw+W1('clav'+side)*t)[:,None])*mv
        for b in('ua1','ua2','la1','la2','hand'):jn[IX[b+side]]=jn[IX[b+side]]+mv
    p=p+d;q=limb_fit(p,jn,['ua1','la1','hand'],['ua1','ua2','la1','la2','hand'],{float(x):v for x,v in a['round'].items()},(.12,2.06,1,1));p=p+spread(q-p,8)
    # torso: one smooth width curve and one smooth depth curve
    p1=p.copy();G={float(y):v for y,v in c['torso'].items()};ys=sorted(G)
    for it in range(4):
        y=p1[:,1]/IN;r=[]
        for h in ys:m=(abs(y-h)<.6)&(arm<.3);s=p1[m];r.append((G[h][0]/(np.ptp(s[:,0])/IN),G[h][1]/(np.ptp(s[:,2])/IN),(s[:,2].max()+s[:,2].min())/2))
        r=np.array(r);b=np.clip(1-ARMS*1.15-head,0,1)*ss(ys[0]-4,ys[0]+1,y)*(1-ss(ys[-1]-.3,ys[-1]+3,y));o=np.zeros_like(p1);o[:,0]=p1[:,0]*(curve(y,ys,r[:,0])-1)*b;o[:,2]=(p1[:,2]-curve(y,ys,r[:,2]))*(curve(y,ys,r[:,1])-1)*b;p1=p1+spread(o,10)
    girths(k,p1);return p1

def mood(c): # a small change of expression, from MakeHuman's own face shapes
    f=c.get('face')
    if not f:return 0
    a=c;V,_=athlete.build(a['race'],a['muscle'],a['lean'],a['ideal'],a['extra']);e=dict(a['extra']);e.update(f);U,_=athlete.build(a['race'],a['muscle'],a['lean'],a['ideal'],e);d=(U-V)[athlete.ORDER];d=d*ss(.5,.9,W1('head'))[:,None];print('face moves at most mm',round(np.linalg.norm(d,axis=1).max()*1000,1));return d
