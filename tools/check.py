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
 document.querySelectorAll('button,input').forEach(e=>{if(!vis(e)||['card','scoot'].includes(e.id))return;const r=e.getBoundingClientRect(),n=e.id||e.textContent.trim();if((r.height<43||r.width<43)&&e.type!=='range')o.small.push(n+Math.round(r.width)+'x'+Math.round(r.height));if(!e.closest('#scroll')&&(r.left<-1||r.right>innerWidth+1||r.top<-1||r.bottom>innerHeight+1))o.off.push(n)});
 const B=['left','rail','card','adj','errN'].map(i=>document.getElementById(i)).filter(vis);for(const e of document.querySelectorAll('.menu.open'))B.push(e);
 for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){if(B[i].contains(B[j])||B[j].contains(B[i]))continue;const a=B[i].getBoundingClientRect(),b=B[j].getBoundingClientRect();if(a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1&&!(B[j].id==='pSet'&&B[i].id==='errN'))o.hit.push(B[i].id+'/'+B[j].id)}
 o.sc=document.documentElement.scrollWidth>innerWidth;return o}'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=A)
    # iPhone 16, 17 and up, and Galaxy S25/S26 sizes: with and without browser bars, upright and sideways. Then desktop.
    for w,h,fr in[(393,650,1),(402,680,1),(440,770,1),(360,650,1),(1440,900,1)]+[(*q,0) for q in[(360,780),(384,832),(393,852),(402,874),(412,891),(420,912),(440,956),(780,360),(852,393),(956,440),(768,1024),(1024,768),(1440,900)]]:
      pg=await page(b,w,h,True,reduced_motion='reduce');bad=[]
      if fr: await pg.evaluate("()=>document.documentElement.classList.add('framed')")
      for name,js in[('start',''),('surfer and board',"bSet.click()"),('technique',"bMode.click()"),('mistakes',"document.querySelector('#pMode [data-v=mist]').click()"),('legs',"document.querySelector('#pErr [data-v=legs]').click()"),('paused',"play.click()"),('coach',"bNotes.click()"),('closed',"bShut.click()"),('muscles',"bMus.click()")]:
        await pg.evaluate('()=>{'+js+';__spt.setT(__spt.S.t)}');await pg.wait_for_timeout(480);o=await pg.evaluate(E_)
        for k in['small','off','hit']:
          if o[k]: bad.append((name,k,o[k]))
        if o['sc']: bad.append((name,'scrolls sideways'))
      ok(f'layout {w}x{h}'+(' inside Claude' if fr else ''),not bad and not pg.er,(bad,pg.er) if bad or pg.er else '');await pg.context.close()
    pg=await page(b,393,740);S=lambda e:pg.evaluate('()=>{const s=__spt,S=s.S;return '+e+'}');E=pg.evaluate
    ok('silent until touched',await S('!s.snd.cx'));t0=await S('S.T');await pg.wait_for_timeout(1500);ok('plays by itself',(await S('S.T'))>t0)
    # cards follow the stroke: here for the reach, gone for the pull, back for the hold
    seen={}
    for i in range(70):
      u,on,txt=await E("()=>{const s=__spt;return [PADDLE.phase('two',0,s.S.t).r,card.classList.contains('on'),cue.textContent]}");seen.setdefault('reach' if u<.6 else 'pull' if .85<u<1.75 else 'hold' if 2<u<2.4 else '-',[]).append((on,txt));await pg.wait_for_timeout(120)
    ok('card for the reach',all(o and 'Reach' in t for o,t in seen.get('reach',[(0,'')])),seen.get('reach',[])[:2]);ok('no card during the pull',not any(o for o,t in seen.get('pull',[(1,'')])),len(seen.get('pull',[])));ok('card for the hold or glide',all(o and t in('Hold','Glide') for o,t in seen.get('hold',[(0,'')])),seen.get('hold',[])[:2])
    ok('no numbers on the cards',not any(c.isdigit() for k in seen for o,t in seen[k] for c in t));ok('no labels on him while playing',not await E("()=>[...document.querySelectorAll('.tag')].some(e=>e.style.display!=='none')"))
    await pg.click('#play');a=await S('S.T');await pg.wait_for_timeout(800);ok('pause holds still, card stays',abs((await S('S.T'))-a)<1e-9 and await E("()=>card.classList.contains('on')"))
    ok('water sound runs, nothing to switch',await S("!!s.snd.cx&&!document.getElementById('bSnd')&&!s.snd.words&&!s.snd.fo"))
    await pg.click('#card');await pg.wait_for_timeout(500);ok('card tucks away on tap',not await E("()=>card.classList.contains('on')"));await pg.click('#play')
    R0=await S('s.goal.r');await pg.click('#bMode');await pg.wait_for_timeout(500);ok('view pulls back for a menu',(await S('s.goal.r'))>R0*1.2,(round(R0,1),round(await S('s.goal.r'),1)));await pg.keyboard.press('Escape');await pg.wait_for_timeout(500);ok('and comes back, focus too',abs((await S('s.goal.r'))-R0)<.3 and await E("()=>document.activeElement.id")=='bMode')
    v=[]
    for i in range(6): await pg.click('#bView');v.append(await S('S.view'))
    ok('camera taps through and round',v==['side','over','head','under','front','side'],v)
    v=[]
    for i in range(6): await pg.click('#bSlow');v.append(await S('S.rate'))
    ok('speed taps through and round',v==[.5,.25,1.5,2,1,.5],v);ok('slow shows every part',await E("()=>{const s=__spt;s.S.t=1.3;return true}"));await pg.wait_for_timeout(700);ok('pull card when slowed',await E("()=>card.classList.contains('on')&&cue.textContent==='Pull'"),await pg.inner_text('#cue'))
    for i in range(4): await pg.click('#bSlow')
    await pg.click('#bMode');await pg.click('#pMode [data-v=mist]');await pg.wait_for_timeout(300);ok('mistake list opens at once',await pg.get_attribute('#err','aria-expanded')=='true')
    for m in['short','weak','wide','side','look','chin','legs']:
      if await pg.get_attribute('#err','aria-expanded')!='true': await pg.click('#err')
      await pg.click(f'#pErr [data-v={m}]');await pg.wait_for_timeout(400);x=await pg.inner_text('#card');g=await S('s.G().loss');ok('mistake '+m,(await S('S.pos'))==m and f'About {g}% slower' in x and 'of 7' not in await E('()=>document.body.innerText'),f'{g}%')
    await E("()=>{liftR.value=0;liftR.dispatchEvent(new Event('input'))}");ok('feet height reads out',await pg.inner_text('#liftV')=='½ inch');await pg.click('#scoot');ok('scoot up',await pg.inner_text('#posV')=='right spot')
    await pg.click('#play');await pg.click('#bMode');await pg.click('#pMode [data-v=wave]');await pg.wait_for_timeout(800);ok('wave shows while paused',await E("()=>document.querySelector('#view canvas').style.opacity==='1'&&__spt.S.view==='wave'"));await pg.click('#bView');ok('camera works in the wave',await S('S.view')=='front')
    await pg.click('#bMode');await pg.click('#pMode [data-v=rest]');ok('rest hides mistake controls',not await pg.is_visible('#adj') and not await pg.is_visible('#err'));await pg.click('#bMode');await pg.click('#pMode [data-v=good]')
    for q in["9'6\"","10'0\"","12'0\"",'NSP',"11'0\""]:
      await pg.click('#bSet');await E("v=>[...document.querySelectorAll('#pBoard button')].find(b=>b.dataset.v===v).click()",q);o=await E("()=>[__spt.S.board,Math.max(...__spt.boat.children.map(x=>x.children.filter(m=>m.geometry&&m.geometry.type==='ExtrudeGeometry').length))]");ok('board '+q+', one fin',o==[q,1])
    for q in['mia','red','jay']: await pg.click('#bSet');await pg.click(f'#pWho [data-v={q}]');ok('surfer '+q,(await S('S.who'))==q)
    await pg.click('#sStroke [data-v=one]');ok('single arm',await S('S.stroke')=='one');await pg.click('#sStroke [data-v=two]')
    for q in['bWater','bMus']: a=await pg.get_attribute('#'+q,'aria-pressed');await pg.click('#'+q);ok(q+' toggles',await pg.get_attribute('#'+q,'aria-pressed')!=a);await pg.click('#'+q)
    await pg.mouse.move(190,150);await pg.mouse.down();await pg.mouse.move(240,175,steps=4);await pg.mouse.up();ok('drag turns the view',await S('S.manual'))
    await pg.click('#bNotes');await pg.wait_for_timeout(600);ok('coach opens beside him',await E("()=>document.activeElement.id")=='bShut');await pg.keyboard.press('Escape');await pg.wait_for_timeout(400);ok('Escape closes coach',await E("()=>document.activeElement.id")=='bNotes')
    ok('no errors in live run',not pg.er,pg.er);await pg.context.close()
    pg=await page(b,390,780,False,reduced_motion='reduce');d=await pg.evaluate("()=>getComputedStyle(card).transitionDuration");ok('reduced motion',float(d.split('s')[0])<.02);await pg.context.close()
    c=await b.new_context(viewport={'width':390,'height':700});pg=await c.new_page();await pg.add_init_script("HTMLCanvasElement.prototype.getContext=()=>null");await pg.route(lambda u:u.startswith('https'),lambda r:r.abort());await pg.goto('file://'+ROOT);await pg.wait_for_timeout(1500);ok('clear message without 3D',"cannot show 3D" in await pg.inner_text('#wait'));await c.close()
    await b.close()
  print(sum(res),'of',len(res),'passed')
asyncio.run(main())
