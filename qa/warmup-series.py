"""Integration with all 24 shared-generator trainers (weeks 2–5)."""
import json,os,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
base=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:3000/'
lessons=json.loads(Path('practice/plan.js').read_text().split('=',1)[1].strip().rstrip(';'))['items']
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox'])
 p=b.new_page()
 p.set_default_timeout(10000)
 errors=[]
 p.on('pageerror',lambda e: errors.append(e.stack))
 p.goto(base)
 p.evaluate("""localStorage.setItem('matkarta.fractions.equal.v1.name','"Ира"')""")
 previous=None
 for l in lessons:
  if l['w']<2:continue
  key=l['id']
  p.goto(base+'#unit/'+key)
  p.locator('#warmContent h2').wait_for()
  selection=p.evaluate("""id=>MKWarmStorage.load('ира').runs[id].list""",key)
  if previous:assert selection[0]==previous,(key,selection,previous)
  if key=='5.5':assert selection[1]=='4.7'
  p.evaluate("""id=>{
    for(let i=0;i<3;i++){
      const t=MKWarmStorage.load('ира').runs[id].task;
      if(t.options)document.querySelectorAll('#warmContent [data-option]')[t.answer[0]].click();
      else document.querySelectorAll('#warmContent input').forEach((el,j)=>{
       el.value=t.answer[j];el.dispatchEvent(new Event('input',{bubbles:true}));
      });
      document.querySelector('#warmContent [type=submit]').click();
    }
  }""",key)
  p.locator('#unit-shell .lesson-card.primary').click()
  p.locator('#paper #check').wait_for()
  assert p.evaluate("""id=>{
    const read=()=>JSON.parse(localStorage.getItem('matkarta.course.v1.'+JSON.stringify(['ира',id])));
    for(let i=0;i<15;i++){
      const t=read().run.items[i];
      if(t.options)document.querySelectorAll('[data-choice]')[t.answer[0]].click();
      else document.querySelectorAll('#paper [data-i]').forEach((el,j)=>{
        el.value=t.answer[j];el.dispatchEvent(new Event('input',{bubbles:true}));
      });
      document.querySelector('#check').click();
      document.querySelector('#check').click();
    }
    const r=read();
    return r.mastered && r.last.score===15 && r.run.i===15;
  }""",key),key
  print(key,selection,'15/15',flush=True)
  previous=key
 assert not errors,errors
 b.close()
