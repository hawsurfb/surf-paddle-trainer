import base64
# realistic muscle surface: strands that fan to where each muscle attaches, pale tendon at the ends, rounded bellies
exec(open('/home/claude/surf/bl2/shapes.py').read())
from scipy.ndimage import gaussian_filter as gf, distance_transform_edt as edt, map_coordinates as mc
from scipy.spatial import cKDTree
import time;t0=time.time()
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
idm=np.round(cv2.imread('bl2/id3.png',0)[::-1]/4).astype(int);BD,GM,_=rider('red');P0=P(BD['p']);pos=P3('red');ok=~np.isnan(pos[:,:,0]);idm[~ok]=0
# how the skin maps to the image, per triangle
tri=P0[bf];tu=uv[bf]*S_;e1=tri[:,1]-tri[:,0];e2=tri[:,2]-tri[:,0];d1=tu[:,1]-tu[:,0];d2=tu[:,2]-tu[:,0];nr=np.cross(e1,e2);nr/=np.maximum(np.linalg.norm(nr,axis=1,keepdims=True),1e-12)
J=np.zeros((len(bf),2,3))
for i in range(len(bf)):
    A=np.stack([e1[i],e2[i],nr[i]],1)
    if abs(np.linalg.det(A))>1e-14:J[i]=np.stack([d1[i],d2[i],[0,0]],1)@np.linalg.inv(A)
Jm=np.stack([raster(uv[bf],np.repeat(J[:,a,b][:,None],3,1)) for a in(0,1) for b in(0,1,2)],2);w=gf(ok.astype(np.float32),4);Jm=np.stack([gf(np.where(ok,np.nan_to_num(Jm[:,:,k]),0),4)/np.maximum(w,1e-3) for k in range(6)],2)
# where each muscle is heading, on the standing body (right side; the left is mirrored)
AIM={1:(.207,1.345,-.012),2:(.208,1.372,.055),4:(.318,1.322,.020),5:(.318,1.322,.022),6:(.316,1.324,.030),7:(.190,1.462,-.012),8:(.172,1.436,-.062),9:(.232,1.418,-.030),11:(.168,.865,-.020)}
DIR={3:(.62,-.78,-.02),14:(.62,-.78,.0),15:(.55,-.55,.62),10:(.05,1,0),12:(.02,1,0),16:(0,1,0),17:(-.15,-.42,1)}
Y,X=np.nonzero(idm>1);p=pos[Y,X];M=idm[Y,X]//2;sg=np.where(p[:,0]>=0,1.,-1.);q=p.copy();q[:,0]*=sg;D=np.zeros_like(q)
for m in np.unique(M):
    s=M==m
    if m in AIM:D[s]=np.array(AIM[m])-q[s]
    elif m in DIR:D[s]=DIR[m]
    else: # belly wall: straight up the front, slanting down and in around the side
        k=ss(.055,.085,q[s][:,0])[:,None];D[s]=(1-k)*np.array([0,1.,0])+k*np.array([-.55,-.62,.55])*-1
D[:,0]*=sg;D/=np.linalg.norm(D,axis=1,keepdims=True);j=Jm[Y,X].reshape(-1,2,3);du=np.einsum('nij,nj->ni',j,D);sp=np.maximum(np.linalg.norm(du,axis=1),1e-6);du/=sp[:,None]
F=np.zeros((S_,S_,2),np.float32);F[Y,X]=du;px=np.zeros((S_,S_),np.float32);px[Y,X]=np.linalg.norm(j,axis=(1,2))/1.414 # pixels per meter
print('pixels per mm',np.percentile(px[Y,X]/1000,[5,50,95]).round(2),round(time.time()-t0))
rng=np.random.default_rng(3);N1=gf(rng.standard_normal((S_,S_)),.55);N2=gf(rng.standard_normal((S_,S_)),1.7);N1/=N1.std();N2/=N2.std()
def trace(sign,n,noises):
    x=X.astype(np.float32).copy();y=Y.astype(np.float32).copy();acc=[np.zeros(len(X),np.float32) for _ in noises];cnt=np.zeros(len(X),np.float32);L=np.zeros(len(X),np.float32);end=np.full(len(X),9.,np.float32);live=np.ones(len(X),bool);ld=du*sign
    for i in range(n):
        x[live]+=ld[live,0];y[live]+=ld[live,1];xi=np.clip(np.round(x).astype(int),0,S_-1);yi=np.clip(np.round(y).astype(int),0,S_-1);L+=live/np.maximum(px[Y,X],200);im=idm[yi,xi];o=ok[yi,xi]
        out=live&o&(im//2!=M);end[out]=L[out];live&=~(out|~o);nd=F[yi,xi];f=np.sign((nd*ld).sum(1))[:,None];f[f==0]=1;ld=np.where(live[:,None]&(np.abs(nd).sum(1)>0)[:,None],nd*f,ld)
        for a,N in zip(acc,noises):a+=np.where(live,N[yi,xi],0)
        cnt+=live
    return acc,cnt,end
A=trace(1,46,[N1,N2]);B_=trace(-1,46,[N1,N2]);cnt=A[1]+B_[1]+1
S1,S2=[(a+b)/np.sqrt(np.maximum(cnt,6)) for a,b in zip(A[0],B_[0])];S1/=S1.std();S2/=S2.std();end=np.minimum(A[2],B_[2]);print('strands',round(time.time()-t0))
st=np.clip(.5+.17*S1+.15*S2,0,1)
# tendon: pale, streaky, only near the ends of the strands
TL={1:.028,2:.020,3:.040,4:.016,5:.016,6:.016,7:.016,8:.022,9:.018,10:.022,11:.018,12:.040,13:.014,14:.038,15:.048,16:.012,17:.009};tl=np.array([TL.get(m,.01) for m in range(20)])[M]
tn=1-ss(.15,1.,end/tl+(st-.5)*.9);rect=(M==13)&(q[:,0]<.07);lines=np.min(np.abs(q[:,1][:,None]-np.array([1.055,1.125,1.195])-.004*np.sin(q[:,0]*80)[:,None]),1);tn=np.maximum(tn,np.where(rect,1-ss(.0015,.0050,lines),0));tn=np.maximum(tn,np.where(M==13,1-ss(.002,.007,q[:,0]),0))
# bellies: rounded up from the edges
e=np.zeros((S_,S_),bool)
for ax in(0,1):
    for sh in(1,-1):r=np.roll(idm//2,sh,ax);e|=(r!=idm//2)&ok&np.roll(ok,sh,ax)
d=cKDTree(pos[e]).query(p,distance_upper_bound=.05)[0].clip(0,.05);h=1-(1-np.clip(d/.022,0,1))**2.4
full=lambda v,bg:(lambda a:a)(np.where(idm>1,(lambda z:(z.__setitem__((Y,X),v),z)[1])(np.zeros((S_,S_),np.float32)),bg))
i_=edt(~ok,return_distances=False,return_indices=True);pad=lambda a:a[i_[0],i_[1]]
ED=ss(.0003,.0026,d)
_b=np.load('bl2/bone.npz');bd=_b['d'];sf=np.where((idm<2)&ok&(bd<0),_b['soft'],0);tnq=_b['tone'];bm=(bd>-.0006)&(idm<2)&ok;nz=gf(rng.standard_normal((S_,S_)),5);nz/=nz.std()
sb=sf>.004
def bone(a,v,w):a=a.copy();a[sb]=w[sb];a[bm]=v[bm];return a
prof=.62*np.sqrt(np.clip(bd/.006,0,1))+.38*np.clip(bd/.024,0,1)**.7;R_=pad(full(ED,0));G_=pad(bone(full(st,.5),.22+.50*prof+.05*nz,np.clip(tnq+.04*nz,0,1)));B__=pad(bone(full(tn,0),ss(-.0004,.0014,bd),sf));Hh=pad(bone(full(h,0),.9*prof,.9*tnq*sf))
np.savez_compressed('bl2/strands.npz',ed=R_.astype(np.float16),st=G_.astype(np.float16),tn=B__.astype(np.float16),h=Hh.astype(np.float16))
far=edt(~ok)>12;R_[far]=0;G_[far]=.5;B__[far]=0
im=np.stack([B__,G_,R_],2)[::-1];cv2.imwrite('bl2/fib3.jpg',(im.clip(0,1)*255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,80,cv2.IMWRITE_JPEG_SAMPLING_FACTOR,cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444])
Hs=cv2.resize(gf(Hh,3.),(1024,1024),interpolation=cv2.INTER_AREA);gx=np.gradient(Hs,axis=1);gy=np.gradient(Hs,axis=0);o2=cv2.resize(ok.astype(np.uint8),(1024,1024))>0;gm=float(np.percentile(np.hypot(gx,gy)[o2],99.5))
sm=np.stack([np.full((1024,1024),255.),(gy/gm*.5+.5).clip(0,1)*255,(gx/gm*.5+.5).clip(0,1)*255],2).round().astype(np.uint8);import json as _j;_j.dump(dict(map='data:image/webp;base64,'+base64.b64encode(cv2.imencode('.webp',sm,[cv2.IMWRITE_WEBP_QUALITY,86])[1].tobytes()).decode(),g=gm*1024),open('bl2/mrel.json','w'))
import os,json;print('strand image KB',os.path.getsize('bl2/fib3.jpg')//1024,'slope max',gm,round(time.time()-t0));cv2.imwrite('out/strands.png',(im.clip(0,1)*255).astype(np.uint8)[::2,::2])
