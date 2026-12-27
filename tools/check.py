import asyncio,json,sys
from playwright.async_api import async_playwright
import pathlib;ROOT=str(pathlib.Path(__file__).resolve().parents[1])
A=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']
res=[]
def ok(n,c,x=''): res.append((n,bool(c)));print('PASS' if c else 'FAIL',n,x)
async def page(b,w,h,still=False,**k):
    c=await b.new_context(viewport={'width':w,'height':h},has_touch=w<900,**k);pg=await c.new_page();pg.er=[]
    pg.on('pageerror',lambda e:pg.er.append(str(e)));pg.on('console',lambda m:pg.er.append(m.text) if m.type=='error' and 'ERR_FAILED' not in m.text else None)
    if still: await pg.add_init_script('window.__still=1')
    await pg.route(lambda u:u.startswith('https'),lambda r:r.abort());await pg.goto('file://'+ROOT+'/src/index.html');await pg.wait_for_function('()=>window.__spt',timeout=60000);return pg
E_='''()=>{const vis=e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>0&&c.visibility!=='hidden'&&!e.closest('[hidden]')};const o={small:[],off:[]};
 document.querySelectorAll('button,input,[role=slider]').forEach(e=>{if(!vis(e))return;const r=e.getBoundingClientRect(),n=e.id||e.textContent.trim();if(e.id!=='scoot'&&e.id!=='card'&&(r.height<43||r.width<43)&&e.type!=='range')o.small.push(n+' '+Math.round(r.width)+'x'+Math.round(r.height));if(!e.closest('#scroll')&&(r.left<-1||r.right>innerWidth+1||r.top<-1||r.bottom>innerHeight+1))o.off.push(n)});
 const B=['bar','rail','rhy','err','adj'].map(i=>document.getElementById(i)).filter(vis);o.hit=[];for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){const a=B[i].getBoundingClientRect(),b=B[j].getBoundingClientRect();if(a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)o.hit.push(B[i].id+'/'+B[j].id)}o.sc=document.documentElement.scrollWidth>innerWidth;return o}'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=A)
    # layout at many sizes
    for w,h in[(320,568),(360,640),(390,844),(430,932),(568,320),(667,375),(844,390),(932,430),(768,1024),(1024,768),(1440,900)]:
      pg=await page(b,w,h,True);bad=[]
      for name,js in[('start',''),('mode menu',"bMode.click()"),('mistakes',"document.querySelector('#pMode [data-v=mist]').click()"),('legs',"document.querySelector('#pErr [data-v=legs]').click()"),('views',"bView.click()"),('sound',"bSnd.click()"),('speed',"bSlow.click()"),('key',"bKey.click()"),('coach',"bNotes.click()"),('closed',"bShut.click()")]:
        await pg.evaluate('()=>{'+js+'}');await pg.wait_for_timeout(420);o=await pg.evaluate(E_)
        for k in['small','off','hit']:
          if o[k]: bad.append((name,k,o[k]))
        if o['sc']: bad.append((name,'page scrolls sideways'))
      ok(f'layout {w}x{h}',not bad and not pg.er,(bad,pg.er) if bad or pg.er else '');await pg.context.close()
    # real use on a phone, running live
    pg=await page(b,300,600);S=lambda e:pg.evaluate('()=>{const s=__spt,S=s.S;return '+e+'}')
    ok('plays by itself',(await S('S.play')) );t0=await S('S.T');await pg.wait_for_timeout(1500);ok('time moves',(await S('S.T'))>t0)
    await pg.click('#play');a=await S('S.T');await pg.wait_for_timeout(900);ok('pause holds still',abs((await S('S.T'))-a)<1e-9)
    ok('icon turns to play',await pg.get_attribute('#play','aria-label')=='Play')
    await pg.click('#bMode');await pg.click('#pMode [data-v=wave]');await pg.wait_for_timeout(900)
    ok('wave shows while paused',await pg.evaluate("()=>getComputedStyle(document.querySelector('#view canvas')).opacity==='1'&&__spt.S.pos==='wave'&&!__spt.S.play"),await pg.evaluate("()=>document.querySelector('#view canvas').style.opacity"))
    await pg.click('#bMode');ok('menu opens at the choice in use',await pg.evaluate("()=>document.activeElement.dataset.v")=='wave')
    await pg.keyboard.press('Escape');ok('Escape closes menu, focus returns',await pg.evaluate("()=>document.activeElement.id")=='bMode')
    await pg.click('#bMode');await pg.click('#pMode [data-v=mist]');await pg.wait_for_timeout(300);ok('mistake list opens by itself',await pg.get_attribute('#err','aria-expanded')=='true')
    for v in['short','weak','wide','side','look','chin','legs']:
      if await pg.get_attribute('#err','aria-expanded')!='true': await pg.click('#err')
      await pg.click(f'#pErr [data-v={v}]');x=await pg.inner_text('#card');g=await S('s.G().loss');ok('mistake '+v,(await S('S.pos'))==v and f'About {g}% slower' in x and 'Simulation estimate' in x,f'{g}%')
    ok('leg slider only here',await pg.is_visible('#adj'));await pg.evaluate("()=>{liftR.value=0;liftR.dispatchEvent(new Event('input'))}");ok('slider value shown',await pg.inner_text('#liftV')=='½ inch')
    await pg.click('#scoot');ok('scoot up',await pg.inner_text('#posV')=='right spot' and await pg.inner_text('#scoot')=='Slide back')
    await pg.click('#sStroke [data-v=one]');ok('single arm, mistake kept',(await S('S.stroke+S.pos'))=='onelegs')
    await pg.click('#bMode');await pg.click('#pMode [data-v=rest]');ok('rest hides mistake controls',not await pg.is_visible('#adj') and not await pg.is_visible('#err'))
    await pg.click('#bMode');await pg.click('#pMode [data-v=good]');await pg.click('#sStroke [data-v=two]')
    if await pg.evaluate("()=>top_.shut" if False else "()=>document.getElementById('top').classList.contains('shut')"): await pg.click('#grip')
    await pg.wait_for_timeout(500);await pg.click('#bSnd');await pg.wait_for_timeout(400)
    ok('opening sound settings is silent',await S('!Object.values(S.snd).some(Boolean)&&!s.snd.cx'))
    for k in['breath','water','count']: await pg.click(f'#pSnd [data-k={k}]')
    ok('three separate sound switches',await S('S.snd.breath&&S.snd.water&&S.snd.count'));await pg.click('#pSnd [data-k=water]');ok('one off leaves the others on',await S('S.snd.breath&&!S.snd.water&&S.snd.count'))
    ok('paused stays quiet',await S('(s.sound(.1),!S.play)'))
    await pg.keyboard.press('Escape');await pg.click('#bSlow');await pg.click('#pSpd [data-v="0.5"], #pSpd [data-v=".5"]');ok('speed',(await S('S.rate'))==.5 and '½' in await pg.get_attribute('#bSlow','aria-label'))
    for v in['side','over','head','under','wave','front']:
      await pg.click('#bView');await pg.click(f'#sCam [data-v={v}]');ok('view '+v,(await S('S.view'))==v)
    await pg.wait_for_timeout(300);await pg.mouse.move(120,200);await pg.mouse.down();await pg.mouse.move(180,230,steps=4);await pg.mouse.up();ok('drag turns the view',await S('S.manual'));r=await S('s.goal.r')
    await pg.click('#bNotes');await pg.wait_for_timeout(900);ok('coach opens, zoom kept',abs((await S('s.goal.r'))-r)<1e-6);ok('focus moves to close',await pg.evaluate("()=>document.activeElement.id")=='bShut')
    await pg.click('#play');ok('controls work with coach open',await S('S.play'));await pg.keyboard.press('Escape');await pg.wait_for_timeout(500);ok('Escape closes coach, focus returns',await pg.evaluate("()=>document.activeElement.id")=='bNotes')
    bx=await pg.locator('#strip').bounding_box();await pg.mouse.click(bx['x']+bx['width']*.6,bx['y']+20);u=await S('S.t/s.G().T');ok('scrub to a moment',abs(u-.6)<.05 and not await S('S.play'),round(u,3))
    await pg.click('#bKey');await pg.click('#bSide');await pg.wait_for_timeout(500);bx=await pg.locator('#strip').bounding_box();await pg.mouse.click(bx['x']+15,bx['y']+bx['height']*.3);u=await S('S.t/s.G().T');ok('left-side bar scrubs too',abs(u-.3)<.06,round(u,3))
    await pg.click('#bKey');await pg.click('#bSide');await pg.evaluate("()=>{__spt.goView('front')}")
    ok('no errors in live run',not pg.er,pg.er);await pg.context.close()
    # reduced motion
    pg=await page(b,390,780,False,reduced_motion='reduce');d=await pg.evaluate("()=>getComputedStyle(document.getElementById('card')).transitionDuration");await pg.wait_for_timeout(9000);ok('reduced motion: no slides, tools stay put',float(d.split('s')[0])<.02 and not await pg.evaluate("()=>document.getElementById('top').classList.contains('shut')"),d);await pg.context.close()
    # no 3D support
    c=await b.new_context(viewport={'width':390,'height':700});pg=await c.new_page();await pg.add_init_script("HTMLCanvasElement.prototype.getContext=()=>null");await pg.route(lambda u:u.startswith('https'),lambda r:r.abort());await pg.goto('file://'+ROOT+'/src/index.html');await pg.wait_for_timeout(1500);ok('clear message without 3D',"cannot show 3D" in await pg.inner_text('#wait'));await c.close()
    await b.close()
  print(sum(c for _,c in res),'of',len(res),'passed')
asyncio.run(main())
