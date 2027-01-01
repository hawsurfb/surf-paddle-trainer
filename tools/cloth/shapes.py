import sys;sys.path[:0]=['/home/claude/surf/bl2','/home/claude/surf/bl']
from common2 import *
import cv2
S_=2048;src=open('bl/maps.py').read();exec(src[src.index("def raster("):src.index("def vn(")])
uv=b64(B['body']['uv'],np.uint16).reshape(-1,2)/65535.;bf=F(B['body'])
def P3(who,N=S_):
    BD,GM,_=rider(who);p=P(BD['p']);return np.stack([raster(uv[bf],p[bf][:,:,k],N) for k in range(3)],2)
