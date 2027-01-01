# simple bones and joints where the tendons attach, drawn on the standing body: 1 = bone, with a height and a shade
import numpy as np
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def seg(q,a,b,ra,rb): # rounded bar between two points, thickness may change along it
    a=np.array(a);b=np.array(b);d=b-a;t=np.clip(((q-a)@d)/(d@d),0,1);return np.linalg.norm(q-a-t[:,None]*d,axis=1)-(ra+(rb-ra)*t),t
def joint(q,c,ax,nrm,up,lo,wu,wl,ring=0,reach=.075):
    """two bone ends meeting. returns how solid the bone looks (0 to 1) and its shade. ax points toward the hand or foot, nrm out of the flat side"""
    ax=np.array(ax,float);ax/=np.linalg.norm(ax);r=q-np.array(c);s=r@ax;z=np.array(nrm,float);z-=ax*(z@ax);z/=np.linalg.norm(z);side=np.cross(ax,z);rad=r-np.outer(s,ax);w=rad@side;R=np.linalg.norm(rad,axis=1);near=R<reach
    def end(t,L,shaft,head): # t: distance from the joint along the bone. a shaft that swells into two rounded knobs
        W=shaft+(head-shaft)*ss(.040,.012,t);knobs=np.maximum(0,1-((t-.013)/.0145)**2-((np.abs(w)-head*.52)/(head*.62))**2)**.5;body=np.maximum(0,1-(w/np.maximum(W,1e-3))**2)**.5*ss(.006,.020,t)
        h=np.maximum(knobs,.86*body)*(t>.0012);return h*ss(L,L*.55,t)
    h=np.where(s<0,end(-s,up,*wu),end(s,lo,*wl));back=rad@z
    if ring:h=np.maximum(h,ring*(.55+.45*np.abs(np.cos(1.5*np.arctan2(w,back))))*ss(.0012,.009,np.abs(s))*ss(.030,.018,np.abs(s)))
    line=np.exp(-(s/.0016)**2)*(np.abs(w)<max(wu[1],wl[1])*(1.06 if not ring else 9))
    a=np.maximum(ss(.10,.62,h),.9*line*(np.abs(s)<.006));return np.where(near,a,0),np.where(near,np.clip(.16+.66*h-.35*line,0,1),0)
def bones(p,jp,HP):
    q=p.copy();q[:,0]=np.abs(q[:,0]);J={k:(abs(v[0]),v[1],v[2]) for k,v in jp.items()};dep=np.full(len(q),-1.);carve=np.zeros(len(q),bool);shade=np.full(len(q),.62)
    def add(d,c=False):
        nonlocal dep,carve
        m=d>dep;dep=np.where(m,d,dep);carve|=(d>0)&c
    # spine: one bump per vertebra
    if 1:
        y=q[:,1];k=(y-1.005)/.0262;f=np.abs(k-np.round(k));on=(y>1.0)&(y<1.525)&(q[:,2]<.0);add(np.where(on,.0078-np.hypot(q[:,0],0)-.0052*ss(.22,.5,f),-1),True)
    # shoulder blade ridge running out to the point of the shoulder, and the collarbone
    d,t=seg(q,(.062,1.392,-.098),(.176,1.452,-.046),.0050,.0068);add(np.where(q[:,2]<-.02,-d+.004,-1),True)
    d,t=seg(q,(.176,1.455,-.040),(.196,1.474,.006),.0085,.0100);add(-d+.003,True)
    d,t=seg(q,(.022,1.448,.092),(.190,1.478,.014),.0062,.0068);add(np.where(q[:,2]>-.01,-d+.006,-1),True)
    sub=lambda a,b:tuple(np.array(a)-np.array(b))
    HP=np.array(HP,float)*np.array([-1,1,1]);soft=np.zeros(len(q));tone=np.zeros(len(q))
    for a,t in(joint(q,J['la1'],sub(J['la2'],J['ua1']),(0,0,1),.050,.050,(.010,.024),(.011,.022),ring=.72),
               joint(q,np.array(J['hand'])-.004*np.array([.5,-.5,.7]),sub(J['hand'],J['la1']),HP,.050,.036,(.012,.021),(.010,.020),reach=.05),
               joint(q,np.array(J['ca1'])+np.array([0,-.004,0]),(0,-1,0),(0,0,1),.085,.090,(.015,.034),(.014,.031))):
        m=a>soft;soft=np.where(m,a,soft);tone=np.where(m,t,tone)
    d=np.linalg.norm(q-np.array((.170,.868,-.016)),axis=1);add(np.where(q[:,0]>.13,.0175-d,-1),True)
    return dep,carve,soft,tone
