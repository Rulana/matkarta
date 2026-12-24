"""One real generated exercise and one accepted answer per course trainer."""
import os,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
base=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:3000/'
answer=Path('qa/warmup-answer.js').read_text()
prep=['rules-2510','rules-39','primes','factors','gcd','lcm']
first=['equal','numbers','axis','types','mixed','extract','improper']
pages=['ravnye-chasti-i-doli','chislitel-i-znamenatel','drob-na-chislovoy-pryamoy',
       'pravilnye-i-nepravilnye-drobi','smeshannye-chisla','vydelyaem-tseluyu-chast',
       'iz-smeshannogo-v-nepravilnuyu-drob']
def field(l):
 w,n=l['w'],l['n']-1
 if w==0:return 'matkarta.prepare.v1.["ира","'+prep[n]+'"]'
 if w==1:return 'matkarta.fractions.'+first[n]+'.v1.["ира"]'
 return 'matkarta.course.v1.["ира","'+l['id']+'"]'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox'])
 p=b.new_page(viewport={'width':360,'height':800},service_workers='block')
 p.set_default_timeout(4000)
 errors=[]
 p.on('pageerror',lambda e: errors.append(e.stack))
 # Record generator outputs at the boundary, before the warm-up chooses a task.
 p.add_init_script("""if(window.frameElement?.warmup){
   const api=frameElement.warmup, start=api.start;
   api.start=(series,create)=>start(()=>{
     const tasks=series();
     (window.generated ||= []).push(...tasks.map(t=>JSON.stringify(t)));
     return tasks;
   },create);
 }""")
 p.add_init_script('window.answerExercise=('+answer+')')
 p.goto(base)
 p.evaluate("""localStorage.setItem('matkarta.fractions.equal.v1.name','"Ира"')""")
 lessons=p.evaluate('MKPlan.items')
 for i,l in enumerate(lessons):
  key=l['id']
  p.goto(base+'#home')
  p.wait_for_selector('#homeView')
  p.evaluate("""k=>localStorage.setItem(k,JSON.stringify({mastered:true,last:{score:15},run:{draft:123}}))""",field(l))
  # The final trainer cannot precede a real lesson. Exercise it in an isolated frame.
  if i==len(lessons)-1:
   p.evaluate("""id=>{
     const f=document.createElement('iframe');
     f.className='wu-exercise';
     f.warmup={start(series,create){return window.draft=create(series()[0])},
               save(run){window.draft=run}};
     f.src='practice/course-trainer.html?unit='+id;
     document.body.append(f);
   }""",key)
  else:
   dest=lessons[i+1]['id']
   p.goto(base+'#warmup/'+dest)
  f=p.wait_for_selector('.wu-exercise').content_frame()
  f.wait_for_selector('#check,[data-do=confirm]')
  if i==len(lessons)-1:d=p.evaluate('draft')
  else:
   run=p.evaluate("""id=>MKWarmStorage.load('ира').runs[id]""",dest)
   assert run['list'][0]==key and len(run['list'])==3,run['list']
   d=run['native']
  items=d.get('tasks') or d['items']
  assert d['review'] and len(items)==1
  t=items[0]
  assert f.evaluate('t=>generated.includes(JSON.stringify(t))',t),key
  if l['w']==0:assert t['id']==prep[i]
  elif l['w']==1:
   assert f.url.endswith('/'+pages[l['n']-1]+'.html')
   assert f.evaluate('typeof createLesson==="function"')
  else:assert t['id']==d['unit']==key
  if i<len(lessons)-1:
   assert f.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),key
  before=p.evaluate("k=>localStorage.getItem(k)",field(l))
  print(key,f.url.split('/')[-1],t.get('kind',t.get('q',''))[:35],flush=True)
  p.evaluate('task=>document.querySelector(".wu-exercise").contentWindow.answerExercise({task})',t)
  if i==len(lessons)-1:assert p.evaluate('draft.marks[0]')=='first'
  else:
   r=p.evaluate("""id=>MKWarmStorage.load('ира').runs[id]""",dest)
   assert r['index']==1,(key,t,r)
  assert p.evaluate("k=>localStorage.getItem(k)",field(l))==before
  assert not errors,errors
 assert len(lessons)==37
 print('37 native generator and answer checks passed')
 b.close()
