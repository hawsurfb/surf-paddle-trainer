import asyncio,pathlib,sys
# Usage: python3 tools/check.py [page.html]   Needs Playwright. Uses a software 3D renderer.
from playwright.async_api import async_playwright
ROOT=sys.argv[1] if len(sys.argv)>1 else str(pathlib.Path(__file__).resolve().parents[1]/'index.html')
A=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']
res=[]
def ok(n,c,x=''): res.append(bool(c));print('PASS' if c else 'FAIL',n,x)
async def page(b,w,h,still=False,**k):
    c=await b.new_context(viewport={'width':w,'height':h},has_touch=w<900,**k);pg=await c.new_page();pg.er=[]
    pg.on('pageerror',lambda e:pg.er.append(str(e)));pg.on('console',lambda m:pg.er.append(m.text[:300]) if m.type=='error' and 'ERR_FAILED' not in m.text else None)
    if still: await pg.add_init_script('window.__still=1')
    await pg.route(lambda u:u.startswith('https'),lambda r:r.abort());await pg.goto('file://'+ROOT);await pg.wait_for_function('()=>window.__spt',timeout=60000);return pg
E_='''()=>{const vis=e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>0&&c.visibility!=='hidden'&&!e.closest('[hidden]')},o={small:[],off:[],hit:[]};
 document.querySelectorAll('button,input').forEach(e=>{if(!vis(e)||e.id==='scoot')return;const r=e.getBoundingClientRect(),n=e.id||e.textContent.trim();if((r.height<43||r.width<43)&&e.type!=='range')o.small.push(n+Math.round(r.width)+'x'+Math.round(r.height));if(!e.closest('#scroll')&&(r.left<-1||r.right>innerWidth+1||r.top<-1||r.bottom>innerHeight+1))o.off.push(n)});
 const B=['bMore','rail','adj'].map(i=>document.getElementById(i)).filter(vis);if(!document.getElementById('left').classList.contains('shut'))B.push(document.getElementById('tools'));for(const e of document.querySelectorAll('.menu.open'))B.push(e);
 for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){const a=B[i].getBoundingClientRect(),b=B[j].getBoundingClientRect();if(a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)o.hit.push(B[i].id+'/'+B[j].id)}
 o.sc=document.documentElement.scrollWidth>innerWidth;return o}'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=A)
    # iPhone 16, 17 and up, and Galaxy S25/S26: full screen, with browser bars, in a short app window, and sideways. Then desktop.
    for w,h,fr in[(393,430,1),(402,520,1),(393,650,1),(402,680,1),(440,770,1),(360,650,1),(1440,900,1)]+[(*q,0) for q in[(360,780),(384,832),(393,852),(402,874),(412,891),(420,912),(440,956),(780,360),(852,393),(956,440),(768,1024),(1024,768),(1440,900)]]:
      pg=await page(b,w,h,True,reduced_motion='reduce');bad=[]
      if fr: await pg.evaluate("()=>document.documentElement.classList.add('framed')")
      for name,js in[('start',''),('tools',"bMore.click()"),('board',"bSet.click()"),('surfer and paddle',"bWho.click()"),('technique',"bMode.click()"),('mistakes',"document.querySelector('#pTop [data-v=mist]').click()"),('legs',"document.querySelector('#pErr [data-v=legs]').click()"),('coach',"bNotes.click()"),('closed',"bShut.click()"),('folded',"bMore.click()"),('settings',"bGear.click()")]:
        await pg.evaluate('()=>{'+js+';__spt.setT(__spt.S.t)}');await pg.wait_for_timeout(450);o=await pg.evaluate(E_)
        for k in['small','off','hit']:
          if o[k]: bad.append((name,k,o[k]))
        if o['sc']: bad.append((name,'scrolls sideways'))
      ok(f'layout {w}x{h}'+(' inside Claude' if fr else ''),not bad and not pg.er,(bad,pg.er) if bad or pg.er else '');await pg.context.close()
    pg=await page(b,393,740);S=lambda e:pg.evaluate('()=>{const s=__spt,S=s.S;return '+e+'}');E=pg.evaluate
    ok('silent until touched',await S('!s.snd.cx'));t0=await S('S.T');await pg.wait_for_timeout(1500);ok('swims by itself',(await S('S.T'))>t0)
    ok('opens at 1.5x, straight down, closer than before, centred',await S("S.rate===1.5&&S.view==='over'&&!S.manual&&s.goal.r>11&&s.goal.r<16&&s.goal.ox===0&&s.goal.oy===0"),await S('s.goal.r'))
    ok('starts on the NSP board, one Technique sign, not lit',await S("S.board==='NSP'&&bMode.getAttribute('aria-label')==='Technique: Good form'&&!/V16|10v4/.test(bMode.innerHTML)&&!bMode.classList.contains('lit')"))
    W=set()
    for i in range(150):
      await pg.wait_for_timeout(120);W|=set(await E("()=>[...document.querySelectorAll('.tag')].filter(e=>e.style.display!=='none').map(e=>e.textContent)"))
      if not await S('s.FIRST.on'): break
    await pg.wait_for_timeout(1500);ok('three first words, then quiet',W=={'Reach','Pull to the back','Glide'} and not await E("()=>[...document.querySelectorAll('.tag')].some(e=>e.style.display!=='none')"),W)
    await pg.mouse.click(60,300);await pg.wait_for_timeout(700);a=await S('S.T');await pg.wait_for_timeout(500);p1=not await S('S.play') and await S('S.T')==a;await pg.mouse.click(60,300);await pg.wait_for_timeout(700);ok('one tap pauses, one tap plays',p1 and await S('S.play'))
    await pg.mouse.dblclick(60,300);await pg.wait_for_timeout(700);p1=await S('S.play');await pg.click('#bMode');await pg.mouse.click(60,300);await pg.wait_for_timeout(700);ok('double tap and closing a menu do not pause',p1 and await S('S.play') and not await pg.is_visible('#pMode'))
    # reef fish
    FJ="""()=>{const s=__spt,S=s.S,A=REEF.all,play=S.play;S.play=false;S.w=1;S.wv=0;s.plan(true);REEF.deal(7);REEF.gather();let hand=9,hull=0,sand=0,nan=0,n=0;const dt=1/30;
      for(let k=0;k<360;k++){s.advance(dt);s.draw();const H=['R','L'].map(q=>s.boat.localToWorld(s.hands[q].clone()));for(const f of A){if(f.wait>0||f.solid<.05)continue;n++;if(Number.isNaN(f.p.x+f.head.x))nan++;for(const h of H)if(h.y<.02)hand=Math.min(hand,h.distanceTo(f.p));if(f.p.y<-.72)sand++;if(Math.abs(f.p.z)<.3&&Math.abs(f.p.x)<1.4&&f.p.y>-.18)hull++}}
      const a=A.map(f=>f.p.x+f.p.y+f.p.z).join();s.draw();s.draw();const still=a===A.map(f=>f.p.x+f.p.y+f.p.z).join();const wet=REEF.group.visible;S.w=0;s.draw();const dry=REEF.group.visible;S.w=1;s.draw();S.play=play;return{count:A.length,hand:+hand.toFixed(2),hull,sand,nan,n,still,wet,dry}}"""
    VJ="()=>{const s=__spt,S=s.S,p=S.play;S.play=false;const H=[new THREE.Vector3(0,.3,.5),new THREE.Vector3(0,.3,-.5)],o=[];for(const d of[7,8]){REEF.deal(d);let out=0,most=0,first=-1;for(let k=0;k<9000;k++){REEF.update(1/30,.64,H,-.13,{nose:1.4,tail:-1.4},1,.5,1,0);const c=REEF.all.filter(f=>f.wait<1e6).length;most=Math.max(most,c);if(c)out++;if(c&&first<0)first=k/30}o.push([+first.toFixed(1),REEF.log.visits,+(out/9000).toFixed(2),most])}REEF.deal(7);S.play=p;return o}"
    v=await E(VJ);ok('fish turn up by chance, never from the start',all(a[0]>3 and a[1]>5 and .15<a[2]<.7 and a[3]<=12 for a in v) and v[0]!=v[1],v)
    f=await E(FJ);ok('a dozen reef fish',f['count']==12 and f['nan']==0 and f['n']>500,f);ok('fish keep clear of hands, board and sand',f['hand']>.2 and f['hull']==0 and f['sand']==0);ok('fish stop when paused, and are gone with no water',f['still'] and f['wet'] and not f['dry'])
    ok('no muscle view anywhere',await E("()=>!document.getElementById('bMus')&&!document.querySelector('[data-v=mus]')&&!/muscle/i.test(document.body.innerText+COPY.about)"))
    ok('cards off, code kept',await S("s.CARDS===false&&!document.getElementById('card')"));ok('five buttons on the right, settings at the foot',await E("()=>[...rail.querySelectorAll('button:not(#fault)')].map(b=>b.id).join()")=='bMode,bArm,bSlow,bView,bGear');ok('no pause button',await E("()=>!document.getElementById('play')"))
    ok('left tools start folded',await E("()=>document.getElementById('left').classList.contains('shut')&&getComputedStyle(tools).visibility==='hidden'"))
    await pg.wait_for_timeout(4000);ok('quiet sea underneath, softer touches',await S("s.snd.beds>0&&s.snd.bw>0&&s.snd.bw<.04&&s.snd.vol.gain.value<.15"),await S('[s.snd.beds,s.snd.bw,s.snd.vol.gain.value].join()'));await pg.mouse.click(60,300);await pg.wait_for_timeout(900);z=await S('s.snd.bw');await pg.mouse.click(60,300);await pg.wait_for_timeout(700);ok('the sea goes quiet on pause',z==0 and await S('S.play'))
    await pg.click('#bMore');await pg.wait_for_timeout(400);ok('tools open',await pg.is_visible('#bWater'));ok('water sound runs with no breath parts',await S("!!s.snd.cx&&!s.snd.words&&!s.snd.fo&&!s.snd.hf&&!s.snd.hand&&!s.snd.hull&&s.snd.one.in.length===3&&s.snd.one.out.length===3&&s.snd.one.pull.length===3&&!s.SP.bub.visible&&s.SP.bub.geometry.attributes.position.count===0"))
    seq=[await S('[S.sea,S.water,S.view].join()')]
    for i in range(3): await pg.click('#bWater');seq.append(await S('[S.sea,S.water,S.view].join()')+('!' if (await pg.get_attribute('#bWater','aria-label')).split(': ')[1]!=['Cutaway','No water','Ocean'][i] else ''))
    ok('water goes round: ocean, cutaway, no water, ocean, and the camera comes back',seq==['ocean,true,over','cut,true,front','dry,false,front','ocean,true,over'],seq)
    calm=await E("()=>{const s=__spt,S=s.S,k=S.k,r=()=>{let m=0;for(let x=-2;x<2;x+=.1)for(let t=0;t<9;t+=.3)m=Math.max(m,Math.abs(s.hgt(x+.12,.4,t,0)-s.hgt(x,.4,t,0)));return m};S.k=0;const a=r();S.k=1;const b=r();S.k=k;return [a,b]}");ok('cutaway water is smoother than the ocean',calm[1]<calm[0]*.95,[round(x*1000,2) for x in calm])
    await pg.wait_for_timeout(7600);ok('tools fold away by themselves',await E("()=>document.getElementById('left').classList.contains('shut')"))
    await pg.click('#bMore');await pg.wait_for_timeout(350);await pg.click('#bSet');await pg.wait_for_timeout(7000);ok('but wait while you choose',await E("()=>!document.getElementById('left').classList.contains('shut')&&pSet.classList.contains('open')"));await pg.keyboard.press('Escape')
    AL=lambda:pg.get_attribute('#bArm','aria-label');ok('arm button shows the paddle in use',(await AL()).startswith('2-hand') and await S('S.stroke')=='two');i2=await pg.inner_html('#bArm');await pg.click('#bArm');ok('tap, one arm',(await AL()).startswith('One-arm') and await S('S.stroke')=='one' and await pg.inner_html('#bArm')!=i2);await pg.click('#bArm');ok('and back to two',(await AL()).startswith('2-hand'))
    v=[]
    for i in range(6): await pg.click('#bView');v.append(await S('S.view'))
    ok('camera taps through and round',v==['front','side','head','under','over','front'],v);v=[]
    for i in range(6): await pg.click('#bSlow');v.append(await S('S.rate'))
    ok('play button steps speed and round',v==[2,.5,1,1.5,2,.5] and 'Slower, 1 of 4' in await pg.get_attribute('#bSlow','aria-label') and await E("()=>document.querySelectorAll('#rateB .ff .on').length")==1,v)
    for i in range(2): await pg.click('#bSlow')
    for m in['short','weak','wide','side','look','chin','legs']:
      await pg.click('#bMode')
      if await pg.is_visible('#pTop'): await pg.click('#pTop [data-v=mist]')
      await pg.click(f'#pErr [data-v={m}]');got=False
      for i in range(170):
        await pg.wait_for_timeout(100)
        if await S('s.held()'): got=True;break
      await pg.wait_for_timeout(300);a=await S('S.T');lab=await E("()=>[...document.querySelectorAll('.tag')].filter(e=>e.style.display!=='none').map(e=>e.textContent)");VW_=await S('S.view');hits=await E("()=>{const D=__spt.dots(),U=__spt.uiBoxes().slice(0,-1);let n=0;for(const e of document.querySelectorAll('.tag')){if(e.style.display==='none')continue;const r=e.getBoundingClientRect();for(const d of D){const x=Math.max(r.left-d[0],0,d[0]-r.right),y=Math.max(r.top-d[1],0,d[1]-r.bottom);if(x*x+y*y<d[2]*d[2])n++}for(const b of U)if(r.left<b[2]&&r.right>b[0]&&r.top<b[3]&&r.bottom>b[1])n++}return n}");await pg.wait_for_timeout(700);still=abs((await S('S.T'))-a)<1e-9;ok('mistake '+m+': stops with words up',got and still and len(lab)>0 and (await S('S.pos'))==m,lab);ok('  '+m+': right angle, words clear of him, the board and the buttons',VW_==('side' if m in('legs','weak','chin') else 'over') and hits==0,(VW_,hits))
    await pg.wait_for_timeout(3000);a=await S('S.T');await pg.wait_for_timeout(700);ok('then swims on, words gone',(await S('S.T'))>a and not await E("()=>[...document.querySelectorAll('.tag')].some(e=>e.style.display!=='none')"))
    ok('mistake name shown plainly',await pg.inner_text('#fault')=='Legs up');await pg.click('#fault');await pg.wait_for_timeout(1500);ok('tap the name to read it again',await S('s.held()'));await E("()=>{liftR.value=0;liftR.dispatchEvent(new Event('input'))}");ok('feet height reads out',await pg.inner_text('#liftV')=='½ inch');await pg.click('#scoot');ok('scoot up',await pg.inner_text('#posV')=='right spot');ok('both fixed: it says good form, with no warning sign',await pg.inner_text('#fault')=='Good form' and await S("s.fixed()&&bMode.getAttribute('aria-label')==='Technique: Good form'"))
    await pg.click('#bMode');await pg.click('#pErr [data-v=good]');ok('leaving a mistake brings back the speed, the water and the view',await S("S.rate!==1&&S.sea==='ocean'&&S.view==='front'&&!s.TOUR.on"),await S('[S.rate,S.sea,S.view].join()'))
    await E("()=>{gLine.click();__spt.S.rate=.5;bSlow.click();bSlow.click();bSlow.click()}");pre=await S('[S.rate,S.lines].join()');await pg.click('#bMode');await pg.click('#pTop [data-v=mist]');await pg.click('#pErr [data-v=look]');ok('a mistake starts in no water, at normal speed, with the lines on',pre=='2,false' and await S('[S.sea,S.rate,S.lines,S.view].join()')=='dry,1,true,over',pre)
    sq=[];T0=None;gt=await S('s.G().T')
    for i in range(900):
      st,Tn,wait=await E("()=>{const s=__spt,S=s.S;if(!s.HOLD.after&&!s.held())S.rate=S.slow?1:5;return [S.sea+' '+S.view,S.T,S.slow||s.TOUR.from===null]}")
      if not sq or sq[-1][0]!=st: sq.append([st,Tn])
      if len(sq)==3 and Tn-sq[2][1]>gt*1.6: break
      await pg.wait_for_timeout(120)
    ok('one cycle in no water, one in the cutaway, then it stays in the ocean, each from its own camera',[q[0] for q in sq]==['dry over','cut head','ocean back'] and sq[1][1]-sq[0][1]>=gt and sq[2][1]-sq[1][1]>=gt and not await S('s.TOUR.on'),(round(gt,1),sq))
    ok('the center line shows on Looking back',await S('s.course.visible&&s.REFS.c>.9&&!s.plumb.visible'))
    await E("()=>{__spt.S.rate=1;bWater.click();bWater.click();bWater.click()}");await pg.click('#bMode');await pg.click('#pErr [data-v=legs]');await pg.wait_for_function('()=>__spt.plumb.visible',timeout=40000);ok('another mistake starts over in no water, with the level line',await S("S.sea==='dry'&&S.view==='side'&&s.plumb.visible"));await E("()=>gLine.click()");await pg.wait_for_timeout(6000);ok('lines can be turned off inside a mistake',await S('!S.lines&&!s.plumb.visible'))
    await pg.click('#bMode');await pg.click('#pErr [data-v=good]');ok('and the line setting from before comes back',await S('S.lines')==False and await S('S.rate')==2);await E("()=>{gLine.click();bSlow.click();bSlow.click();bSlow.click()}");ok('set back',await S('S.lines&&S.rate===1.5'))
    await pg.click('#bMode');await pg.click('#pTop [data-v=mist]');await pg.click('#pErr [data-v=chin]');await pg.click('#bMode');await pg.click('#pErr [data-v=good]');ok('back to good form',await S('S.pos')=='good' and not await pg.is_visible('#fault') and not await pg.is_visible('#adj'))
    for m in['bump','wave','rest','good']: await pg.click('#bMode');await pg.click(f'#pTop [data-v={m}]');ok('technique '+m,await S('S.pos')==m and await E("m=>bMode.classList.contains('lit')===(m!=='good')",m))
    await pg.click('#bMode');await pg.click('#pTop [data-v=mist]');await pg.click('#pBack');ok('mistakes list has a way back',await pg.is_visible('#pTop [data-v=rest]') and not await pg.is_visible('#pErr'));await pg.keyboard.press('Escape')
    await E("()=>bWater.click()");await pg.click('#bMode');await pg.click('#pTop [data-v=bump]');w=[await S('S.sea')];await E("()=>bWater.click()");w.append(await S('S.sea'));await pg.click('#bMode');await pg.click('#pTop [data-v=good]');w.append(await S('S.sea'));await E("()=>{bWater.click();bWater.click()}");w.append(await S('S.sea'));ok('waves bring the ocean, then the cutaway comes back',w==['ocean','ocean','cut','ocean'],w)
    await pg.click('#bMode');await pg.click('#pTop [data-v=bump]');await pg.wait_for_timeout(1500);seen=set();y=[]
    for i in range(260):
      await pg.wait_for_timeout(250);w=await E("()=>[...document.querySelectorAll('.tag')].filter(e=>e.style.display!=='none').map(e=>e.textContent).join()");y.append(await S('s.boat.position.y'));seen.add(w)
      if {'Build speed','Roll up, reach over','Boost','Let it run'}<=seen and max(y)-min(y)>.08: break
    ok('small waves: all four cues, board rises and falls',{'Build speed','Roll up, reach over','Boost','Let it run'}<=seen and max(y)-min(y)>.08,(seen,round(max(y)-min(y),2)))
    ok('small waves: no pull over the top, a boost right after every crest, 1 then 2 strokes before it',await E("""()=>{const P=PADDLE,c={legs:0,back:0,chin:0,short:0,weak:0,wide:0,side:0,look:0,rest:0},T=P.loop('two',3).T,e=(st,t,s)=>{const o=P.env(st,3,((t%T)+T)%T,s);return o.p1+o.p2};
      const pulls=(a,b)=>{let n=0,on=false;for(let t=a;t<b;t+=.03){const q=e('two',t,'r')>.6;if(q&&!on)n++;on=q}return n};
      return ['two','one'].every(st=>{const g=P.glide(st,3,c);let slow=9;for(let t=0;t<T;t+=.05)slow=Math.min(slow,g.U(t));let good=true;for(let i=0;i<2;i++){const t0=P.BUMP.CT+i*P.BUMP.P;for(let t=t0-.9;t<t0+.25;t+=.05)if(e(st,t,'r')+e(st,t,'l')>.3)good=false;let a=0,b=0;for(let t=t0+.4;t<t0+1.4;t+=.04){a=Math.max(a,e(st,t,'r'));b=Math.max(b,e(st,t,'l'))}if(a<.8||b<.8)good=false}return good&&slow>.3})&&pulls(-.2,P.BUMP.CT)===1&&pulls(P.BUMP.CT+1.6,P.BUMP.CT+P.BUMP.P)===2}"""))
    deep=await E("""()=>{const s=__spt,S=s.S,was=[S.who,S.stroke,S.pos,S.c,S.t],{LEN,NOSE,DRAFT}=s.dims(),v=new THREE.Vector3(),a=new THREE.Vector3();let worst=0,fore=0,far=0;const rhy=S.rhy;S.c={legs:0,back:0,chin:0,short:0,weak:0,wide:0,side:0,look:0,rest:0};
      for(const who of['jay','mia','red']){s.wear(who);for(const pos of['wave','bump','good'])for(const st of['two','one','fol']){S.pos=pos;S.stroke=st==='one'?'one':'two';S.rhy=st==='fol'?'fol':'long';const T=PADDLE.loop(st,pos==='wave'?2:pos==='bump'?3:0).T;for(let t=0;t<T;t+=.15){s.pose(t);for(const k of'RL'){const h=s.hands[k];if(pos==='good'&&h.y<-.15)far=Math.max(far,Math.abs(h.z)-s.halfW(NOSE-h.x));const f=s.feelOf(who)[k];for(let n=0;n<f.n;n++){v.set(0,0,0);for(let j=0;j<4;j++){const w=f.w[n*4+j];if(!w)continue;const b=f.i[n*4+j];v.addScaledVector(a.set(f.p[n*3],f.p[n*3+1],f.p[n*3+2]).sub(s.JP[b]).applyQuaternion(s.Q[b]).add(s.P[b]),w)}
        const d=NOSE-v.x;if(d<=0||d>=LEN)continue;const p=Math.min(s.halfW(d)-Math.abs(v.z),s.deckY(v.x,v.z)-v.y,v.y+DRAFT-s.rock(d));if(n<f.m)worst=Math.max(worst,p);else fore=Math.max(fore,p)}}}}}
      s.wear(was[0]);S.stroke=was[1];S.pos=was[2];S.c=was[3];S.rhy=rhy;s.plan();return [worst*39.37,fore*39.37,far*39.37]}""")
    ok('hands stay out of the board: 3 surfers, 3 modes, every stroke',deep[0]<.1,f'{deep[0]:.2f} in');ok('forearms at most brush the rail',deep[1]<1,f'{deep[1]:.2f} in');ok('hands stay close to the rail while they pull',deep[2]<5,f'{deep[2]:.1f} in from the edge');0;await pg.click('#bMode');await pg.click('#pTop [data-v=good]')
    bd=await E("""()=>{const s=__spt,S=s.S,{P,IX}=s,was=[S.who,S.stroke,S.pos,S.c,S.rhy,S.board,S.lift,S.scoot],z={};for(const k in S.c)z[k]=0;let spot=0,both=0,never=9,peak=0,low=99,lean=0,nan=0,mid=[];const IN=.0254;
      for(const who of['jay','mia','red'])for(const b of who==='jay'?['NSP',"9'6\\"","10'0\\"","11'0\\"","12'0\\""]:['NSP',"9'6\\"",]){s.wear(who);s.shapeBoard(b);S.pos='good';S.c=z;const g=s.legPts(who),d=s.dims();for(const st of['two','fol','one']){S.stroke=st==='one'?'one':'two';S.rhy=st==='fol'?'fol':'long';const T=PADDLE.loop(st,0).T;let home=0,n=0;const hs=[];
        s.pose(0);spot=Math.max(spot,Math.abs((s.toeEnd()-(d.NOSE-d.LEN))/IN-s.TOES()));
        for(let t=0;t<T;t+=.1){s.pose(t);n++;const r=s.lowest(g.R.foot)/IN,l=s.lowest(g.L.foot)/IN,h=(P[IX.head].y-s.deckY(P[IX.head].x,0))/IN;if(!isFinite(r+l+h))nan++;both=Math.max(both,Math.min(r,l));if(r<.15&&l<.15)home++;hs.push(h);if(st==='one'){const v=new THREE.Vector3(1,0,0).applyQuaternion(s.Q[IX.sp3]);lean=Math.max(lean,Math.abs(Math.asin(v.y))*57.3)}}
        never=Math.min(never,home/n);hs.sort((a,b)=>a-b);if(st==='two'){peak=Math.max(peak,hs[n-1]);low=Math.min(low,hs[n-1]);mid.push(hs[n>>1])}}}
      s.wear('jay');s.shapeBoard('NSP');S.stroke='two';S.rhy='long';S.pos='legs';S.scoot=false;S.lift=0;S.c={...z,back:1};s.plan();s.pose(0);const q=s.dims(),off=(s.toeEnd()-(q.NOSE-q.LEN))/IN;
      s.wear(was[0]);s.shapeBoard(was[5]);[S.who,S.stroke,S.pos,S.c,S.rhy]=was;S.lift=was[6];S.scoot=was[7];s.plan();return{spot,both,never,peak,low,mid:Math.max(...mid),lean,nan,off}}""")
    ok('toes sit where they should from the tail: every surfer, board and paddle',bd['spot']<1.1 and not bd['nan'],round(bd['spot'],2));ok('feet take turns and come home to the board on every paddle',bd['both']<.6 and bd['never']>.2,(round(bd['both'],2),round(bd['never'],2)))
    ok('long paddle: head peaks at 12 to 14 inches, and stays near a low middle',bd['low']>12 and bd['peak']<14.2 and bd['mid']<10.6,(round(bd['low'],1),round(bd['peak'],1),round(bd['mid'],1)));ok('one arm: shoulders stay steady',bd['lean']<7,round(bd['lean'],1));ok('too far back: toes hang off the tail',-5<bd['off']<-1,round(bd['off'],1))
    await pg.click('#bGear');await pg.click('#gLine');await pg.wait_for_timeout(300);ok('hand lines off',await S('S.lines')==False);await pg.click('#gLine');await pg.wait_for_timeout(300);ok('hand lines on',await S('S.lines')==True);a=await E("()=>document.documentElement.dataset.theme||''");await pg.click('#gDay');ok('night switch',await E("()=>document.documentElement.dataset.theme")!=a);await pg.keyboard.press('Escape')
    if await E("()=>document.getElementById('left').classList.contains('shut')"): await pg.click('#bMore');await pg.wait_for_timeout(350)
    for q in["9'6\"","10'0\"","12'0\"",'NSP',"11'0\""]:
      await pg.click('#bSet');await E("v=>[...document.querySelectorAll('#pBoard button')].find(b=>b.dataset.v===v).click()",q);o=await E("()=>[__spt.S.board,Math.max(...__spt.boat.children.map(x=>x.children.filter(m=>m.name==='fin'&&m.material.map).length))]");ok('board '+q+', one fin',o==[q,1])
    C=lambda q:E(f"()=>document.querySelector('{q}').click()");RY=lambda:E("()=>[__spt.S.who,__spt.S.rhy,__spt.S.stroke,document.querySelectorAll('#pRhy [aria-checked=true]').length].join()");seq=[]
    for q in['#pWho [data-v=mia]','#pRhy [data-v=long]','#bArm','#pRhy [data-v=fol]','#pWho [data-v=red]','#pWho [data-v=jay]']: await C(q);seq.append(await RY())
    ok('rhythm: favorite comes with the surfer until the student picks one, then it stays',seq==['mia,fol,two,1','mia,long,two,1','mia,long,one,0','mia,fol,two,1','red,fol,two,1','jay,fol,two,1'],seq)
    ok('follow: second hand is half a second behind',await E("()=>{const P=PADDLE,T=P.loop('fol',0).T;for(let t=1;t<T-.1;t+=.1){const a=P.phase('fol',0,t),b=P.phase('fol',0,(t+.5)%T);if(Math.abs(a.r-b.l)>1e-6)return false}return true}"))
    for q in['mia','red','jay']: await pg.click('#bWho');await pg.click(f'#pWho [data-v={q}]');ok('surfer '+q,(await S('S.who'))==q)
    ok('hidden emblem comes up and lights up',await E("()=>{const s=__spt,k=s.S.dist;s.S.dist=s.FIND.first-9;s.draw();const a=s.WU.uEg.value;s.S.dist=s.FIND.first-.8;s.draw();const b=s.WU.uEg.value;s.S.dist=k;s.draw();return a===0&&b===1&&!!s.WU.uEm.value.image&&s.sand!==0}"))
    await pg.mouse.move(190,150);await pg.mouse.down();await pg.mouse.move(240,175,steps=4);await pg.mouse.up();ok('drag turns the view',await S('S.manual'))
    if await E("()=>document.getElementById('left').classList.contains('shut')"): await pg.click('#bMore');await pg.wait_for_timeout(350)
    await E('()=>bNotes.click()');await pg.wait_for_timeout(600);ok('coach opens',await E("()=>document.activeElement.id")=='bShut');await pg.keyboard.press('Escape');await pg.wait_for_timeout(400);ok('Escape closes coach',await E("()=>document.activeElement.id") in('bNotes','bMore'))
    j=await E("()=>{const s=__spt,G=PADDLE.glide('two',3,s.S.c);let m=0;for(let t=0;t<11;t+=.0007){const a=((G.X(t)-PADDLE.crest(t))%15+15)%15;m=Math.max(m,Math.min(a,15-a))}return m}");ok('small waves never jump between crests',j<1e-6,j)
    ok('no errors in live run',not pg.er,pg.er);await pg.context.close()
    pg=await page(b,393,780,False,reduced_motion='reduce');ok('reduced motion waits for play',not await pg.evaluate("()=>__spt.S.play"));await pg.click('#bSlow');ok('play starts it',await pg.evaluate("()=>__spt.S.play&&__spt.S.rate===1.5"));await pg.context.close()
    c=await b.new_context(viewport={'width':393,'height':700});pg=await c.new_page();await pg.add_init_script("HTMLCanvasElement.prototype.getContext=()=>null");await pg.route(lambda u:u.startswith('https'),lambda r:r.abort());await pg.goto('file://'+ROOT);await pg.wait_for_timeout(1500);ok('clear message without 3D',"cannot show 3D" in await pg.inner_text('#wait'));await c.close()
    await b.close()
  print(sum(res),'of',len(res),'passed')
asyncio.run(main())
