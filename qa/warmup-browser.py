"""Smoke and recovery tests on disposable Chromium profiles only."""
import os,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
base=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:3000/'
def state():
    return p.evaluate("MKWarmStorage.load(MKWarmStorage.learner())")
def visit(path,sel):
    p.goto(base+path)
    p.locator(sel).first.wait_for()
def seed(name,ids):
    p.evaluate("""([name,ids])=>{
        localStorage.setItem('matkarta.fractions.equal.v1.name',JSON.stringify(name));
        for(const id of ids){
          const k=(id.includes('.')?'course':'prepare')+'.v1.'+JSON.stringify([name,id]);
          localStorage.setItem('matkarta.'+k,JSON.stringify({mastered:true,last:{score:15}}));
        }
    }""",[name,ids])
def task():
    p.frame_locator('.wu-exercise').locator('#check,[data-do=confirm]').first.wait_for()
    d=state()['runs'][dest]['native']
    return (d.get('tasks') or d['items'])[0]
def answer(wrong=False):
    p.evaluate('opts=>document.querySelector(".wu-exercise").contentWindow.answerExercise(opts)',
               {'task':task(),'wrong':wrong})
def fail():
    old=task()
    answer(True)
    assert state()['runs'][dest]['mode']=='assisted'
    assert task()!=old
    assert state()['runs'][dest]['native']['help']
    answer(True)
    p.locator('[data-wu=retry]').click()
    task()
    assert not p.frame_locator('.wu-exercise').locator('#hint').is_visible()
    answer(True)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox'])
    p=b.new_page(viewport={'width':390,'height':860},service_workers='block')
    p.add_init_script('window.answerExercise=('+Path('qa/warmup-answer.js').read_text()+')')
    errors=[]
    p.on('pageerror',lambda e: errors.append(e.stack))
    p.set_default_timeout(4500)
    visit('#unit/5.5','#unit-shell .lesson-card')
    assert not p.locator('.wu-badge').is_visible()
    seed('ира',[])
    p.evaluate("""()=>{for(const id of ['start','5.2','4.4']){
      localStorage.setItem('matkarta.course.v1.'+JSON.stringify(['ира',id]),
        JSON.stringify({last:{score:12},run:{i:12}}))
    }}""")
    visit('practice/course-trainer.html?unit=5.5','#paper #check')
    visit('#home','#homeView')
    seed('ира',['rules-2510'])
    dest='2.2'
    visit('#preparation/rules-39/lesson','.wu-exercise')
    first=task()
    frame=p.frame_locator('.wu-exercise')
    frame.locator('[data-do=confirm]').click()
    assert state()['skills']=={}
    frame.locator('[data-do=hint]').click()
    p.reload()
    assert task()==first and state()['runs'][dest]['hint']
    tasks=[]
    for i in range(3):
        tasks.append(task()['a'])
        answer()
    p.locator('#mk-prep .wu-badge').wait_for()
    assert len(set(tasks))==3
    assert state()['skills']['2.1']['helps']==1
    assert len(state()['skills']['2.1']['history'])==3
    print('Skip, one source, three unique tasks, manual help and reload OK',flush=True)
    seed('лев',['4.4','4.7','5.2'])
    dest='5.5'
    visit('practice/course-trainer.html?unit=5.5','.wu-exercise')
    task()
    assert state()['runs'][dest]['list']==['5.2','4.7','4.4']
    frame.locator('[data-i="0"]').fill('7')
    p.reload()
    task()
    assert frame.locator('[data-i="0"]').input_value()=='7'
    answer(True)
    answer()
    assert state()['runs'][dest]['index']==1 and not state()['locked']
    fail()
    assert '5.5' in state()['locked'] and '4.8' in state()['locked']
    p.reload()
    p.locator('[data-wu=practice]').click()
    p.frame_locator('#warmContent iframe').locator('#paper #check').wait_for()
    p.locator('[data-wu=return]').click()
    task()
    assert not frame.locator('#hint').is_visible()
    answer()
    assert state()['runs'][dest]['index']==2 and not state()['locked']
    fail()
    p.locator('[data-wu=next]').click()
    p.locator("#paper #check").wait_for()
    p.goto(base+"#unit/5.5")
    p.locator('.wu-badge').wait_for()
    assert state()['skills']['4.4']['gap'] and '5.5' not in state()['locked']
    assert state()['runs'][dest]['completed']
    p.reload()
    p.locator('.wu-badge').wait_for()
    seed('анна',[])
    visit('#unit/4.7','#unit-shell .lesson-card')
    assert state()['skills']=={}
    assert not p.locator('.wu-badge').is_visible()
    assert not errors,errors
    print('Fraction order, partial input, mistakes, recovery, optional gap, profiles OK')
    b.close()
