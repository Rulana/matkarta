"""Smoke tests on a disposable local copy. Use an HTTP server that supports video ranges."""
import sys,os
from playwright.sync_api import sync_playwright
base=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:3000/'
errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox'])
 p=b.new_page()
 p.on('pageerror',lambda e: errors.append(e.stack))
 p.set_default_timeout(6000)
 p.goto(base)
 p.evaluate('navigator.serviceWorker.ready.then(()=>true)')
 def frame(path,sel):
  p.goto(base+path)
  child=p.frame_locator('#activityFrame')
  child.locator(sel).first.wait_for()
  return child
 for i in range(1,10):
  path='#lesson/'+str(i)+'/'
  frame(path+'guide','#rules li')
  f=frame(path+'trainer','body')
  assert len(f.locator('body').inner_text().strip())>12
  p.goto(base+path+'video')
  p.wait_for_function('document.querySelector("video").readyState>=1')
  p.evaluate("async()=>{const v=document.querySelector('video');v.muted=true;await v.play();v.currentTime=v.duration/2}")
  p.wait_for_function("document.querySelector('video').currentTime>document.querySelector('video').duration/2+.1")
  print('Guide, trainer and video seek/play OK',i,flush=True)
 f=frame('#review/mix','body')
 assert len(f.locator('body').inner_text().strip())>12
 for path in ['#lesson/1/game','#lesson/1/relax','#lesson/6/delivery']:
  f=frame(path,'button:visible')
  f.locator('button:visible:enabled').first.evaluate('b=>b.click()')
  print(path,'OK',flush=True)
 for path in ['#preparation/sad-svetlyachkov/lesson','#preparation/dva-mosta/lesson','#preparation/vstrecha-na-ostanovke/lesson','#fractions/sladkaya-dolya','#fractions/vitrazh','#fractions/kofeynya']:
  p.goto(base+path)
  if p.locator('#warmupView').is_visible():
   for _ in range(3):
    p.evaluate("""()=>{
     const r=Object.values(MKWarmStorage.load('').runs).find(r=>!r.completed);
     const opts=document.querySelectorAll('#warmContent [data-option]');
     if(opts.length)opts[r.task.answer[0]].click();
     else document.querySelectorAll('#warmContent input').forEach((el,j)=>{el.value=r.task.answer[j];el.dispatchEvent(new Event('input',{bubbles:true}))});
     document.querySelector('#warmContent button[type=submit]').click();
    }""")
  f=p.frame_locator('#cakeView iframe')
  f.locator('button:visible:enabled').first.wait_for()
  f.locator('button:visible:enabled').first.evaluate('b=>b.click()')
  p.wait_for_timeout(150)
  print(path,'OK',flush=True)
 print('Errors',errors)
 assert not errors
 b.close()
