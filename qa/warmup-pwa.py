from playwright.sync_api import sync_playwright
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import threading,os,sys
from pathlib import Path
folder=sys.argv[1]  # exported tree of commit 2128dd0
assert 'matkarta-shell-v50' in (Path(folder)/'sw.js').read_text()
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*args,**kw):
  super().__init__(*args,directory=folder,**kw)
 def log_message(self,*a): pass
server=ThreadingHTTPServer(('127.0.0.1',3189),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
base='http://127.0.0.1:3189/'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox'])
 c=b.new_context()
 p=c.new_page()
 p.set_default_timeout(10000)
 errors=[]
 p.on('pageerror',lambda e: errors.append(e.stack))
 p.goto(base+'#unit/4.7')
 p.wait_for_function('!!navigator.serviceWorker.controller')
 p.evaluate("""()=>{localStorage.setItem('matkarta.fractions.equal.v1.name','"Ученик"');localStorage.setItem('matkarta.course.v1.["ученик","4.7"]','{"mastered":true,"last":{"score":15}}')}""")
 assert p.evaluate('caches.keys()')==['matkarta-shell-v50']
 print('Original v50 controlling page')
 folder=str(Path.cwd())
 p.evaluate('navigator.serviceWorker.ready.then(r=>r.update()).then(()=>true)')
 for _ in range(100):
  if p.evaluate('caches.keys()')==['matkarta-shell-v51']: break
  p.wait_for_timeout(100)
 assert p.evaluate('caches.keys()')==['matkarta-shell-v51']
 p.goto(base+'index.html#unit/5.5')
 p.wait_for_selector('#warmContent h2')
 p.wait_for_function("document.querySelector('#warmContent [data-digit]') !== null")
 print('Update',p.evaluate('caches.keys()'),p.evaluate('MKWarmStorage.load("ученик").runs["5.5"].list'))
 snapshot=p.evaluate("JSON.stringify(localStorage)")
 c.set_offline(True)
 p.reload()
 p.wait_for_selector('#warmContent h2')
 assert p.evaluate("JSON.stringify(localStorage)")==snapshot
 print('Offline resume, no change to progress')
 for i in range(3):
  p.evaluate("""()=>{
    const r=MKWarmStorage.load("ученик").runs["5.5"];
    const opts=document.querySelectorAll('#warmContent [data-option]');
    if(opts.length)opts[r.task.answer[0]].click();
    else document.querySelectorAll('#warmContent input').forEach((el,j)=>{el.value=r.task.answer[j];el.dispatchEvent(new Event('input',{bubbles:true}))});
    document.querySelector('#warmContent button[type=submit]').click();
  }""")
 p.locator('.wu-badge').wait_for()
 p.locator('#unit-shell .lesson-card.primary').click()
 p.locator('#paper #check').wait_for()
 p.goto(base+'#preparation/primes/lesson')
 p.locator('#warmContent h2').wait_for()
 print('Offline trainer & preparation available')
 assert not errors,errors
 assert p.evaluate('caches.keys()')==['matkarta-shell-v51']
 print('PWA OK')
 b.close()
server.shutdown()
