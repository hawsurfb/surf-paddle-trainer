import sys;sys.path.insert(0,"/home/claude/surf")
# Builds Jay and Tadeo from Diajour's proportions: her skeleton and build, scaled to their height, blended with the male body, then set to a slim surfer's measures.
import json,base64,numpy as np,sys
from scipy.spatial import cKDTree
from scipy.interpolate import PchipInterpolator
def curve(x,xs,ys):return PchipInterpolator(xs,ys)(np.clip(x,xs[0],xs[-1]))
IN=.0254
def load(f):
    s=open(f).read();return json.loads(s[s.index('{'):s.rindex('}')+1]),s[:s.index('{')],s[s.rindex('}')+1:]
B,_,_=load('body-data.orig.js');J,_,_=load('jay-data.p18.js');M,_,_=load('site/mia-data.js')
off=np.array(B['rig']['off']);names=B['rig']['names'];IX={n:i for i,n in enumerate(names)}
P=lambda s:np.frombuffer(base64.b64decode(s),np.int16).reshape(-1,3)/32000+off
U8=lambda s,k=4:np.frombuffer(base64.b64decode(s),np.uint8).reshape(-1,k)
F=np.frombuffer(base64.b64decode(B['body']['f']),np.uint16).reshape(-1,3).astype(int)
I=U8(B['body']['i']).astype(int);W=U8(B['body']['w'])/255.;W=W/W.sum(1,keepdims=True)
jm=np.array(B['rig']['jp']);jd0=np.array(M['rig']['jp']);pd0=P(M['body']['p'])
pm={'red':P(B['body']['p']),'jay':P(J['body']['p'])}
H=pm['red'][:,1].max()-pm['red'][:,1].min();Hd=pd0[:,1].max()-pd0[:,1].min();sc=H/Hd
y0=pm['red'][:,1].min();jd=(jd0-[0,pd0[:,1].min(),0])*sc+[0,y0,0];pd=(pd0-[0,pd0[:,1].min(),0])*sc+[0,y0,0]
# joints: how far each goes from the old male skeleton toward hers
bj=np.array([0 if n in('head','nk2') else .25 if n=='nk1' else .62 if n[:2] in('ua','la') or n.startswith('hand') else .5 if n.startswith('clav') else .55 for n in names])[:,None]
jn=jm+(jd-jm)*bj
jn[:,0][[i for i,n in enumerate(names) if n in('root','sp1','sp2','sp3','sp4','sp5','nk1','nk2','head')]]=0
for n,k in(('th1',.95),('th2',.93),('ca1',.87),('ca2',.87),('foot',.87)):
    for side in 'RL':jn[IX[n+side],0]*=k # legs a little closer together, so the thighs meet
W1=lambda *ns:sum((W*(I==IX[n])).sum(1) for n in ns)
LR=lambda *b:[x+s for x in b for s in 'RL']
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def tri_girth(p,o,n,ok):
    t=F[ok[F].all(1)];v=p[t]-o;h=v@n;L=0
    for a,b in((0,1),(1,2),(2,0)):pass
    s=(h>0).sum(1);c=(s==1)|(s==2);v=p[t[c]];h=h[c];pts=[]
    for a,b in((0,1),(1,2),(2,0)):
        m=(h[:,a]*h[:,b]<0);q=np.full((len(h),3),np.nan);u=(h[m,a]/(h[m,a]-h[m,b]))[:,None];q[m]=v[m,a]+(v[m,b]-v[m,a])*u;pts.append(q)
    q=np.stack(pts,1);ok2=~np.isnan(q[:,:,0]);d=0
    for r,k in zip(q,ok2):
        r=r[k]
        if len(r)==2:d+=np.linalg.norm(r[0]-r[1])
    return d/IN
def limb_fit(p,j,chain,weights,target,ends):
    # target: {position along the chain (0..n): inches round}; scales each cross-section about the bone
    for side in 'RL':
        js=np.array([j[IX[c+side]] for c in chain]);ok=W1(*[w+side for w in weights])
        for it in range(3):
            T=sorted(target);r=[]
            for t in T:
                k=min(int(t),len(js)-2);d=js[k+1]-js[k];o=js[k]+d*(t-k);g=tri_girth(p,o,d/np.linalg.norm(d),ok>.5);r.append(target[t]/g if g>1 else 1)
            best=np.full(len(p),9.);ax=np.zeros_like(p);u=np.zeros(len(p))
            for k in range(len(js)-1):
                d=js[k+1]-js[k];t=np.clip((p-js[k])@d/(d@d),0,1);c=js[k]+t[:,None]*d;q=np.linalg.norm(p-c,axis=1);m=q<best;best[m]=q[m];ax[m]=c[m];u[m]=k+t[m]
            s=curve(u,[ends[0]]+T+[ends[1]],[1 if ends[2] else r[0]]+r+[1 if ends[3] else r[-1]])
            p=p+(p-ax)*((s-1)*np.clip(ok,0,1))[:,None]
    return p
arm=W1(*LR('ua1','ua2','la1','la2','hand'));leg=W1(*LR('th1','th2','ca1','ca2','foot'));head=W1('head','nk2')+.5*W1('nk1')
def level(p,y):
    m=(abs(p[:,1]/IN-y)<.8)&(arm<.4);q=p[m];return 2*abs(q[:,0]).max()/IN,(q[:,2].max()-q[:,2].min())/IN,(q[:,2].max()+q[:,2].min())/2
def outline(p,goal):
    for it in range(4):
        ys=sorted(goal);r=[]
        for y in ys:w,d,c=level(p,y);r.append((goal[y][0]/w,goal[y][1]/d,c))
        r=np.array(r);y=p[:,1]/IN;S=np.minimum(np.linalg.norm(p-jn[IX['ua1R']],axis=1),np.linalg.norm(p-jn[IX['ua1L']],axis=1))
        b=np.clip(1-arm-head+.5*arm*(1-ss(.07,.16,S)),0,1)*ss(ys[0]-4,ys[0],y)*(1-ss(ys[-1],ys[-1]+1.5,y))
        p=p.copy();p[:,0]+=p[:,0]*(curve(y,ys,r[:,0])-1)*b;c=curve(y,ys,r[:,2]);p[:,2]+=(p[:,2]-c)*(curve(y,ys,r[:,1])-1)*b
    return p
def volume(p):t=p[F];return abs(np.einsum('ij,ij->i',t[:,0],np.cross(t[:,1],t[:,2])).sum()/6)*1000*2.2046
def normals(p,key):
    u,inv=np.unique(np.round(key,5),axis=0,return_inverse=True);inv=inv.reshape(-1);f=F
    return _n(p,f,inv,len(u))
def _n(p,f,inv,n):
    c=np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]]);a=np.zeros((n,3))
    for k in range(3):np.add.at(a,inv[f[:,k]],c)
    a/=np.linalg.norm(a,axis=1,keepdims=True)+1e-12;return a[inv]
CFG=json.load(open('body/men.cfg.json'));out={}
# HEAD AND NECK, rebuilt. All three bodies share the same points, so the neck is hers, made fuller and a little shorter, and the back and top of the skull lean toward hers.
NK=CFG['neck'];YT=pm['red'][:,1].max()/IN;hj,hjd=jm[IX['head']],jd[IX['head']]
YB=NK['base']*IN;vy=NK['tall'];sq=lambda q:np.stack([q[...,0],np.where(q[...,1]>YB,YB+(q[...,1]-YB)*vy,q[...,1]),q[...,2]],-1)
HS=sq(jd[IX['head']])+np.array(NK['shift'])*IN-hj # how far the whole head travels
for n in('nk1','nk2','head'):jn[IX[n]]=sq(jd[IX[n]])+np.array(NK['shift'])*IN*{'nk1':.35,'nk2':.75,'head':1}[n];jn[IX[n],0]=0
def skullmix():
    p=pm['red'];hw=W1('head');m=hw>.9;a=p[m];b=(pd[m]-hjd);ha=a[:,1].max()-hj[1];k=ha/b[:,1].max();q=b*k+hj;yy=a[:,1]/IN;v=a/IN-[0,YT-4,2.1]
    side=ss(2.3,2.9,abs(v[:,0]))*(1-ss(.4,1.3,v[:,1]));face=ss(1.0,2.8,v[:,2])*(1-ss(.6,2.4,v[:,1]));low=1-ss(-3.2,-.8,v[:,1]);w=NK['skull']*(1-side)*(1-face)*(1-low)
    r=a+(q-a)*w[:,None];ys=np.linspace(-1,3.9,15);rv=r/IN-[0,YT-4,2.1];up=rv[:,1];cw=np.array([abs(rv[(abs(up-y)<.28)&~((abs(rv[:,0])>2.95)&(up<.9)),0]).max() for y in ys]);tw=3.12*(1-(np.clip(ys,0,3.93)/4.0)**2.7)**(1/2.7)
    ra=np.interp(up,ys,np.clip(1+(tw/cw-1)*NK['round'],1,1.35))-1;r[:,0]*=1+ra*ss(-.6,.6,up)*(1-side);print('crown widened by',np.round(ra.max(),2));r[:,2]+=NK['back']*IN*-ss(.3,3.2,-v[:,2])*(1-low);d=np.zeros_like(p);d[m]=r-a;return d
SK=skullmix()
def neckbuild(p,p0,c):
    hw=W1('head');yy=p0[:,1]/IN;n=sq(pd.copy())+np.array(NK['shift'])*IN*ss(YB/IN,62,pd[:,1]/IN)[:,None]
    ys=np.array([jn[IX[a]][1] for a in('sp1','nk1','nk2','head')]);zs=np.array([jn[IX[a]][2] for a in('sp1','nk1','nk2','head')]);zc=np.interp(n[:,1],ys,zs)+np.interp(n[:,1]/IN,[54,57,60,63],[.9,1.0,.7,.3])*IN
    r=np.stack([n[:,0],n[:,2]-zc],1);R=np.linalg.norm(r,axis=1)+1e-9;add=c['neckadd']*IN*(1-ss(2.7*IN,5.2*IN,R))*ss(53,56,n[:,1]/IN);n[:,0]+=r[:,0]/R*add;n[:,2]+=r[:,1]/R*add*.8
    h=p0+SK+HS;wh=ss(NK['h0'],NK['h1'],hw)[:,None];a=n*(1-wh)+h*wh
    t=ss(NK['t0'],NK['t1'],yy)*(1-np.clip(arm*1.4,0,1));t=np.maximum(t,ss(.3,.8,hw+W1('nk2')));return p*(1-t[:,None])+a*t[:,None]
from scipy.sparse import coo_matrix,diags
def settle(p,p0,c):
    # the slope from neck to shoulder, then an even-out of how far neighbouring points travelled, so no seam shows where head, neck and shoulders meet
    yy=p0[:,1]/IN;x=abs(p[:,0])/IN;p=p.copy();p[:,1]+=c['trap']*IN*ss(1.6,3.1,x)*(1-ss(3.6,7.2,x))*ss(53,55.5,yy)*(1-ss(59,61,yy))*ss(-4,-.5,-abs(p[:,2]/IN-.4))
    u,ix,inv=np.unique(np.round(p0,5),axis=0,return_index=True,return_inverse=True);inv=inv.reshape(-1);d=(p-p0)[ix];g=inv[F];e=np.concatenate([g[:,[0,1]],g[:,[1,2]],g[:,[2,0]]]);e=np.concatenate([e,e[:,::-1]]);A=coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(len(u),)*2).tocsr();A.data[:]=1;A=diags(1/np.asarray(A.sum(1)).ravel())@A
    hw=W1('head')[ix];y=u[:,1]/IN;zi=u[:,2]/IN;face=ss(3.0,4.2,zi)*ss(60.5,61.5,y);m=(ss(53,55,y)*(1-ss(65.2,66.6,y))*(1-face)*(1-np.clip(1.5*arm[ix],0,1)))[:,None]
    ear=(abs(u[:,0])/IN>2.75)&(y>62.5);m[ear]*=.0
    for it in range(CFG['neck']['even']):d=d*(1-.6*m)+.6*m*(A@d)
    return p0+d[inv]
import athlete
from scipy.sparse import coo_matrix,diags
JN={};HSK={};FW={}
exec(open('body/craft.py').read())
for k in('jay','red'):
    c=CFG[k]['athlete'];p0=pm[k];V,ja=athlete.build(c['race'],c['muscle'],c['lean'],c['ideal'],c['extra']);pa=V[athlete.ORDER];jn=ja.copy();ca=np.einsum('ij,ijk->ik',W,ja[I])
    jn[[i for i,n in enumerate(names) if n in('root','sp1','sp2','sp3','sp4','sp5','nk1','nk2','head')],0]=0
    for n,f_ in(('th1',.97),('th2',.95),('ca1',.90),('ca2',.90),('foot',.90)):
        for side in 'RL':jn[IX[n+side],0]*=f_
    for n,f_ in(('nk1',.2),('nk2',.65),('head',1.)):jn[IX[n],1]-=c['neck']*IN*f_;jn[IX[n],2]+=c['nfwd']*IN*f_
    p=np.einsum('ij,ijk->ik',W,jn[I])+pa-ca
    for y_,f_ in c.get('waist',[]):g=np.exp(-.5*((p[:,1]/IN-y_)/2.6)**2)*np.clip(1-arm,0,1);zc=(p[(abs(p[:,1]/IN-y_)<.6)&(arm<.3),2].max()+p[(abs(p[:,1]/IN-y_)<.6)&(arm<.3),2].min())/2;p[:,0]*=1+(f_-1)*g;p[:,2]+=(p[:,2]-zc)*(f_-1)*g
    p=craft(k,p,c)
    HSk=jn[IX['head']]-jm[IX['head']];hw=W1('head');h=p0+SK+HSk;wh=ss(.3,.98,hw)[:,None];hy=p0[:,1]/IN;wh=np.maximum(wh,((hw>.5)&(hy>61.5))[:,None]*ss(.5,.9,hw)[:,None]);p=p*(1-wh)+h*wh
    p=settle(p,p0,dict(trap=0))+mood(c);JN[k]=jn;HSK[k]=HSk;m_=(abs(p[:,1]/IN-53)<3.5)&(W1(*LR('ua1','ua2','clav'))>.5)&(np.minimum(np.linalg.norm(p-jn[IX['ua1R']],axis=1),np.linalg.norm(p-jn[IX['ua1L']],axis=1))<.085)
    print(k,'pounds',round(volume(p),1),'height',round(np.ptp(p[:,1])/IN,1),'across shoulders',round(2*abs(p[m_,0]).max()/IN,1),{y:tuple(round(float(v),1) for v in level(p,y)[:2]) for y in(34,36,38,40,42,44,46,48,50,52)})
    u_,ix_,inv_=np.unique(np.round(p0,5),axis=0,return_index=True,return_inverse=True);inv_=inv_.reshape(-1);g_=inv_[F];e_=np.concatenate([g_[:,[0,1]],g_[:,[1,2]],g_[:,[2,0]]]);e_=np.concatenate([e_,e_[:,::-1]]);A_=coo_matrix((np.ones(len(e_)),(e_[:,0],e_[:,1])),shape=(len(u_),)*2).tocsr();A_.data[:]=1;A_=diags(1/np.asarray(A_.sum(1)).ravel())@A_
    pu=p[ix_];pit=np.zeros(len(u_))
    for side,sg in(('R',-1),('L',1)):
        c_=jn[IX['ua1'+side]]+np.array([-sg*.035,-.085,-.01]);pit=np.maximum(pit,1-ss(.045,.115,np.linalg.norm((pu-c_)*[1,.8,1],axis=1)))
    fw=np.zeros((len(u_),len(names)));np.add.at(fw,(np.arange(len(u_))[:,None],I[ix_]),W[ix_]);m1=pit[:,None]
    for it in range(CFG['pit'][0]):fw=fw*(1-.7*m1)+.7*m1*(A_@fw)
    for it in range(CFG['pit'][1]):pu=pu*(1-.5*m1)+.5*m1*(A_@pu);pu=pu*(1+.0*m1)-.0*m1*(A_@pu)
    p=pu[inv_];FW[k]=fw[inv_]
    out[k]=dict(p=p,p0=p0,nr=normals(p,p0),disp=p-p0)
# clothes, hair, eyes and contact points ride on the nearest skin
def ride(k,q,fit=None):
    t=cKDTree(out[k]['p0']);d,i=t.query(q,k=8);w=1/(d+.002)**2;w/=w.sum(1,keepdims=True);base=(out[k]['p0'][i]*w[...,None]).sum(1);new=(out[k]['p'][i]*w[...,None]).sum(1);o=q-base
    if fit is not None:
        o=o*fit(q)[:,None];nb=(out[k]['nr'][i]*w[...,None]).sum(1);nb/=np.linalg.norm(nb,axis=1,keepdims=True);h=(o*nb).sum(1);o=o+nb*np.maximum(0,.0052-h)[:,None] # cloth always sits just above the skin
    return new+o
def enc(p):
    a=np.round((p-off)*32000);assert abs(a).max()<32767;return base64.b64encode(a.astype(np.int16).tobytes()).decode()
def tuck(k,n): # the shirt goes down inside the waistband and lies on the skin there
    n=n.copy();y=n[:,1]/IN;m=1-ss(40.5,44.5,y);n[:,1]-=1.6*IN*m;T=out[k]['p'][F][(arm[F]<.3).all(1)];lo_=n[:,1]/IN<45;zc=np.interp(n[:,1]/IN,[36,40,44],[.3,.2,.2])*IN
    for i in np.where(lo_)[0]:
        q=n[i];h=T[:,:,1]-q[1];c=(h.min(1)<0)&(h.max(1)>0);t=T[c];h=h[c];d=np.array([q[0],q[2]-zc[i]]);r=np.linalg.norm(d);d/=r;best=0
        for a,b in((0,1),(1,2),(2,0)):pass
        P_=[];
        for a,b in((0,1),(1,2),(2,0)):
            w=h[:,a]*h[:,b]<0;u=(h[:,a]/np.where(w,h[:,a]-h[:,b],1))[:,None];P_.append(np.where(w[:,None],t[:,a]+(t[:,b]-t[:,a])*u,np.nan))
        P_=np.stack(P_,1);s_=np.array([x[~np.isnan(x[:,0])][:2] for x in P_ if (~np.isnan(x[:,0])).sum()>=2])
        A=s_[:,0][:,[0,2]]-[0,zc[i]];D=s_[:,1][:,[0,2]]-[0,zc[i]]-A;den=d[0]*D[:,1]-d[1]*D[:,0];den[abs(den)<1e-12]=1e-12;rr=(A[:,0]*D[:,1]-A[:,1]*D[:,0])/den;uu=(A[:,0]*d[1]-A[:,1]*d[0])/den;ok=(uu>=-.01)&(uu<=1.01)&(rr>0)
        if ok.any():
            g=rr[ok].max()+.0042;k_=m[i] if 0 else 1;r2=max(r,g) if y[i]>43 else g+ (max(r-g,0))*ss(40.5,44,y[i]);n[i,0]=d[0]*r2;n[i,2]=zc[i]+d[1]*r2
    return n
encn=lambda n:None
def cloth(k,d,fit=None):
    q=P(d['p']);n=ride(k,q,fit);n=tuck(k,n) if d is J['top'] else n;mid=q[:,0];n[:,0]=np.where(abs(mid)<.0015,0,np.where(mid>0,np.maximum(n[:,0],.0006),np.minimum(n[:,0],-.0006)));f=np.frombuffer(base64.b64decode(d['f']),np.uint16).reshape(-1,3).astype(int);u,inv=np.unique(np.round(q,5),axis=0,return_inverse=True);a=_n(n,f,inv.reshape(-1),len(u));old=np.frombuffer(base64.b64decode(d['nr']),np.int8)
    b=_n(q,f,inv.reshape(-1),len(u));cnt=len(old)//len(q);on=old.reshape(len(q),cnt)[:,:3]/127.;s=np.sign((b*on).sum(1))[:,None];s[s==0]=1
    r=old.reshape(len(q),cnt).copy();r[:,:3]=np.clip(np.round(a*s*127),-127,127);return dict(p=enc(n),nr=base64.b64encode(r.tobytes()).decode())
def body(k,nr):
    old=np.frombuffer(base64.b64decode(nr),np.int8).reshape(len(W),-1).copy();r=np.clip(np.round(out[k]['nr']*127),-127,127);b=normals(out[k]['p0'],out[k]['p0']);s=np.sign((b*old[:,:3]).sum(1))[:,None];s[s==0]=1;keep=(head>.9)&(np.linalg.norm(out[k]['p']-out[k]['p0'],axis=1)<.0004);r=r*s;r[keep]=old[keep,:3];old[:,:3]=r;return dict(p=enc(out[k]['p']),nr=base64.b64encode(old.tobytes()).decode())
band=lambda top,hem:(lambda q:hem+(top-hem)*ss(33,39,q[:,1]/IN))
def touch(k,T):
    r={}
    for n,t in T.items():
        q=np.array(t['p']).reshape(-1,3);r[n]=dict(t,p=[round(float(x),4) for x in ride(k,q).reshape(-1)])
    return r
# waistband: a smooth ring around the waist, sitting on whatever is widest there (skin, shirt or shorts)
Y0,Y1=CFG['band'];CUT=Y0+.45
def ring(k,clothes):
    N=144;tri=[out[k]['p'][F][(arm[F]<.3).all(1)]]
    for d,r in clothes:tri.append(P(r['p'])[np.frombuffer(base64.b64decode(d['f']),np.uint16).reshape(-1,3).astype(int)])
    tri=np.concatenate(tri);b=out[k]['p'];m=(abs(b[:,1]/IN-(Y0+Y1)/2)<1)&(arm<.3);zc=(b[m,2].max()+b[m,2].min())/2
    th=np.linspace(0,2*np.pi,N+1)[:-1];dr=np.stack([np.sin(th),np.cos(th)],1) # starts at the front, hidden under the belly
    prof=[(-.03,-.0030),(0,.0006),(.035,.0026),(.12,.0036),(.3,.0040),(.5,.0041),(.7,.0040),(.88,.0036),(.965,.0026),(1.0,.0004),(1.03,-.0035)]
    ys=np.array([Y0+(Y1-Y0)*v for v,_ in prof])*IN;R=np.zeros((len(ys),N))
    for a,y in enumerate(ys):
        h=tri[:,:,1]-y;c=(h.min(1)<0)&(h.max(1)>0);t=tri[c];h=h[c]
        for q,hh in zip(t,h):
            e=[q[i]+(q[j]-q[i])*hh[i]/(hh[i]-hh[j]) for i,j in((0,1),(1,2),(2,0)) if hh[i]*hh[j]<0]
            if len(e)!=2:continue
            A=np.array([e[0][0],e[0][2]-zc]);D=np.array([e[1][0],e[1][2]-zc])-A
            den=dr[:,0]*D[1]-dr[:,1]*D[0];den[abs(den)<1e-12]=1e-12;r=(A[0]*D[1]-A[1]*D[0])/den;u=(A[0]*dr[:,1]-A[1]*dr[:,0])/den
            ok=(u>=-.001)&(u<=1.001)&(r>0);R[a]=np.where(ok,np.maximum(R[a],r),R[a])
    from scipy.ndimage import gaussian_filter1d as gf
    R=np.maximum(gf(R,2.2,axis=1,mode='wrap'),gf(R,1,axis=1,mode='wrap')-.0006);R=gf(R,1.2,axis=0,mode='nearest')
    R+=np.array([o for _,o in prof])[:,None];n=len(ys);q=np.stack([R*dr[:,0],np.repeat(ys[:,None],N,1),zc+R*dr[:,1]],2)
    q=np.concatenate([q,q[:,:1]],1);M=N+1;v=q.reshape(-1,3);f=[]
    for a in range(n-1):
        for c in range(N):i=a*M+c;f+=[(i,i+1,i+M),(i+1,i+M+1,i+M)]
    f=np.array(f);_,inv=np.unique(np.round(v,6),axis=0,return_inverse=True);inv=inv.reshape(-1);nr=_n(v,f,inv,inv.max()+1)
    if (nr[n//2*M+10]@np.array([dr[10,0],0,dr[10,1]]))<0:f=f[:,::-1];nr=-nr
    t=cKDTree(out[k]['p'][arm<.3]);idx=np.where(arm<.3)[0];D,i=t.query(v,k=14);w=1/(D+.012)**2;w/=w.sum(1,keepdims=True);full=np.zeros((len(v),len(names)))
    for a in range(14):
        for b_ in range(4):np.add.at(full,(np.arange(len(v)),I[idx[i[:,a]],b_]),w[:,a]*W[idx[i[:,a]],b_])
    G=full.reshape(n,M,-1);G[:]=gf(G[:,:N],3,axis=1,mode='wrap')[:,list(range(N))+[0]];G=.5*G+.5*G.mean(0,keepdims=True);full=G.reshape(len(v),-1);o=np.argsort(-full,1)[:,:4];w=np.take_along_axis(full,o,1);w/=w.sum(1,keepdims=True);wi=np.floor(w*255).astype(int);wi[:,0]+=255-wi.sum(1)
    arc=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(q[n//2],axis=0),axis=1))]);rp=np.stack([np.tile(arc,n),np.repeat([x for x,_ in prof],M),np.zeros(len(v))],1)
    e=lambda a,t:base64.b64encode(np.ascontiguousarray(a).astype(t).tobytes()).decode()
    return dict(n=len(v),p=enc(v),nr=e(np.round(nr*127),np.int8),i=e(o,np.uint8),w=e(wi,np.uint8),f=e(f,np.uint16),c=e(np.full((len(v),4),255),np.uint8),r=e(np.round((rp-off)*32000),np.int16))
def level_cut(d,r): # the shorts stop on a level line behind the band
    a=np.frombuffer(base64.b64decode(d['c']),np.uint8).reshape(-1,4).copy();y=P(r['p'])[:,1]/IN;m=y>36.2;a[m,3]=np.clip(np.round(127.5+(CUT-y[m])*40),0,255);r['c']=base64.b64encode(a.tobytes()).decode()
res={'rig':{'jp':[[round(float(x),5) for x in r] for r in jn]},'al0':float(np.linalg.norm(jm[IX['ua1R']]-jm[IX['la1R']])+np.linalg.norm(jm[IX['la1R']]-jm[IX['handR']])),'sh0':float(jm[IX['ua1R']][1]-jm[0][1]),
'red':{'body':body('red',B['body']['nr']),'shorts':cloth('red',B['shorts'],band(*CFG['red']['shorts'])),'touch':touch('red',B['touch'])},
'jay':{'body':body('jay',J['body']['nr']),'shorts':cloth('jay',J['shorts'],band(*CFG['jay']['shorts'])),'top':cloth('jay',J['top']),'touch':touch('jay',J['touch'])}}
level_cut(B['shorts'],res['red']['shorts']);level_cut(J['shorts'],res['jay']['shorts'])
res['red']['band']=ring('red',[(B['shorts'],res['red']['shorts'])]);res['jay']['band']=ring('jay',[(J['shorts'],res['jay']['shorts']),(J['top'],res['jay']['top'])]);res['bandy']=[Y0*IN,Y1*IN]
h=J['hair'];q=P(h['p']);n=ride('jay',q)-HSK['jay']
def hairmesh(k):
    m=ride(k,q);f=np.frombuffer(base64.b64decode(h['f']),np.uint16).reshape(-1,3).astype(int);_,inv=np.unique(np.round(q,5),axis=0,return_inverse=True);inv=inv.reshape(-1);a=_n(m,f,inv,inv.max()+1);b=_n(q,f,inv,inv.max()+1);on=np.frombuffer(base64.b64decode(h['nr']),np.int8).reshape(-1,3)/127.;sg=np.sign((b*on).sum(1))[:,None];sg[sg==0]=1
    N=a*sg;T=out[k]['p'][F];T=T[T[:,:,1].max(1)/IN>YT-9];ct=cKDTree(T.mean(1));_,near=ct.query(m,k=24);lift=np.full(len(m),-.02) # how far each hair point sits above the skin, along its own normal
    for c in range(24):
        t=T[near[:,c]];e1=t[:,1]-t[:,0];e2=t[:,2]-t[:,0];g=np.cross(e1,e2);den=(g*N).sum(1);den=np.where(abs(den)<1e-12,1e-12,den);x=((t[:,0]-m)*g).sum(1)/den;h_=m+N*x[:,None]-t[:,0]
        d11=(e1*e1).sum(1);d12=(e1*e2).sum(1);d22=(e2*e2).sum(1);a1=(h_*e1).sum(1);a2=(h_*e2).sum(1);D=d11*d22-d12*d12+1e-20;u=(d22*a1-d12*a2)/D;w_=(d11*a2-d12*a1)/D
        ok=(u>-.05)&(w_>-.05)&(u+w_<1.05)&(abs(x)<.0045);lift=np.where(ok,np.maximum(lift,x),lift)
    print(k,'hair points under the skin before the fix:',int((lift>0).sum()),'deepest mm',round(lift.max()*1000,1));m=m+N*np.maximum(0,lift+.0012)[:,None]
    return dict(p=enc(m),nr=base64.b64encode(np.clip(np.round(a*sg*127),-127,127).astype(np.int8).tobytes()).decode(),c=hairfield(k))
# hairlines, read off a side view: (front-back, height) in inches, then how far in from the edge the hair takes to reach full length
LINES={'jay':dict(pts=[(5.3,68.75,.45),(4.5,68.62,.45),(3.42,68.35,.5),(3.28,67.8,.6),(3.45,67.1,.7),(3.85,66.4,.8),(3.1,65.95,1.5),(2.75,65.6,1.6),(2.5,65.3,1.5),(2.2,65.5,1.5),(1.8,66.0,1.6),(1.0,66.05,1.6),(.55,65.1,1.0),(.4,63.9,.9),(.1,62.9,.9),(-.9,62.75,.9),(-2.6,62.7,.9)],low=.0),
'red':dict(pts=[(5.7,67.9,.8),(4.9,67.8,.8),(4.1,67.5,.8),(3.85,67.0,.8),(3.7,66.4,.8),(3.1,65.9,.9),(2.75,65.4,.8),(2.45,64.3,.7),(1.9,64.3,.7),(1.55,65.5,.8),(.9,65.85,.8),(.45,65.2,.7),(.3,64.2,.7),(.0,63.1,.8),(-.9,62.6,.9),(-2.6,62.5,.9)],low=.0)}
from matplotlib.path import Path
def hairfield(k):
    L=np.array(LINES[k]['pts']);t=np.linspace(0,len(L)-1,500);S=np.stack([np.interp(t,range(len(L)),L[:,c]) for c in range(3)],1)
    g=np.exp(-.5*(np.arange(-12,13)/4.)**2);g/=g.sum();S=np.stack([np.convolve(np.pad(S[:,c],12,mode='edge'),g,'valid') for c in range(3)],1)
    v=n/IN;pos=v[:,0]>=-.02;tz=cKDTree(v[pos][:,[2,1]]);_,i=tz.query(S[:,:2],k=3);P3=np.stack([v[pos][i,0].mean(1),S[:,1],S[:,0]],1)
    d,i=cKDTree(P3).query(np.abs(v*[1,0,0])+v*[0,1,1]);w=S[i,2];poly=Path(np.vstack([S[:,:2],[(-9,62.7),(-9,80),(9,80),(9,S[0,1])]]));ins=poly.contains_points(v[:,[2,1]])
    u=np.clip(d/w,0,1);ln=np.where(w<.7,.35+.65*np.sqrt(u)*1.,.03+.97*u**1.25);soft=ss(.0,.10,d)
    top_=ss(66.6,69.2,v[:,1]);bk=ss(.6,-1.2,v[:,2]) if 0 else ss(-.6,1.2,-v[:,2]);ln=ln*np.clip(.34+.66*top_+.30*bk*(1-top_),0,1)
    a=np.where(ins,.5+.5*np.maximum(.03,ln*soft),.5-.5*np.clip(d/.6,0,1));c=np.frombuffer(base64.b64decode(h['c']),np.uint8).reshape(len(v),-1).copy();c[:,3]=np.clip(np.round(a*255),0,255);return base64.b64encode(c.tobytes()).decode()
res['jay']['hair']=hairmesh('jay');res['red']['hair']=hairmesh('red')

for k_ in('red','jay'):
    q=P(res[k_]['shorts']['p']);d_=B['shorts'] if k_=='red' else J['shorts'];a_=np.frombuffer(base64.b64decode(res[k_]['shorts'].get('c',d_['c'])),np.uint8).reshape(len(q),-1)[:,3];low=q[(a_>140)&(q[:,1]<.75),1];res[k_]['hem']=float(np.percentile(low,1)+.075)
res['h0']=jm[IX['head']].tolist();res['hs']=HSK['jay'].tolist();res['red']['eyes']=enc(P(B['eyes']['p'])+HSK['red']);res['jay']['eyes']=enc(P(B['eyes']['p'])+HSK['jay']);res['rig']['jp']=[[round(float(x),5) for x in r] for r in JN['red']];res['jay']['jp']=[[round(float(x),5) for x in r] for r in JN['jay']]
def packw(w):
    o=np.argsort(-w,1)[:,:4];v=np.take_along_axis(w,o,1);v/=v.sum(1,keepdims=True);q_=np.floor(v*255).astype(int);q_[:,0]+=255-q_.sum(1);return dict(i=base64.b64encode(o.astype(np.uint8).tobytes()).decode(),w=base64.b64encode(q_.astype(np.uint8).tobytes()).decode())
res['mw']=packw(FW['red']);res['jay']['body'].update(packw(FW['jay']))
_q=P(J['top']['p']);_d,_i=cKDTree(pm['jay']).query(_q,k=5);_w=1/(_d+.002)**2;_w/=_w.sum(1,keepdims=True);_o=np.zeros((len(_q),len(names)));np.add.at(_o,(np.arange(len(_q))[:,None],U8(J['top']['i']).astype(int)),U8(J['top']['w'])/255.)
_df=(FW['jay']-sum(np.eye(len(names))[I[:,c]]*W[:,c:c+1] for c in range(4)));res['jay']['top'].update(packw(np.clip(_o+(_df[_i]*_w[...,None]).sum(1),0,None)))
# the shorts lie across the seat instead of following the cleft
for k_,d_ in(('red',B['shorts']),('jay',J['shorts'])):
    r_=res[k_]['shorts'];q=P(r_['p']);q0=P(d_['p']);f=np.frombuffer(base64.b64decode(d_['f']),np.uint16).reshape(-1,3).astype(int);u_,ix_,inv_=np.unique(np.round(q0,5),axis=0,return_index=True,return_inverse=True);inv_=inv_.reshape(-1);g_=inv_[f];e_=np.concatenate([g_[:,[0,1]],g_[:,[1,2]],g_[:,[2,0]]]);e_=np.concatenate([e_,e_[:,::-1]]);A_=coo_matrix((np.ones(len(e_)),(e_[:,0],e_[:,1])),shape=(len(u_),)*2).tocsr();A_.data[:]=1;A_=diags(1/np.asarray(A_.sum(1)).ravel())@A_
    v=q[ix_].copy();m_=((1-ss(.9,2.3,abs(v[:,0])/IN))*ss(-.2,-1.5+3,-v[:,2]/IN)*ss(31.5,33.5,v[:,1]/IN)*(1-ss(38.6,39.4,v[:,1]/IN)))
    for it in range(CFG['seat']):
        n_=A_@v;n_[:,2]=np.minimum(n_[:,2],v[:,2]);v[:,2]=v[:,2]*(1-.8*m_)+.8*m_*n_[:,2]
    q=v[inv_];r_['p']=enc(q);a_=_n(q,f,inv_,len(u_));b_=_n(P(d_['p']),f,inv_,len(u_));old=np.frombuffer(base64.b64decode(d_['nr']),np.int8).reshape(len(q),-1).copy();s_=np.sign((b_*old[:,:3]).sum(1))[:,None];s_[s_==0]=1;old[:,:3]=np.round(a_*s_*127).clip(-127,127);r_['nr']=base64.b64encode(old.tobytes()).decode()
json.dump(res,open('body/men.json','w'))
q=lambda a,b:np.linalg.norm(jn[IX[a]]-jn[IX[b]])/IN
print('shoulders',round(q('ua1R','ua1L'),1),'upper arm',round(q('ua1R','la1R'),1),'forearm',round(q('la1R','handR'),1),'hips',round(q('th1R','th1L'),1),'height',round(H/IN,1))
