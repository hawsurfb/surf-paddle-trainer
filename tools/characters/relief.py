# soft muscle relief for the men's skin: how high each muscle stands, from the app's own muscle map, saved as a slope image
import sys;sys.path[:0]=['/home/claude/surf','/home/claude/surf/bl']
from common import *
import cv2
from scipy.ndimage import gaussian_filter as gf,distance_transform_edt as edt
from scipy.spatial import cKDTree
S_=1024;m=json.load(open('body/men.json'));p=P(m['red']['body']['p']);f=F(B['body']);uv=b64(B['body']['uv'],np.uint16).reshape(-1,2)/65535.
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

IN=.0254;q=pos[ok]/IN;x=np.abs(q[:,0]);y=q[:,1];z=q[:,2]
ss=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
bins=np.arange(38,60,.5);zc=np.array([(lambda m:(z[m].max()+z[m].min())/2 if m.any() else 0)((abs(y-b)<.5)&(x<5)) for b in bins]);zz=z-np.interp(y,bins,zc);back=1-ss(-1.6,-.1,zz)
def seg(a,b): # distance to a line, and how far along it
    a=np.array(a);b=np.array(b);d=b-a;t=np.clip(((x-a[0])*d[0]+(y-a[1])*d[1])/(d@d),0,1);return np.hypot(x-a[0]-t*d[0],y-a[1]-t*d[1]),t
def blades(top,tip,sp,acr,plate,groove,rhom):
    # inner edge from top to tip; the blade lies outside it
    a=np.array(top);b=np.array(tip);d=b-a;n=np.array([-d[1],d[0]]);n=n*np.sign(n[0])/np.linalg.norm(d);sd=(x-a[0])*n[0]+(y-a[1])*n[1];al=((x-a[0])*d[0]+(y-a[1])*d[1])/(d@d)
    p=ss(-.55,.75,sd)*(1-ss(1.3,4.6,sd))*ss(1.16,.92,al)*ss(-.25,.1,al)
    r,t=seg(sp,acr);ridge=np.exp(-(r/.5)**2)*(1-.35*t)
    lumb=ss(39.5,41.5,y)*(1-ss(48,52,y));up=ss(46,49,y)*(1-ss(55,57,y))
    h=plate*p+.0026*ridge-np.exp(-(x/.95)**2)*(.0042*lumb+groove*up)+.0034*np.exp(-((x-1.7)/.8)**2)*lumb
    return (h+rhom*np.exp(-((x-1.25)/.7)**2)*ss(48,50,y)*(1-ss(53,55,y)))*back
OUT={}
def fill(a,o):i=edt(~o,return_distances=False,return_indices=True);return a[i[0],i[1]]
base=h.copy();Gs=[];K=np.ones((S_,S_));K[ok]=1-back*(1-ss(0,.75,x))*ss(38,40,y)*(1-ss(57,59,y));K=fill(K,ok)
for name,v in(('fwd',blades((2.9,54),(5.3,48.3),(3.2,53.3),(7.2,55.6),.0092,.0010,.0)),('bwd',blades((1.5,54),(2.7,47.6),(1.9,53.0),(6.6,55.4),.0105,.0040,.0030))):
    h=base.copy();h[ok]*=1-.45*back;h[ok]+=v;H=gf(fill(h,ok),3.2);Gs.append((name,np.gradient(H,axis=1)*K,np.gradient(H,axis=0)*K))
gm=max(float(np.percentile(np.hypot(a,b)[ok],99.6)) for _,a,b in Gs)
for name,gx,gy in Gs:
    im=np.stack([np.full((S_,S_),255.),(gy/gm*.5+.5).clip(0,1)*255,(gx/gm*.5+.5).clip(0,1)*255],2).round().astype(np.uint8);im[edt(~ok)>10]=(255,128,128)
    OUT[name]='data:image/webp;base64,'+base64.b64encode(cv2.imencode('.webp',im,[cv2.IMWRITE_WEBP_QUALITY,84])[1].tobytes()).decode()
json.dump(dict(map=OUT['fwd'],map2=OUT['bwd'],g=gm*S_),open('body/muscle.json','w'));print('KB',[len(v)//1024 for v in OUT.values()],'texels on the back',int((back>.5).sum()))
