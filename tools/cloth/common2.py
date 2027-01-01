import sys;sys.path.insert(0,'/home/claude/surf/bl')
from common import *
WHO={}
def rider(who):
    """body, weights, garments and bone positions for one surfer"""
    b=dict(B['body']);o=dict(names=names)
    if who=='jay':b.update(J['body']);g={'top':J['top'],'shorts':J['shorts']}
    elif who=='red':b.update(B['mw']);g={'shorts':B['shorts']}
    else:
        M=load('mia-data.js');b.update(M['body']);g={'suit':M['suit']}
    d=json.load(open(f'/home/claude/surf/bl2/b_{who}.json'));return b,g,{k:np.array(v).reshape(-1,4,4).transpose(0,2,1) for k,v in d.items()}
