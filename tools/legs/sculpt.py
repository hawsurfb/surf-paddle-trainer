# the surface of the legs: calf heads, soleus, heel cord, ankle bones, knee hollow with its tendons, knee cap, soles.
# heights in metres over the skin, drawn into a close-up of the leg part of the skin image (u 0-.40, v 0-.46)
import sys;sys.path[:0]=['/home/claude/surf/bl2','/home/claude/surf/bl']
from common2 import *
import cv2
from scipy.ndimage import gaussian_filter as gf,distance_transform_edt as edt
src=open('bl/maps.py').read();i=src.index("def raster(");j=src.index("enc=lambda p:");S_=1024;exec(src[i:j])
U,V,N=.65,.46,1536
b,_,_=rider('jay');p=P(b['p']);f=F(b);uv=b64(B['body']['uv'],np.uint16).reshape(-1,2)/65535.;jp=np.array(J.get('jp') or B['rig']['jp']);jp=jp if jp.ndim==2 else jp.reshape(-1,3);I=lambda n:jp[names.index(n)]
lu=uv/[U,V];k=(p[f][:,:,1]<.90).all(1)&(lu[f]<1.02).all((1,2))&(abs(p[f][:,:,0])<.32).all(1);fl=f[k];print('leg triangles',len(fl))
POS=raster(lu[fl],p[fl],N) if False else np.stack([raster(lu[fl],p[fl][:,:,c],N) for c in range(3)],2);ok=~np.isnan(POS[:,:,0]);X=np.nan_to_num(POS);side=np.sign(X[:,:,0]);x=abs(X[:,:,0]);y=X[:,:,1];z=X[:,:,2]
hip,knee,ank=I('th1L'),I('ca1L'),I('footL');print('hip knee ankle',hip,knee,ank)
q=p.copy();q[:,0]=abs(q[:,0]);ys=np.linspace(.03,.9,120);cx=[];cz=[];rad=[];yy=[]
for h in ys:
    m=(abs(q[:,1]-h)<.014)&(q[:,0]<.32)&(q[:,2]<.09 if h<.11 else True);m&=(abs(q[:,0]-np.interp(h,[ank[1],knee[1],hip[1]],[ank[0],knee[0],hip[0]]))<.11);e=q[m]
    if len(e)<10:continue
    yy.append(h)
    cx.append((e[:,0].min()+e[:,0].max())/2);cz.append((e[:,2].min()+e[:,2].max())/2);rad.append(np.ptp(e[:,0])/2)
ys=np.array(yy);cx,cz,rad=(gf(np.array(a),3) for a in(cx,cz,rad));cX,cZ=np.interp(y,ys,cx),np.interp(y,ys,cz)
ph=np.degrees(np.arctan2(x-cX,-(z-cZ))) # 0 is straight back, + toward the outside, 180 the shin
t=(knee[1]-y)/(knee[1]-ank[1]) # 0 knee, 1 ankle; negative up the thigh
G=lambda a,s:np.exp(-(a/s)**2/2);ss=lambda a,b,v:(lambda q:q*q*(3-2*q))(np.clip((v-a)/(b-a),0,1))
def ang(a,c):d=(a-c+180)%360-180;return d
H=np.zeros_like(x);mm=.001
# calf: two bellies, the inner one longer and lower, each ending in a rounded edge over the flat muscle below
for c,top,end,hh,w in((-36,.05,.53,3.6,30),(36,.04,.455,3.0,28)):
    a=ang(ph,c);edge=end-.055*(a/30)**2;H+=hh*mm*G(a,w)*ss(top-.06,top+.24,t)*(1-ss(edge-.11,edge+.035,t))
H-=1.1*mm*G(ang(ph,0),8)*ss(.10,.26,t)*(1-ss(.36,.52,t))
for c in(-72,74):H+=1.7*mm*G(ang(ph,c),17)*G(t-.52,.15)
# heel cord and the hollows beside it
H+=3.0*mm*G(ang(ph,0),13)*ss(.58,.78,t)*(1-ss(1.02,1.10,t));
for c in(-52,52):H-=3.4*mm*G(ang(ph,c),17)*G(t-.90,.085)
H-=1.0*mm*G(ang(ph,0),30)*G(t-.985,.012)
# ankle bones
for c,hh,tt in((-98,4.6,.965),(99,4.2,1.005)):H+=hh*mm*np.exp(-((ang(ph,c)/19)**2+((t-tt)/.030)**2)/2)
# back of the knee: a hollow between two tendons, with fine creases
H-=3.6*mm*G(ang(ph,0),24)*G(t+.01,.085)
for c,w in((-47,7.5),(44,7.0)):H+=3.3*mm*G(ang(ph,c),w)*G(t+.10,.10)
for tt,hh in((-.006,.75),(.024,.5),(-.040,.35)):H-=hh*mm*G(ang(ph,2),33)*G(t-tt-.006*np.cos(np.radians(ph*3)),.0045)
# hamstrings up the thigh
for c in(-33,31):H+=2.2*mm*G(ang(ph,c),21)*G(t+.50,.24)
H-=1.5*mm*G(ang(ph,0),8)*G(t+.50,.22)
# knee cap, the tendon under it, the shin edge
H+=4.2*mm*np.exp(-((ang(ph,180)/27)**2+((t+.035)/.052)**2)/2);H-=2.0*mm*np.exp(-((ang(ph,180)/44)**2+((t+.03)/.10)**2)/2);H+=1.6*mm*G(ang(ph,180),13)*G(t-.10,.045);H+=1.0*mm*G(ang(ph,-168),8)*ss(.14,.25,t)*(1-ss(.8,.95,t))
# feet
fl_=ss(.085,.06,y);ft=(z-(-.05))/.27;wd=(x-cx[2]);nrm=vn(p,f) if 'vn' in globals() else None
nn=np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]]);vnn=np.zeros_like(p)
for c in range(3):np.add.at(vnn,f[:,c],nn)
vnn/=np.linalg.norm(vnn,axis=1,keepdims=True)+1e-9;NY=np.nan_to_num(raster(lu[fl],vnn[fl][:,:,1],N));sole=ss(-.35,-.75,NY)*ss(.06,.035,y)
H+=sole*mm*(2.4*np.exp(-(((z+.012)/.026)**2+((x-.190)/.024)**2)/2)+2.0*np.exp(-(((z-.135)/.018)**2+((x-.180)/.018)**2)/2)+1.5*np.exp(-(((z-.122)/.020)**2+((x-.215)/.022)**2)/2)-1.6*np.exp(-(((z-.065)/.030)**2+((x-.175)/.016)**2)/2))
for a,bz,w_ in((.085,.35,.0030),(.050,-.25,.0028),(.105,.1,.0026)):H-=sole*.34*mm*(.55+.45*np.sin(x*260+a*90))*G(z-a-bz*(x-.195),w_)
top=ss(.3,.7,NY)*ss(.10,.06,y)*ss(.03,.06,z)
for xx in(-.020,-.006,.008,.021):H+=top*1.3*mm*G(x-.196-xx*(.55+(z-.03)*5.),.0032)*(1-ss(.12,.16,z))
H*=ok
# one surface: no step at the seam where the leg was cut open to lie flat
fill_=lambda a:a[tuple(edt(~ok,return_distances=False,return_indices=True))]
H=gf(fill_(H),1.8)
np.savez('legs/h.npz',H=H.astype(np.float32),ok=ok,t=np.nan_to_num(t),mirror=side,ph=ph,sole=sole,ny=NY,y=y,z=z,x=x,fl=fl,lu=lu)
gx,gy=np.gradient(H,axis=1)*N/U,np.gradient(H,axis=0)*N/V;g=float(np.percentile(np.hypot(gx,gy)[ok],99.7));print('steepest',g,'height mm',H[ok].min()*1e3,H[ok].max()*1e3)
cv2.imwrite('legs/h.png',((H-H.min())/np.ptp(H)*255).astype(np.uint8));json.dump({'g':g},open('legs/g.json','w'))
