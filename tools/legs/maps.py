# two small images for the app: the slope of the sculpt with its shade, and where the skin is warmer, paler or darker
import sys;sys.path[:0]=['/home/claude/surf/bl2','/home/claude/surf/bl']
from common2 import *
import cv2
from scipy.ndimage import gaussian_filter as gf,distance_transform_edt as edt
U,V,N=.65,.46,1536;z=np.load('legs/h.npz');H,ok,t,ph,sole,y,zz,x=(z[k] for k in('H','ok','t','ph','sole','y','z','x'));g=json.load(open('legs/g.json'))['g'];near=edt(~ok,return_distances=False,return_indices=True);fill=lambda a:a[tuple(near)]
ao=fill(np.load('legs/ao.npy'));hol=gf(H,26)-H;cav=np.clip(hol/.0022,-.5,1)*.22;shade=np.clip(gf(np.clip(ao,0,1),1.2)*.5+.5-cav*fill(ok*1.),0,1)
gx,gy=np.gradient(H,axis=1)*N/U,np.gradient(H,axis=0)*N/V;enc=lambda a:np.clip(a/g*.5+.5,0,1)*255
m=np.stack([shade*255*.88,enc(gy),enc(gx)],2).round().astype(np.uint8) # b shade, g down, r across
r=np.random.default_rng(4);nz=lambda s:(lambda q:q/q.std())(gf(r.standard_normal((N,N)),s,mode='wrap'));mot=.55*nz(22)+.45*nz(7)+.25*nz(2.2)
G=lambda a,s:np.exp(-(a/s)**2/2);ss=lambda a,b,v:(lambda q:q*q*(3-2*q))(np.clip((v-a)/(b-a),0,1));foot=ss(.10,.05,y)
warm=.30*G(t+.0,.07)*np.maximum(G(ph,38),G(abs(ph)-180,40))+.55*foot*ss(.155,.19,zz)+.55*foot*ss(.0,-.035,zz)+.28*sole+.20*G(t-.97,.05)*G(abs(ph)-98,22);warm=np.clip(gf(fill(warm),4)+.05*mot,0,1)
NYs=ss(-.05,-.6,z['ny'])*ss(.062,.040,y);pale=np.clip(gf(fill(NYs),6),0,1);dark=np.clip(.5+.13*mot+.22*fill(G(t+.02,.05)*G(abs(ph)-180,40))+.10*fill(ss(.05,.30,t)*(1-ss(.8,1.,t))),0,1)
# a few faint veins on the foot and the inner ankle, and tiny pores
c=np.stack([dark*255,pale*255,warm*255],2).round().astype(np.uint8);c=cv2.resize(c,(768,768),interpolation=cv2.INTER_AREA)
e=lambda im,q:'data:image/webp;base64,'+base64.b64encode(cv2.imencode('.webp',im,[cv2.IMWRITE_WEBP_QUALITY,q])[1].tobytes()).decode()
d={'map':e(m,86),'tone':e(c,80),'g':g,'u':U,'v':V};open('legs/legs-data.js','w').write('/* the sculpted surface of the legs, baked in Blender */\nconst LEGS='+json.dumps(d)+';\n');print({k:len(v)//1024 if isinstance(v,str) else v for k,v in d.items()});cv2.imwrite('/tmp/h.png',np.hstack([cv2.resize(m,(768,768)),c]))
