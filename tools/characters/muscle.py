# soft muscle relief for the men's skin: how high each muscle stands, from the app's own muscle map, saved as a slope image
import sys;sys.path.insert(0,'/home/claude/surf/bl')
from common import *
import cv2
from scipy.ndimage import gaussian_filter as gf,distance_transform_edt as edt
from scipy.spatial import cKDTree
S_=1024;m=json.load(open('men.json'));p=P(m['red']['body']['p']);f=F(B['body']);uv=b64(B['body']['uv'],np.uint16).reshape(-1,2)/65535.
pos=np.full((S_,S_,3),np.nan,np.float32)
for t,v in zip(uv[f]*S_-.5,p[f]):
    x0,y0=np.floor(t.min(0)).astype(int);x1,y1=np.ceil(t.max(0)).astype(int);X,Y=np.meshgrid(np.arange(max(x0,0),min(x1+1,S_)),np.arange(max(y0,0),min(y1+1,S_)));a,b=t[1]-t[0],t[2]-t[0];d=a[0]*b[1]-b[0]*a[1]
    if abs(d)<1e-9 or not X.size:continue
    u=((X-t[0,0])*b[1]-(Y-t[0,1])*b[0])/d;w=(a[0]*(Y-t[0,1])-a[1]*(X-t[0,0]))/d;ok=(u>=-.02)&(w>=-.02)&(u+w<=1.02);pos[Y[ok],X[ok]]=v[0]+u[ok][:,None]*(v[1]-v[0])+w[ok][:,None]*(v[2]-v[0])
ok=~np.isnan(pos[:,:,0]);idm=cv2.imread('bl/id.png',0)[::-1] # the map is stored top-down
idm=np.round(cv2.resize(idm,(S_,S_),interpolation=cv2.INTER_NEAREST)/4).astype(int);idm[~ok]=-1
edge=np.zeros((S_,S_),bool)
for ax in(0,1):
    a=np.roll(idm,1,ax);e=(a!=idm)&(a>=0)&(idm>=0);edge|=e
T=cKDTree(pos[edge]);q=pos[ok];d,_=T.query(q);I=idm[ok];h=np.zeros((S_,S_));A=.0050;D=.028;on=I>1
h[ok]=np.where(on,A*(1-(1-np.clip(d/D,0,1))**2.2),0)
def fill(a,o):i=edt(~o,return_distances=False,return_indices=True);return a[i[0],i[1]]
H=gf(fill(h,ok),3.2);gx=np.gradient(H,axis=1);gy=np.gradient(H,axis=0);gm=float(np.percentile(np.hypot(gx,gy)[ok],99.5))
im=np.stack([np.full((S_,S_),255.),(gy/gm*.5+.5).clip(0,1)*255,(gx/gm*.5+.5).clip(0,1)*255],2).round().astype(np.uint8);im[edt(~ok)>10]=(255,128,128)
u='data:image/webp;base64,'+base64.b64encode(cv2.imencode('.webp',im,[cv2.IMWRITE_WEBP_QUALITY,84])[1].tobytes()).decode();json.dump(dict(map=u,g=gm*S_),open('muscle.json','w'));print('relief image KB',len(u)//1024,'muscle texels',on.sum())
