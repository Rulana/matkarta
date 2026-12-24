from playwright.sync_api import sync_playwright
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import threading,os,sys
from pathlib import Path
folder=sys.argv[1]  # exported tree of commit d312fdf
assert 'matkarta-shell-v51' in (Path(folder)/'sw.js').read_text()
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
 p.add_init_script('window.answerExercise=('+Path('qa/warmup-answer.js').read_text()+')')
 p.set_default_timeout(10000)
 errors=[]
 p.on('pageerror',lambda e: errors.append(e.stack))
 p.goto(base+'#unit/4.7')
 p.wait_for_function('!!navigator.serviceWorker.controller')
 p.evaluate("""()=>{localStorage.setItem('matkarta.fractions.equal.v1.name','"Ученик"');localStorage.setItem('matkarta.course.v1.["ученик","4.7"]','{"mastered":true,"last":{"score":15}}')}""")
 assert p.evaluate('caches.keys()')==['matkarta-shell-v51']
 print('Original v51 controlling page')
 folder=str(Path.cwd())
 p.evaluate('navigator.serviceWorker.ready.then(r=>r.update()).then(()=>true)')
 for _ in range(100):
  if p.evaluate('caches.keys()')==['matkarta-shell-v52']: break
  p.wait_for_timeout(100)
 assert p.evaluate('caches.keys()')==['matkarta-shell-v52']
 p.goto(base+'index.html#unit/5.5')
 p.frame_locator('.wu-exercise').locator('#check').wait_for()
 print('Update',p.evaluate('caches.keys()'),p.evaluate('MKWarmStorage.load("ученик").runs["5.5"].list'))
 snapshot=p.evaluate("JSON.stringify(localStorage)")
 c.set_offline(True)
 p.reload()
 p.frame_locator('.wu-exercise').locator('#check').wait_for()
 assert p.evaluate("JSON.stringify(localStorage)")==snapshot
 print('Offline resume, no change to progress')
 for i in range(3):
  p.frame_locator('.wu-exercise').locator('#check').wait_for()
  p.evaluate('''()=>{
    const r=MKWarmStorage.load("ученик").runs["5.5"];
    document.querySelector('.wu-exercise').contentWindow.answerExercise({task:r.native.items[0]});
  }''')
 p.locator('.wu-badge').wait_for()
 p.locator('#unit-shell .lesson-card.primary').click()
 p.locator('#paper #check').wait_for()
 p.evaluate('''localStorage.setItem('matkarta.prepare.v1.["ученик","rules-39"]','{"mastered":true}')''')
 p.goto(base+'#preparation/primes/lesson')
 p.frame_locator('.wu-exercise').locator('[data-do=confirm]').wait_for()
 print('Offline trainer & preparation available')
 assert not errors,errors
 assert p.evaluate('caches.keys()')==['matkarta-shell-v52']
 print('PWA OK')
 b.close()
server.shutdown()
