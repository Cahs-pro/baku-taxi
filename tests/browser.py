import json,subprocess,time
from playwright.sync_api import sync_playwright
def g(*p):return [{'lat':40.4002+a/110540,'lon':49.9448+b/84800} for a,b in p]
M=json.dumps({'elements':[{'type':'way','id':1,'tags':{'highway':'secondary'},'geometry':g(*[(x,0) for x in range(-300,301,50)])},{'type':'way','id':2,'tags':{'highway':'secondary'},'geometry':g(*[(0,x) for x in range(-300,301,50)])}]})
SDK="""window.log=[];const bad=()=>{throw Error('off')};window.CrazyGames={SDK:{environment:'local',init:async()=>{},data:{getItem:bad,setItem:bad},game:{settings:{muteAudio:true},addSettingsChangeListener(){},loadingStart:()=>log.push('L+'),loadingStop:()=>log.push('L-'),gameplayStart:()=>log.push('G+'),gameplayStop:()=>log.push('G-')}}};
const A=AudioContext;window.AudioContext=function(){return window.ac=new A()}"""
s=subprocess.Popen(['python3','-m','http.server','8130'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
def check(n,c):print('PASS' if c else 'FAIL',n)
try:
 with sync_playwright() as p:
  b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'])
  def page(map_ok=True,block=None,**kw):
   pg=b.new_page(**kw);pg.errors=[];pg.on('pageerror',lambda e:pg.errors.append(str(e)))
   pg.route('**/crazygames-sdk-v3.js',lambda r:r.fulfill(body=SDK,content_type='text/javascript'))
   for u in('**/api/map','**/data/map.json'):pg.route(u,lambda r:r.fulfill(body=M,content_type='application/json') if map_ok else r.fulfill(status=404,body=''))
   if block:pg.route(block,lambda r:r.abort())
   pg.goto('http://localhost:8130/');return pg
  pg=page(False);pg.wait_for_selector('#resume:visible',timeout=40000)
  check('map failure shows retry, buttons disabled, loading balanced',pg.is_disabled('#free') and pg.evaluate('log.join()')=='L+,L-')
  pg=page(block='**/car_*.gltf');pg.wait_for_selector('#career:enabled',timeout=60000);pg.click('#career');time.sleep(2)
  pg.screenshot(path='/tmp/j.png');check('model fallback, career job created','Sərnişini' in pg.inner_text('#job') and not pg.errors)
  check('muteAudio keeps audio suspended',pg.evaluate('ac.state')=='suspended')
  pg.keyboard.down('w');time.sleep(3);pg.keyboard.up('w');pg.keyboard.press('Escape');vis=pg.is_visible('#resume')
  check('broken SDK data falls back to localStorage',pg.evaluate("JSON.parse(localStorage.bakutaxi).km")>0)
  pg.click('#resume');time.sleep(1);check('Davam et resumes',vis and not pg.is_visible('#menu') and pg.evaluate('log.join()')=='L+,L-,G+,G-,G+')
  pg.keyboard.press('Escape');pg.keyboard.press('Escape');check('Esc also resumes',not pg.is_visible('#menu'))
  pg.click('#resume') if pg.is_visible('#resume') else None
  pg.evaluate("import('/src/chat.js').then(m=>{window.c=m.createChat({ctx:()=>({x:0,z:0,places:[],clock:'10:00'}),canSpeak:()=>false});c.open({name:'Aysel',turns:0})})")
  pg.fill('#chat input >> nth=-1','salam, saat neçədir?');pg.press('#chat input >> nth=-1','Enter');check('chat answers typed text','10:00' in pg.inner_text('#chat >> nth=-1'))
  pg.evaluate('c.close()')
  for _ in range(4):pg.keyboard.press('t')
  time.sleep(2);pg.screenshot(path='/tmp/n.png');check('night without errors',not pg.errors)
  for w in(320,375):
   pg=page(viewport={'width':w,'height':640},has_touch=True,is_mobile=True);pg.wait_for_selector('#free:enabled',timeout=60000);pg.tap('#career')
   r=pg.eval_on_selector_all('#t button','a=>a.map(e=>e.getBoundingClientRect().toJSON())')
   over=any(a['left']<c['right']-.5 and c['left']<a['right']-.5 and a['top']<c['bottom']-.5 and c['top']<a['bottom']-.5 for i,a in enumerate(r) for c in r[i+1:])
   check(f'{w}px: 15 touch buttons, on screen, no overlap',len(r)==15 and not over and all(x['left']>=0 and x['right']<=w for x in r));pg.screenshot(path='/tmp/mob.png');print(pg.errors)
finally:s.kill()
